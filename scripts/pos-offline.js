// ═══════════════════════════════════════════════════
//  VENUS GYM — POS Offline (local-first sales outbox)
//
//  How it works
//  • Every sale is written to THIS DEVICE first (IndexedDB "outbox"),
//    so "Checkout" finishes instantly — online or offline.
//  • A background sender pushes waiting sales to Firestore in the order
//    they were made, as soon as the connection works (also after the app
//    is closed and reopened — the outbox survives reloads).
//  • Each sale has a fixed id made on the device. The server write is a
//    transaction that first checks "does this sale already exist?", so a
//    sale is recorded — and its stock decreased — EXACTLY ONCE, even if a
//    send was cut halfway and retried.
//  • The product list is cached on the device too, so the POS opens and
//    sells without internet. Stock shown = server stock − sales still waiting.
//  • Several open tabs stay in step (BroadcastChannel + a sync lock).
// ═══════════════════════════════════════════════════
const PosOffline = (() => {
  const DB_NAME = 'venus-pos', DB_VER = 1;
  const LS_OUTBOX = 'venus_pos_outbox', LS_PRODUCTS = 'venus_pos_products';
  const SEND_TIMEOUT = 25000;     // one sale's send may take this long on a weak line
  const POLL_MS = 10000;          // how often waiting sales are retried
  const LATE_MS = 2 * 60 * 1000;  // sent later than this → keep the real sale time

  let _fdb = null;                // Firestore
  let _queue = [];                // in-memory mirror of the outbox
  let _syncing = false, _syncP = null, _pollTimer = null;
  let _useLS = false;             // IndexedDB unavailable → localStorage fallback
  const _listeners = new Set();
  const _bc = ('BroadcastChannel' in window) ? new BroadcastChannel('venus-pos') : null;

  const t = (k, fb) => { try { const v = App.t(k); return v === k ? (fb || k) : v; } catch (_) { return fb || k; } };
  const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'deadline-exceeded' })), ms))]);

  /* ══ Storage (IndexedDB, localStorage fallback) ═══ */
  let _idbP = null;
  function idb() {
    if (_idbP) return _idbP;
    _idbP = new Promise((res, rej) => {
      if (!('indexedDB' in window)) return rej(new Error('no-idb'));
      const r = indexedDB.open(DB_NAME, DB_VER);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('outbox')) d.createObjectStore('outbox', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
      r.onblocked = () => rej(new Error('idb-blocked'));
    });
    return _idbP;
  }
  const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const txDone = tx => new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej(tx.error); });
  const lsGet = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch (_) { return fb; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };

  async function readOutbox() {
    if (!_useLS) {
      try { const d = await idb(); return await reqP(d.transaction('outbox').objectStore('outbox').getAll()); }
      catch (e) { console.warn('[PosOffline] IndexedDB unavailable, using localStorage', e); _useLS = true; }
    }
    return lsGet(LS_OUTBOX, []);
  }
  async function writeSale(sale) {
    if (!_useLS) {
      try { const d = await idb(); const tx = d.transaction('outbox', 'readwrite'); tx.objectStore('outbox').put(sale); await txDone(tx); return; }
      catch (e) { _useLS = true; }
    }
    const all = lsGet(LS_OUTBOX, []).filter(s => s.id !== sale.id); all.push(sale);
    if (!lsSet(LS_OUTBOX, all)) throw new Error('storage-full');
  }
  async function deleteSale(id) {
    if (!_useLS) {
      try { const d = await idb(); const tx = d.transaction('outbox', 'readwrite'); tx.objectStore('outbox').delete(id); await txDone(tx); return; }
      catch (e) { _useLS = true; }
    }
    lsSet(LS_OUTBOX, lsGet(LS_OUTBOX, []).filter(s => s.id !== id));
  }
  async function kvGet(key) {
    if (!_useLS) { try { const d = await idb(); return await reqP(d.transaction('kv').objectStore('kv').get(key)); } catch (_) {} }
    return lsGet(key === 'products' ? LS_PRODUCTS : 'venus_pos_' + key, undefined);
  }
  async function kvSet(key, val) {
    if (!_useLS) { try { const d = await idb(); const tx = d.transaction('kv', 'readwrite'); tx.objectStore('kv').put(val, key); await txDone(tx); return; } catch (_) {} }
    lsSet(key === 'products' ? LS_PRODUCTS : 'venus_pos_' + key, val);
  }

  async function reload() { _queue = (await readOutbox()).sort((a, b) => a.soldAt - b.soldAt); }

  /* ══ Change notification (this tab + other tabs) ══ */
  function emit(ev = {}) {
    renderChip();
    _listeners.forEach(fn => { try { fn(ev); } catch (e) { console.error(e); } });
  }
  function announce(ev) { try { _bc && _bc.postMessage({ type: 'changed', synced: ev?.synced || 0 }); } catch (_) {} }
  if (_bc) _bc.onmessage = async m => { if (m.data?.type === 'changed') { await reload(); emit({ synced: m.data.synced || 0, remote: true }); } };
  function onChange(fn) { _listeners.add(fn); return () => _listeners.delete(fn); }

  /* ══ Public: queue a sale ═════════════════════════ */
  function newId() {
    try { return _fdb.collection(COL.SALES).doc().id; } // Firestore ids are made locally, no network needed
    catch (_) { return 'pos' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  }

  async function queueSale({ items, totalUsd, amountPaid, paymentMethod, customer }) {
    const sale = {
      id: newId(),
      items: items.map(i => ({ id: i.id, name: i.name, qty: Number(i.qty) || 0, priceUsd: Number(i.priceUsd) || 0,
        ...(typeof i.costUsd === 'number' ? { costUsd: i.costUsd } : {}) })),  // capital price on the day of the sale
      totalUsd, amountPaid, paymentMethod, customer: customer || '',
      soldAt: Date.now(),
      uid: (window.firebase && firebase.auth && firebase.auth().currentUser?.uid) || '',
      tries: 0, nextTry: 0, lastError: '', status: 'pending',
    };
    await writeSale(sale);           // ← the sale is safe from here on
    _queue.push(sale);
    emit({ queued: sale }); announce();
    setTimeout(() => sync(), 0);      // try to send right away, without making the operator wait
    return sale;
  }

  /* ══ Sender ═══════════════════════════════════════ */
  const isNetErr = e => /unavailable|deadline|timeout|offline|network|failed-precondition|aborted|internal/i.test(`${e?.code || ''} ${e?.message || ''}`);
  const backoff = n => Math.min(60000, 3000 * Math.pow(2, Math.max(0, n - 1)));

  function pushOne(s) {
    const FS = firebase.firestore;
    const saleRef = _fdb.collection(COL.SALES).doc(s.id);
    const ids = [...new Set(s.items.map(i => i.id).filter(Boolean))];
    const refs = ids.map(id => _fdb.collection(COL.PRODUCTS).doc(id));
    const run = () => _fdb.runTransaction(async tx => {
      const existing = await tx.get(saleRef);
      if (existing.exists) return 'already';                 // sent before (e.g. answer lost on the way back)
      const snaps = await Promise.all(refs.map(r => tx.get(r)));
      const late = Date.now() - s.soldAt > LATE_MS;
      tx.set(saleRef, {
        items: s.items, totalUsd: s.totalUsd, amountPaid: s.amountPaid,
        paymentMethod: s.paymentMethod, customer: s.customer,
        // sent quickly → server time (as before); sent later → the real moment of the sale
        createdAt: late ? FS.Timestamp.fromMillis(s.soldAt) : FS.FieldValue.serverTimestamp(),
        ...(late ? { offline: true, syncedAt: FS.FieldValue.serverTimestamp() } : {}),
      });
      snaps.forEach((snap, k) => {
        if (!snap.exists) return;                            // product deleted meanwhile — sale still counts
        const st = snap.data().stock;
        if (st === undefined || st === null || st === '') return; // unlimited stock
        const q = s.items.filter(i => i.id === ids[k]).reduce((a, i) => a + (Number(i.qty) || 0), 0);
        if (q) tx.update(refs[k], { stock: FS.FieldValue.increment(-q) });
      });
      return 'sent';
    });
    // background send: don't lock buttons or raise "saving…" banners for it
    const p = (typeof NetGuard !== 'undefined' && NetGuard.background) ? NetGuard.background(run) : run();
    return withTimeout(p, SEND_TIMEOUT);
  }

  async function _syncNow(manual) {
    await reload();
    if (!_queue.length) return 0;
    let sent = 0;
    for (const s of [..._queue]) {
      if (!manual && s.nextTry > Date.now()) continue;
      try {
        await pushOne(s);
        await deleteSale(s.id);
        _queue = _queue.filter(x => x.id !== s.id);
        await _adjustCachedStock(s);
        sent++;
        emit({ progress: true });
      } catch (e) {
        s.tries = (s.tries || 0) + 1;
        s.lastError = String(e?.code || e?.message || e).slice(0, 160);
        s.status = isNetErr(e) ? 'pending' : 'error';
        s.nextTry = Date.now() + backoff(s.tries);
        try { await writeSale(s); } catch (_) {}
        if (isNetErr(e)) break;   // the line is down — the rest would fail too; try later
      }
    }
    return sent;
  }

  function sync({ manual = false } = {}) {
    if (_syncing) return _syncP;
    if (!_fdb || !(window.firebase && firebase.auth && firebase.auth().currentUser)) return Promise.resolve(0);
    if (!navigator.onLine && !manual) return Promise.resolve(0);
    if (!_queue.length && !manual) return Promise.resolve(0);
    _syncing = true; renderChip();
    const work = () => _syncNow(manual);
    const locked = (navigator.locks && navigator.locks.request)
      ? navigator.locks.request('venus-pos-sync', { ifAvailable: true }, lock => lock ? work() : 0)  // another tab is already sending
      : work();
    _syncP = Promise.resolve(locked).catch(e => { console.error('[PosOffline] sync', e); return 0; })
      .then(sent => {
        _syncing = false;
        if (sent) { Toast.success(t('pos_q_synced_toast').replace('{n}', sent)); announce({ synced: sent }); }
        else if (manual && _queue.length) Toast.warning(t('pos_q_offline_now'));
        emit({ synced: sent });
        return sent;
      });
    return _syncP;
  }

  function startPolling() {
    clearInterval(_pollTimer);
    _pollTimer = setInterval(() => {
      if (!_queue.length || _syncing || document.hidden) return;
      if (typeof NetGuard !== 'undefined' && NetGuard.state === 'offline' && navigator.onLine === false) return;
      if (_queue.some(s => (s.nextTry || 0) <= Date.now())) sync();
    }, POLL_MS);
  }

  /* ══ Product cache + stock still owed by waiting sales ═ */
  async function cacheProducts(list) { try { await kvSet('products', { at: Date.now(), list }); } catch (_) {} }
  async function cachedProducts() { try { const v = await kvGet('products'); return v?.list ? v : null; } catch (_) { return null; } }
  // capital prices (product id → cost), so offline sales also remember the cost
  async function cacheCosts(obj) { try { await kvSet('costs', obj); } catch (_) {} }
  async function cachedCosts() { try { return (await kvGet('costs')) || null; } catch (_) { return null; } }
  async function _adjustCachedStock(s) {
    // after a sale reaches the server, the cached copy must also lose that stock
    try {
      const c = await cachedProducts(); if (!c) return;
      s.items.forEach(i => {
        const p = c.list.find(x => x.id === i.id);
        if (p && p.stock !== undefined && p.stock !== null && p.stock !== '') p.stock = (Number(p.stock) || 0) - (Number(i.qty) || 0);
      });
      await kvSet('products', c);
    } catch (_) {}
  }
  function pendingQty(productId) {
    return _queue.reduce((a, s) => a + s.items.filter(i => i.id === productId).reduce((b, i) => b + (Number(i.qty) || 0), 0), 0);
  }
  // server/cached stock minus what waiting sales already took (never mutates the input)
  function applyPending(list) {
    if (!_queue.length) return list;
    return list.map(p => {
      if (p.stock === undefined || p.stock === null || p.stock === '') return p;
      const q = pendingQty(p.id);
      return q ? { ...p, stock: (Number(p.stock) || 0) - q } : p;
    });
  }
  // waiting sales shaped like Firestore sales docs (for the history list)
  function pendingAsSales() {
    return _queue.map(s => ({
      id: s.id, items: s.items, totalUsd: s.totalUsd, amountPaid: s.amountPaid, paymentMethod: s.paymentMethod,
      customer: s.customer, createdAt: { toDate: () => new Date(s.soldAt) }, _pending: true, _error: s.status === 'error',
    }));
  }

  /* ══ UI: status chip + panel ══════════════════════ */
  function state() {
    const n = _queue.length, err = _queue.filter(s => s.status === 'error').length;
    if (_syncing && n) return { k: 'syncing', n };
    if (err) return { k: 'error', n: err };
    if (n) return { k: 'pending', n };
    return { k: 'ok', n: 0 };
  }
  function renderChip() {
    document.querySelectorAll('[data-pos-sync-chip]').forEach(el => {
      const s = state();
      const label = { ok: t('pos_q_synced'), pending: t('pos_q_pending'), syncing: t('pos_q_syncing'), error: t('pos_q_error') }[s.k].replace('{n}', s.n);
      const icon = { ok: '☁', pending: '⏳', syncing: '⟳', error: '⚠' }[s.k];
      el.className = `pos-sync-chip is-${s.k}`;
      el.innerHTML = `<span class="pos-sync-ico" aria-hidden="true">${icon}</span><span>${esc(label)}</span>`;
      el.title = t('pos_q_title');
    });
    if (document.getElementById('modal-pos-outbox')?.classList.contains('open')) renderPanel();
  }

  function openPanel() {
    let el = document.getElementById('modal-pos-outbox');
    if (!el) {
      el = document.createElement('div');
      el.className = 'modal-overlay'; el.id = 'modal-pos-outbox';
      el.addEventListener('click', e => { if (e.target === el) Modal.close('modal-pos-outbox'); });
      document.body.appendChild(el);
    }
    renderPanel();
    setTimeout(() => Modal.open('modal-pos-outbox'), 10);
  }

  function renderPanel() {
    const el = document.getElementById('modal-pos-outbox'); if (!el) return;
    const fmt = v => (typeof Currency !== 'undefined' ? Currency.formatUSD(v) : '$' + Number(v || 0).toFixed(2));
    const when = ms => { const d = new Date(ms); return `${typeof DateUtil !== 'undefined' ? DateUtil.format(d) : d.toLocaleDateString()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
    const rows = [..._queue].reverse().map(s => `
      <div class="pq-row${s.status === 'error' ? ' is-error' : ''}">
        <div class="pq-top"><b>${when(s.soldAt)}</b><span class="pq-amt">${fmt(s.totalUsd)}</span></div>
        <div class="pq-items">${s.items.map(i => `<span>${i.qty}× ${esc(i.name)}</span>`).join('')}</div>
        ${s.customer ? `<div class="pq-meta">👤 ${esc(s.customer)}</div>` : ''}
        ${s.tries ? `<div class="pq-meta pq-err">${s.status === 'error' ? '⚠' : '⏳'} ${s.tries} ${t('pos_q_tries')}${s.lastError ? ` · <code>${esc(s.lastError)}</code>` : ''}</div>` : ''}
      </div>`).join('');
    el.innerHTML = `
      <div class="modal" style="max-width:560px">
        <div class="modal-header">
          <span class="modal-title">⏳ ${t('pos_q_title')}</span>
          <button class="modal-close" onclick="Modal.close('modal-pos-outbox')">✕</button>
        </div>
        <div class="modal-body">
          <p class="pq-info">${t('pos_q_info')}</p>
          ${_queue.length ? `<p class="pq-warn">⚠ ${t('pos_q_warn')}</p><div class="pq-list">${rows}</div>`
                          : `<div class="pq-empty">☁ ${t('pos_q_empty')}</div>`}
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="Modal.close('modal-pos-outbox')">${t('close', 'Close')}</button>
          ${_queue.length ? `<button class="btn btn-primary" ${_syncing ? 'disabled' : ''} onclick="PosOffline.sync({manual:true})">${_syncing ? '⟳ ' + t('pos_q_syncing').replace('{n}', _queue.length) : '↻ ' + t('pos_q_sync_now')}</button>` : ''}
        </div>
      </div>`;
  }

  /* ══ Boot ═════════════════════════════════════════ */
  let _inited = false;
  async function init(db) {
    _fdb = db;
    if (_inited) return; _inited = true;
    await reload();
    renderChip();
    startPolling();
    window.addEventListener('online', () => setTimeout(() => sync({ manual: true }), 1500));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && _queue.length) sync(); });
    // as soon as someone is signed in, send whatever is waiting from before
    try { firebase.auth().onAuthStateChanged(u => { if (u && _queue.length) setTimeout(() => sync(), 2000); }); } catch (_) {}
    // in-memory fallback only: warn before closing with unsent sales
    window.addEventListener('beforeunload', e => { if (_useLS && _queue.length && !lsGet(LS_OUTBOX, []).length) { e.preventDefault(); e.returnValue = ''; } });
  }

  return {
    init, queueSale, sync, onChange, openPanel, renderChip,
    cacheProducts, cachedProducts, cacheCosts, cachedCosts, applyPending, pendingQty, pendingAsSales,
    get count() { return _queue.length; }, get syncing() { return _syncing; },
  };
})();
