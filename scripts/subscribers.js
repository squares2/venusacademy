// ═══════════════════════════════════════════════════
//  VENUS GYM — Subscribers Module
// ═══════════════════════════════════════════════════

const SubscribersModule = (() => {

  let _db, _profile;
  let _all = [], _rows = [], _filtered = [];
  let _sports = [];
  let _page = 1;
  const PER_PAGE = 15;
  let _editId = null;

  /* ── Render Page ──────────────────────────────────── */
  async function render(db, profile) {
    _db = db; _profile = profile;
    const t = App.t.bind(App);
    const content = document.getElementById('page-content');

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">${t('subscribers')}</h1>
          <p class="page-subtitle" id="sub-count-label">${t('loading')}</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-outline" onclick="SubscribersModule.exportCSV()">⬇ ${t('export_btn')}</button>
          <button class="btn btn-primary" onclick="SubscribersModule.openAdd()">+ ${t('add_subscriber')}</button>
        </div>
      </div>

      <div class="search-bar">
        <div class="search-input-wrap">
          <span class="search-icon">🔍</span>
          <input class="search-input" id="sub-search" placeholder="${t('search_name_phone_sport')}" autocomplete="off"
            oninput="SubscribersModule.onSearch(this.value)"
            onfocus="SubscribersModule.showSearchSuggestions(this.value)"
            onblur="setTimeout(SubscribersModule.hideSearchSuggestions, 150)">
          <div class="combo-dropdown" id="sub-search-dropdown"></div>
        </div>
        <select class="filter-select" id="sub-filter-status" onchange="SubscribersModule.onFilter()">
          <option value="">${t('all_status')}</option>
          <option value="active">${t('active')}</option>
          <option value="expired">${t('expired')}</option>
          <option value="expiring">${t('expiring_soon')}</option>
          <option value="frozen">❄ ${t('frozen_word')}</option>
          <option value="none">${t('no_subscription_lbl')}</option>
        </select>
        <select class="filter-select" id="sub-filter-sport" onchange="SubscribersModule.onFilter()">
          <option value="">${t('all_sports')}</option>
        </select>
        <select class="filter-select" id="sub-filter-pay" onchange="SubscribersModule.onFilter()">
          <option value="">${t('all_payments')}</option>
          <option value="owing">${t('has_balance')}</option>
          <option value="unpaid">${t('unpaid')}</option>
          <option value="partial">${t('partial')}</option>
          <option value="paid">${t('paid')}</option>
        </select>
        ${FilterMemory.resetButton('subscribers')}
      </div>

      <div class="table-wrap">
        <div class="table-scroll">
          <table id="sub-table">
            <thead>
              <tr>
                <th>#</th>
                <th>${t('name')}</th>
                <th>${t('phone')}</th>
                <th>${t('sport')}</th>
                <th>${t('coach')}</th>
                <th>${t('status_lbl')}</th>
                <th>${t('expires')}</th>
                <th>${t('paid')}</th>
                <th>${t('actions')}</th>
              </tr>
            </thead>
            <tbody id="sub-tbody">
              <tr><td colspan="9" class="table-empty">${t('loading')}</td></tr>
            </tbody>
          </table>
        </div>
        <div class="table-footer">
          <span id="sub-pagination-info"></span>
          <div class="pagination" id="sub-pagination"></div>
        </div>
      </div>

      ${modalAddEdit()}
      ${modalProfile()}
      ${modalTimeline()}
    `;

    await loadSports();
    FilterMemory.register('subscribers', {
      persist: ['sub-filter-status','sub-filter-sport','sub-filter-pay'],
      session: ['sub-search'],
      onReset: () => applyFilters(),
    });
    FilterMemory.restore('subscribers');
    await loadData();
  }

  /* ── Load Sports for filter ───────────────────────── */
  async function loadSports() {
    try {
      const snap = await _db.collection(COL.SPORTS).orderBy('name').get();
      _sports = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const sel = document.getElementById('sub-filter-sport');
      if (!sel) return;
      _sports.forEach(sp => {
        const opt = document.createElement('option');
        opt.value = sp.id;
        opt.textContent = sp.name;
        sel.appendChild(opt);
      });
    } catch(e) {}
  }

  /* ── Search box type-ahead (subscribers + sports) ──── */
  function renderSearchSuggestions(query) {
    const dd = document.getElementById('sub-search-dropdown');
    if (!dd) return;
    const q = (query || '').trim().toLowerCase();

    const subMatches = (!q ? _all
      : _all.filter(s => s.name?.toLowerCase().includes(q) || (typeof PhoneInput!=='undefined'?PhoneInput.matches(s.phone,q):s.phone?.includes(q)))
    ).slice(0, 6);
    const sportMatches = (!q ? _sports
      : _sports.filter(sp => sp.name?.toLowerCase().includes(q))
    ).slice(0, 5);

    if (!subMatches.length && !sportMatches.length) {
      dd.innerHTML = `<div class="combo-item combo-empty">${App.t('no_matches')}</div>`;
      dd.classList.add('open');
      return;
    }

    let html = '';
    if (subMatches.length) {
      html += `<div class="combo-group-label">${App.t('subscribers')}</div>`;
      html += subMatches.map(s => {
        const esc = (s.name || '').replace(/'/g, "\\'");
        return `<div class="combo-item" onmousedown="event.preventDefault();SubscribersModule.selectSearchTerm('${esc}')">
          <span>${s.name}</span>${s.phone ? `<span class="combo-item-sub">${(typeof PhoneInput!=='undefined'?PhoneInput.display(s.phone,{small:true}):(s.phone||''))}</span>` : ''}
        </div>`;
      }).join('');
    }
    if (sportMatches.length) {
      html += `<div class="combo-group-label">${App.t('sports')}</div>`;
      html += sportMatches.map(sp => {
        const esc = (sp.name || '').replace(/'/g, "\\'");
        return `<div class="combo-item" onmousedown="event.preventDefault();SubscribersModule.selectSearchTerm('${esc}')">
          <span>${sp.icon || '🏋️'} ${sp.name}</span><span class="combo-item-sub">${App.t('sport')}</span>
        </div>`;
      }).join('');
    }
    dd.innerHTML = html;
    dd.classList.add('open');
  }

  function showSearchSuggestions(val) { renderSearchSuggestions(val); }

  function hideSearchSuggestions() {
    const dd = document.getElementById('sub-search-dropdown');
    if (dd) dd.classList.remove('open');
  }

  function selectSearchTerm(text) {
    const input = document.getElementById('sub-search');
    if (input) input.value = text;
    hideSearchSuggestions();
    applyFilters();
  }

  /* ── Load Subscribers from Firestore ─────────────── */
  async function loadData() {
    try {
      const snap = await _db.collection(COL.SUBSCRIBERS).orderBy('createdAt', 'desc').get();
      _all = [];

      // Get active subscriptions for each subscriber
      const subSnap = await _db.collection(COL.SUBSCRIPTIONS)
        .orderBy('endDate', 'desc').get();

      // All subscriptions per subscriber, newest end date first
      const subsBy = {};
      subSnap.forEach(d => {
        const data = { id: d.id, ...d.data() };
        (subsBy[data.subscriberId] = subsBy[data.subscriberId] || []).push(data);
      });

      snap.forEach(d => {
        const sub = { id: d.id, ...d.data() };
        sub._subscription = subsBy[d.id]?.[0] || null; // latest, used by profile/badges
        sub._status = calcStatus(sub._subscription);
        _all.push(sub);
      });

      _rows = buildRows(subsBy);
      document.getElementById('sub-count-label').textContent =
        `${App.t('total')}: ${_all.length} ${App.t(_all.length === 1 ? 'subscriber_singular' : 'subscribers').toLowerCase()}`;
      applyFilters(true); // keep filters + page after saves/deletes
    } catch(e) {
      document.getElementById('sub-tbody').innerHTML =
        `<tr><td colspan="9" class="table-empty" style="color:var(--danger)">${App.t('failed_load_data')}</td></tr>`;
    }
  }

  /* ── Table rows ─────────────────────────────────────
     One row per subscription the desk needs to see:
     • the latest subscription of EACH sport the subscriber has, and
     • any older subscription that still has money owed (unpaid / partial).
     Subscribers with no subscription at all get one empty row. ── */
  function payStatus(subscription) {
    if (!subscription) return 'none';
    const total = Number(subscription.totalAmount) || 0;
    const paid  = Number(subscription.amountPaid)  || 0;
    if (total <= 0 || paid >= total) return 'paid';
    return paid > 0 ? 'partial' : 'unpaid';
  }

  function buildRows(subsBy) {
    const rows = [];
    _all.forEach(subscriber => {
      const list = subsBy[subscriber.id] || [];
      if (!list.length) {
        rows.push({ subscriber, sub: null, status: 'none', pay: 'none', remaining: 0 });
        return;
      }
      const seenSports = new Set();
      list.forEach(sub => {
        const key = sub.sportId || sub.sportName || '';
        const latestForSport = !seenSports.has(key);
        seenSports.add(key);
        const pay = payStatus(sub);
        if (!latestForSport && pay === 'paid') return;
        rows.push({
          subscriber, sub,
          status: calcStatus(sub),
          pay,
          remaining: Math.max(0, (Number(sub.totalAmount) || 0) - (Number(sub.amountPaid) || 0)),
        });
      });
    });
    return rows;
  }

  /* ── Status calculation ───────────────────────────── */
  function calcStatus(subscription) {
    if (!subscription || !subscription.endDate) return 'none';
    if (subscription.frozen) return 'frozen';
    if (DateUtil.isExpired(subscription.endDate)) return 'expired';
    if (DateUtil.isExpiringSoon(subscription.endDate)) return 'expiring';
    return 'active';
  }

  /* ── Render Table ────────────────────────────────── */
  function renderTable() {
    const tbody = document.getElementById('sub-tbody');
    const total = _filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (_page > totalPages) _page = 1;

    const slice = _filtered.slice((_page - 1) * PER_PAGE, _page * PER_PAGE);

    if (!slice.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="table-empty">${App.t('no_data')}</td></tr>`;
    } else {
      tbody.innerHTML = slice.map((r, i) => {
        const num = (_page - 1) * PER_PAGE + i + 1;
        const s = r.subscriber;
        const sub = r.sub;
        const statusBadge = {
          active:   `<span class="badge badge-active">● ${App.t('active')}</span>`,
          expired:  `<span class="badge badge-expired">● ${App.t('expired')}</span>`,
          expiring: `<span class="badge badge-warning">● ${App.t('expiring_soon')}</span>`,
          frozen:   `<span class="badge badge-frozen">❄ ${App.t('frozen_word')}</span>`,
          none:     `<span class="badge" style="background:var(--bg-hover);color:var(--text-muted)">—</span>`,
        }[r.status] || '';
        const payBadge = {
          unpaid:  `<span class="badge badge-expired" style="font-size:10px;padding:1px 7px">✕ ${App.t('unpaid')}</span>`,
          partial: `<span class="badge badge-info" style="font-size:10px;padding:1px 7px">⊘ ${App.t('partial')}</span>`,
        }[r.pay] || '';
        const remainingTxt = r.remaining > 0
          ? `<div style="font-size:11px;color:var(--danger)">${App.t('remaining')}: ${Currency.formatUSD(r.remaining)}</div>` : '';
        const period = sub?.startDate ? `<div style="font-size:10px;color:var(--text-muted)">${DateUtil.format(sub.startDate)} →</div>` : '';
        const expires = sub?.endDate ? DateUtil.format(sub.endDate) : '—';
        const paid = sub ? Currency.formatUSD(sub.amountPaid || 0) : '—';
        const esc = s.name.replace(/'/g,"\'");
        return `<tr>
          <!-- DESKTOP cells -->
          <td class="dt-only" style="color:var(--text-muted)">${num}</td>
          <td class="dt-only"><div class="subscriber-name-cell">
            <div class="avatar">${initials(s.name)}</div>
            <div><div class="name">${s.name}</div><div class="phone">${(typeof PhoneInput!=='undefined'?PhoneInput.display(s.phone,{small:true}):(s.phone||''))}</div></div>
          </div></td>
          <td class="dt-only">${(typeof PhoneInput!=='undefined'?PhoneInput.display(s.phone,{empty:'—'}):(s.phone||''))}</td>
          <td class="dt-only">${sub?.sportName||'—'}</td>
          <td class="dt-only">${sub?.coachName||'—'}</td>
          <td class="dt-only">${statusBadge}</td>
          <td class="dt-only" style="font-size:12px">${period}${expires}</td>
          <td class="dt-only"><div style="color:var(--gold-400)">${paid}</div>${remainingTxt}${payBadge}</td>
          <td class="dt-only" onclick="event.stopPropagation()"><div class="flex gap-2">
            <button class="btn btn-ghost btn-sm btn-icon" onclick="SubscribersModule.whatsapp('${s.id}')">💬</button>
            <button class="btn btn-outline btn-sm btn-icon" title="${App.t('activity_word')}" onclick="SubscribersModule.openTimeline('${s.id}','${esc}')">🕒</button>
            <button class="btn btn-outline btn-sm btn-icon" onclick="SubscribersModule.openEdit('${s.id}')">✏️</button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="SubscribersModule.deleteSubscriber('${s.id}','${esc}')">🗑</button>
          </div></td>
          <!-- MOBILE card cell -->
          <td class="mob-only" colspan="9" style="padding:6px 0;border:none" onclick="event.stopPropagation()">
            <div class="mobile-card">
              <div class="mobile-card-header">
                <div class="flex items-center gap-2">
                  <div class="avatar">${initials(s.name)}</div>
                  <div><div style="font-weight:700;font-size:14px">${s.name}</div>
                  <div style="font-size:11px;color:var(--text-muted)">${(typeof PhoneInput!=='undefined'?PhoneInput.display(s.phone,{small:true}):(s.phone||''))}</div></div>
                </div>
                ${statusBadge}
              </div>
              <div class="mobile-card-body">
                <div class="mobile-card-row"><span>${App.t('sport')}</span><span>${sub?.sportName||'—'}</span></div>
                <div class="mobile-card-row"><span>${App.t('coach')}</span><span>${sub?.coachName||'—'}</span></div>
                <div class="mobile-card-row"><span>${App.t('expires')}</span><span>${expires}</span></div>
                <div class="mobile-card-row"><span>${App.t('paid')}</span><span style="color:var(--gold-400)">${paid} ${payBadge}</span></div>
                ${r.remaining > 0 ? `<div class="mobile-card-row"><span>${App.t('remaining')}</span><span style="color:var(--danger)">${Currency.formatUSD(r.remaining)}</span></div>` : ''}
              </div>
              <div class="mobile-card-actions" onclick="event.stopPropagation()">
                <button class="btn btn-ghost btn-sm" onclick="SubscribersModule.whatsapp('${s.id}')">💬</button>
                <button class="btn btn-outline btn-sm" onclick="SubscribersModule.openTimeline('${s.id}','${esc}')">🕒 ${App.t('activity_word')}</button>
                <button class="btn btn-outline btn-sm" onclick="SubscribersModule.openEdit('${s.id}')">✏️ ${App.t('edit')}</button>
                <button class="btn btn-danger btn-sm" onclick="SubscribersModule.deleteSubscriber('${s.id}','${esc}')">🗑</button>
              </div>
            </div>
          </td>
        </tr>`;
      }).join('');
    }

    document.getElementById('sub-pagination-info').textContent =
      `Showing ${Math.min((_page-1)*PER_PAGE+1, total)}–${Math.min(_page*PER_PAGE, total)} of ${total}`;
    renderPagination('sub-pagination', _page, totalPages, 'SubscribersModule.goPage');
  }

  function goPage(p) { _page = p; renderTable(); }

  /* ── Search & Filter ──────────────────────────────── */
  const _debouncedApplyFilters = debounce(() => applyFilters(), 280);
  function onSearch(val) {
    renderSearchSuggestions(val);
    _debouncedApplyFilters();
  }

  function onFilter() { applyFilters(); }

  function applyFilters(keepPage = false) {
    FilterMemory.save('subscribers');
    const q      = (document.getElementById('sub-search')?.value || '').toLowerCase();
    const status = document.getElementById('sub-filter-status')?.value || '';
    const sport  = document.getElementById('sub-filter-sport')?.value || '';
    const pay    = document.getElementById('sub-filter-pay')?.value || '';

    _filtered = _rows.filter(r => {
      const s = r.subscriber;
      const matchQ = !q || s.name?.toLowerCase().includes(q) || (typeof PhoneInput!=='undefined'?PhoneInput.matches(s.phone,q):s.phone?.includes(q))
                        || r.sub?.sportName?.toLowerCase().includes(q);
      const matchStatus = !status || r.status === status;
      const matchSport  = !sport  || r.sub?.sportId === sport;
      const matchPay    = !pay || (pay === 'owing' ? (r.pay === 'unpaid' || r.pay === 'partial') : r.pay === pay);
      return matchQ && matchStatus && matchSport && matchPay;
    });
    if (!keepPage) _page = 1;
    renderTable();
  }

  /* ── Modal: Add/Edit ─────────────────────────────── */
  function modalAddEdit() {
    const t = App.t.bind(App);
    return `
    <div class="modal-overlay" id="modal-subscriber">
      <div class="modal modal-lg">
        <div class="modal-header">
          <span class="modal-title" id="sub-modal-title">${t('add_subscriber')}</span>
          <button class="modal-close" onclick="Modal.close('modal-subscriber')">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-section-title">${t('personal_information')}</div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('name')} <span class="required">*</span></label>
              <input class="form-input" id="sf-name" placeholder="${t('subscriber_name_placeholder')}">
              <div class="form-error-msg"></div>
            </div>
            <div class="form-group">
              <label class="form-label">${t('phone')} <span class="required">*</span></label>
              <input class="form-input" id="sf-phone" data-phone>
              <div class="form-error-msg"></div>
            </div>
          </div>
          <div class="form-row cols-1" id="sf-propagate-row" style="display:none">
            <div class="form-group">
              <label class="form-check" for="sf-propagate">
                <input type="checkbox" id="sf-propagate">
                <span class="form-check-label">🔄 ${t('propagate_sub_lbl')}</span>
              </label>
              <div class="text-muted" style="font-size:11px;margin-top:4px">${t('propagate_sub_hint')}</div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('gender')}</label>
              <select class="form-select" id="sf-gender">
                <option value="">${t('select_placeholder')}</option>
                <option value="female">${t('female')}</option>
                <option value="male">${t('male')}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${t('dob')}</label>
              <input class="form-input" id="sf-dob" type="date">
            </div>
          </div>
          <div class="form-row cols-1">
            <div class="form-group">
              <label class="form-label">${t('address')}</label>
              <input class="form-input" id="sf-address" placeholder="City, Area">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('email_lbl')}</label>
              <input class="form-input" id="sf-email" type="email" placeholder="email@example.com">
            </div>
            <div class="form-group">
              <label class="form-label">${t('emergency_contact')}</label>
              <input class="form-input" id="sf-emergency" placeholder="${t('emergency_placeholder')}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${t('height_cm')}</label>
              <input class="form-input" id="sf-height" type="number" min="0" max="250" placeholder="170">
            </div>
            <div class="form-group">
              <label class="form-label">${t('weight_kg')}</label>
              <input class="form-input" id="sf-weight" type="number" min="0" max="300" placeholder="65">
            </div>
          </div>
          <div class="form-row cols-1">
            <div class="form-group">
              <label class="form-label">${t('notes')}</label>
              <textarea class="form-textarea" id="sf-notes" placeholder="${t('health_notes_placeholder')}"></textarea>
            </div>
          </div>
          <div class="form-section-title">💲 ${t('own_prices_title')}</div>
          <div class="text-muted" style="font-size:11px;margin:-4px 0 8px">${t('own_prices_hint')}</div>
          <div id="sf-own-prices"></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="Modal.close('modal-subscriber')">${t('cancel')}</button>
          <button class="btn btn-primary" onclick="SubscribersModule.saveSubscriber()">💾 ${t('save')}</button>
        </div>
      </div>
    </div>`;
  }

  /* ── Modal: Profile / Detail ──────────────────────── */
  function modalProfile() {
    const t = App.t.bind(App);
    return `
    <div class="modal-overlay" id="modal-sub-profile">
      <div class="modal modal-lg">
        <div class="modal-header">
          <span class="modal-title">${t('subscriber_profile_title')}</span>
          <button class="modal-close" onclick="Modal.close('modal-sub-profile')">✕</button>
        </div>
        <div class="modal-body" id="sub-profile-body">
          <div class="page-loader"><div class="spinner"></div></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="Modal.close('modal-sub-profile')">${t('close')}</button>
          <button class="btn btn-outline" id="profile-edit-btn">✏️ ${t('edit')}</button>
          <button class="btn btn-primary" id="profile-subscribe-btn">📋 ${t('new_subscription')}</button>
        </div>
      </div>
    </div>`;
  }

  /* ── Modal: Activity Timeline ─────────────────────── */
  function modalTimeline() {
    const t = App.t.bind(App);
    return `
    <div class="modal-overlay" id="modal-sub-timeline">
      <div class="modal modal-lg">
        <div class="modal-header">
          <span class="modal-title" id="sub-timeline-title">${t('activity_word')}</span>
          <button class="modal-close" onclick="Modal.close('modal-sub-timeline')">✕</button>
        </div>
        <div class="modal-body" id="sub-timeline-body">
          <div class="page-loader"><div class="spinner"></div></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="Modal.close('modal-sub-timeline')">${t('close')}</button>
        </div>
      </div>
    </div>`;
  }

  function timelineIcon(action) {
    return {
      subscriber_added:'green', subscriber_updated:'gold', subscriber_deleted:'red',
      subscription_added:'blue', subscription_updated:'gold', subscription_deleted:'red',
      payment_recorded:'green', subscription_frozen:'blue', subscription_unfrozen:'green',
    }[action] || 'gold';
  }

  function timelineLabel(a) {
    const d = a.details || {};
    switch (a.action) {
      case 'subscriber_added':      return App.t('tl_subscriber_created');
      case 'subscriber_updated':    return App.t('tl_subscriber_updated');
      case 'subscriber_deleted':    return App.t('tl_subscriber_deleted');
      case 'subscription_added':    return `${App.t('tl_new_subscription')}${d.sport ? ' — ' + d.sport : ''}${d.amount ? ' · ' + Currency.formatUSD(d.amount) : ''}`;
      case 'subscription_updated':  return `${App.t('tl_subscription_updated')}${d.sport ? ' — ' + d.sport : ''}`;
      case 'subscription_deleted':  return `${App.t('tl_subscription_cancelled')}${d.sport ? ' — ' + d.sport : ''}`;
      case 'subscription_frozen':   return `❄ ${App.t('tl_subscription_frozen')}${d.sport ? ' — ' + d.sport : ''}${d.reason ? ' · ' + d.reason : ''}`;
      case 'subscription_unfrozen': return `☀️ ${App.t('tl_subscription_unfrozen')}${d.sport ? ' — ' + d.sport : ''}${d.days != null ? ' · ' + d.days + ' ' + App.t('days_word') : ''}${d.extended ? ' (+' + App.t('extended_word') + ')' : ''}`;
      case 'payment_recorded':      return `${App.t('tl_payment_recorded')}${d.amount ? ' — ' + Currency.formatUSD(d.amount) : ''}${d.sport ? ' (' + d.sport + ')' : ''}`;
      default: return App.t('activity_word');
    }
  }

  async function openTimeline(id, name) {
    Modal.open('modal-sub-timeline');
    document.getElementById('sub-timeline-title').textContent = `${App.t('activity_word')} — ${name}`;
    const body = document.getElementById('sub-timeline-body');
    body.innerHTML = `<div class="page-loader"><div class="spinner"></div></div>`;
    try {
      const snap = await _db.collection(COL.ACTIVITIES).orderBy('timestamp', 'desc').limit(300).get();
      const items = snap.docs
        .map(d => d.data())
        .filter(a => a.details?.subscriberId === id || a.details?.id === id);

      body.innerHTML = items.length
        ? `<div class="activity-list">${items.map(a => `
            <div class="activity-item">
              <div class="activity-dot ${timelineIcon(a.action)}"></div>
              <span class="activity-text">${timelineLabel(a)}</span>
              <span class="activity-time">${DateUtil.timeAgo(a.timestamp)}</span>
            </div>`).join('')}</div>`
        : `<p class="text-muted text-sm" style="padding:16px 0">${App.t('no_recorded_activity')}</p>`;
    } catch(e) {
      body.innerHTML = `<p style="color:var(--danger)">${App.t('failed_load_activity')}</p>`;
    }
  }

  /* ── Open Modals ──────────────────────────────────── */
  function openAdd() {
    _editId = null;
    document.getElementById('sub-modal-title').textContent = App.t('add_subscriber');
    clearForm();
    setPropagateField(false);
    Modal.open('modal-subscriber');
  }

  function openEdit(id) {
    _editId = id;
    const sub = _all.find(s => s.id === id);
    if (!sub) return;
    document.getElementById('sub-modal-title').textContent = App.t('edit') + ': ' + sub.name;
    fillForm(sub);
    setPropagateField(true);
    Modal.open('modal-subscriber');
  }

  /* "Also update past subscriptions" checkbox — edit mode only, unchecked by default */
  function setPropagateField(show) {
    const row = document.getElementById('sf-propagate-row');
    const cb  = document.getElementById('sf-propagate');
    if (row) row.style.display = show ? '' : 'none';
    if (cb)  cb.checked = false;
  }

  /* Copy the corrected name (and phone, where a record keeps one) into every
     subscription of this subscriber. Subscriptions are matched by subscriberId;
     old records saved without an id are matched by the previous name. */
  async function propagateToSubscriptions(id, oldName, oldPhone, name, phone) {
    const col = _db.collection(COL.SUBSCRIPTIONS);
    const docs = new Map();
    (await col.where('subscriberId', '==', id).get()).forEach(d => docs.set(d.id, d));
    if (oldName) {
      (await col.where('subscriberName', '==', oldName).get())
        .forEach(d => { if (!d.data().subscriberId) docs.set(d.id, d); });
    }
    const updates = [];
    docs.forEach(d => {
      const x = d.data(), u = {};
      if ((x.subscriberName || '') !== name) u.subscriberName = name;
      if (!x.subscriberId) u.subscriberId = id;
      if ('subscriberPhone' in x && x.subscriberPhone !== phone) u.subscriberPhone = phone;
      if (Object.keys(u).length) updates.push([d.ref, u]);
    });
    for (let i = 0; i < updates.length; i += 450) {        // Firestore batch limit is 500
      const batch = _db.batch();
      updates.slice(i, i + 450).forEach(([ref, u]) => batch.update(ref, u));
      await batch.commit();
    }
    return updates.length;
  }

  async function openProfile(id) {
    Modal.open('modal-sub-profile');
    const body = document.getElementById('sub-profile-body');
    body.innerHTML = `<div class="page-loader"><div class="spinner"></div></div>`;

    try {
      const sub = _all.find(s => s.id === id) || {};
      const subSnap = await _db.collection(COL.SUBSCRIPTIONS)
        .where('subscriberId','==',id).orderBy('startDate','desc').limit(5).get();
      const subs = subSnap.docs.map(d => ({id:d.id,...d.data()}));

      body.innerHTML = `
        <div class="profile-header">
          <div class="avatar avatar-xl">${initials(sub.name)}</div>
          <div class="profile-meta">
            <div class="profile-name">${sub.name}</div>
            <div class="profile-id">${(typeof PhoneInput!=='undefined'?PhoneInput.display(sub.phone):(sub.phone||''))} · ${sub.address || ''}</div>
            <div class="profile-badges" style="margin-top:8px">
              ${sub.gender ? `<span class="badge badge-info">${sub.gender === 'female' ? '♀' : '♂'} ${App.t(sub.gender)}</span>` : ''}
              ${sub._status ? `<span class="badge badge-${sub._status === 'active' ? 'active' : sub._status === 'expiring' ? 'warning' : 'expired'}">${App.t(sub._status)}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="form-section-title">${App.t('details_section')}</div>
        ${detailRow(App.t('email_lbl'), sub.email || '—')}
        ${detailRow(App.t('height_weight_lbl'), `${sub.height||'—'} cm / ${sub.weight||'—'} kg`)}
        ${detailRow(App.t('emergency_contact'), sub.emergency || '—')}
        ${detailRow(App.t('notes'), sub.notes || '—')}
        ${Object.keys(sub.monthlyPrices || {}).length ? detailRow('💲 ' + App.t('own_prices_title'),
          Object.entries(sub.monthlyPrices).map(([id, v]) => `${(_sports.find(x => x.id === id) || {}).name || '—'}: ${Currency.formatUSD(v)}`).join(' · ')) : ''}

        <div class="form-section-title" style="margin-top:20px">${App.t('subscription_history')}</div>
        ${subs.length ? subs.map(s => `
          <div class="payment-item">
            <div class="payment-icon ${DateUtil.isExpired(s.endDate) ? 'partial' : 'paid'}">
              ${DateUtil.isExpired(s.endDate) ? '⏱' : '✓'}
            </div>
            <div class="payment-info">
              <div class="payment-desc">${s.sportName || '—'} · ${s.coachName || App.t('no_coach_lbl')}</div>
              <div class="payment-date">${DateUtil.format(s.startDate)} → ${DateUtil.format(s.endDate)}</div>
            </div>
            <div class="payment-amount">${Currency.formatUSD(s.amountPaid || 0)}</div>
          </div>`).join('') : `<p class="text-muted text-sm">${App.t('no_subscriptions_yet')}</p>`}
      `;

      document.getElementById('profile-edit-btn').onclick = () => {
        Modal.close('modal-sub-profile'); openEdit(id);
      };
      document.getElementById('profile-subscribe-btn').onclick = async () => {
        Modal.close('modal-sub-profile');
        await App.navigate('subscriptions');
        SubscriptionsModule?.openNew(id, sub.name);
      };
    } catch(e) {
      body.innerHTML = `<p style="color:var(--danger)">${App.t('failed_load_profile')}</p>`;
    }
  }

  function detailRow(label, value) {
    return `<div class="detail-row"><span class="detail-label">${label}</span><span class="detail-value">${value}</span></div>`;
  }

  /* ── Member's own monthly price (per sport) ──────────
     subscriber.monthlyPrices = { sportId: price }. Empty = follows the sport's
     price. When set it has priority over the sport's price everywhere
     (new subscription, auto-renewal, Pay next period, sport price changes). */
  function renderOwnPrices(map) {
    const box = document.getElementById('sf-own-prices'); if (!box) return;
    map = map || {};
    box.innerHTML = _sports.length ? _sports.map(sp => {
      const v = Number(map[sp.id]) > 0 ? Number(map[sp.id]) : '';
      return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
        <span style="flex:1">${sp.icon || '🏋️'} ${sp.name} <small class="text-muted">(${App.t('sport_price_word')} ${Currency.formatUSD(sp.price)})</small></span>
        <div class="currency-input-wrap" style="width:140px">
          <span class="currency-prefix">$</span>
          <input class="form-input sf-own-price" data-sport="${sp.id}" type="number" min="0" step="0.01" value="${v}" placeholder="${sp.price ?? ''}">
        </div>
      </div>`;
    }).join('') : `<p class="text-muted text-sm">${App.t('no_data')}</p>`;
  }
  function readOwnPrices() {
    const out = {};
    document.querySelectorAll('#sf-own-prices .sf-own-price').forEach(el => {
      const v = Number(el.value);
      if (el.value !== '' && v > 0) out[el.dataset.sport] = Math.round(v * 100) / 100;
    });
    return out;
  }
  const _monthsOf = s => Number(s.months) > 0 ? Number(s.months)
    : (!s.startDate || !s.endDate) ? 1 : Math.max(1, Math.round(DateUtil.diffDays(s.endDate, s.startDate) / 30.44));
  function _nextMonthStart() {
    const d = new Date(), n = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-01`;
  }
  /* Own price changed → move this member's subscriptions of that sport that are
     still unpaid and start next month or later (same conditions as a sport
     price change). Paid / partly paid / current periods are never touched.
     Price removed → those periods go back to the sport's price. Returns count. */
  async function applyOwnPrices(subscriberId, oldMap, newMap) {
    const changed = _sports.filter(sp => (Number(oldMap[sp.id]) || 0) !== (Number(newMap[sp.id]) || 0));
    if (!changed.length) return 0;
    const from = _nextMonthStart();
    const snap = await _db.collection(COL.SUBSCRIPTIONS).where('subscriberId', '==', subscriberId).get();
    const ups = [];
    snap.docs.forEach(doc => {
      const s = doc.data();
      const sp = changed.find(x => x.id === s.sportId); if (!sp) return;
      if ((Number(s.amountPaid) || 0) > 0) return;
      if (!s.startDate || s.startDate < from) return;
      const monthly = Number(newMap[sp.id]) > 0 ? Number(newMap[sp.id]) : (Number(sp.price) || 0);
      const total = Math.round(monthly * _monthsOf(s) * 100) / 100;
      if ((Number(s.totalAmount) || 0) === total) return;
      ups.push({ ref: doc.ref, total });
    });
    for (let i = 0; i < ups.length; i += 400) {
      const b = _db.batch();
      ups.slice(i, i + 400).forEach(u => b.update(u.ref, { totalAmount: u.total, paymentMethod: 'unpaid' }));
      await b.commit();
    }
    return ups.length;
  }

  /* ── Form Helpers ────────────────────────────────── */
  function clearForm() {
    ['sf-name','sf-phone','sf-gender','sf-dob','sf-address','sf-email',
     'sf-emergency','sf-height','sf-weight','sf-notes'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    renderOwnPrices({});
  }

  function fillForm(sub) {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
    set('sf-name', sub.name);
    set('sf-phone', sub.phone);
    set('sf-gender', sub.gender);
    set('sf-dob', sub.dob);
    set('sf-address', sub.address);
    set('sf-email', sub.email);
    set('sf-emergency', sub.emergency);
    set('sf-height', sub.height);
    set('sf-weight', sub.weight);
    set('sf-notes', sub.notes);
    renderOwnPrices(sub.monthlyPrices);
  }

  /* ── Save ────────────────────────────────────────── */
  async function saveSubscriber() {
    const ok = Validate.form([
      { id: 'sf-name',  rules: ['required'], label: App.t('name') },
      { id: 'sf-phone', rules: ['required'], label: App.t('phone') },
    ]);
    if (!ok) return;

    const data = {
      name:      document.getElementById('sf-name').value.trim(),
      phone:     document.getElementById('sf-phone').value.trim(),
      gender:    document.getElementById('sf-gender').value,
      dob:       document.getElementById('sf-dob').value,
      address:   document.getElementById('sf-address').value.trim(),
      email:     document.getElementById('sf-email').value.trim(),
      emergency: document.getElementById('sf-emergency').value.trim(),
      height:    document.getElementById('sf-height').value,
      weight:    document.getElementById('sf-weight').value,
      notes:     document.getElementById('sf-notes').value.trim(),
      monthlyPrices: readOwnPrices(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    };

    try {
      if (_editId) {
        const prev = _all.find(s => s.id === _editId) || {};
        const propagate = !!document.getElementById('sf-propagate')?.checked;
        await _db.collection(COL.SUBSCRIBERS).doc(_editId).update(data);
        await logActivity(_db, 'subscriber_updated', { name: data.name, id: _editId, subscriberId: _editId });
        try {
          const n = await applyOwnPrices(_editId, prev.monthlyPrices || {}, data.monthlyPrices);
          if (n) Toast.success(App.t('own_prices_applied').replace('{n}', n));
        } catch (e) { console.error('Applying own prices failed', e); Toast.error(App.t('own_prices_failed')); }
        if (propagate) {
          try {
            const n = await propagateToSubscriptions(_editId, prev.name || '', prev.phone || '', data.name, data.phone);
            if (n) Toast.success(App.t('propagate_sub_done').replace('{n}', n));
          } catch (e) {
            console.error('Propagate to subscriptions failed', e);
            Toast.error(App.t('propagate_sub_failed'));
          }
        }
      } else {
        data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        const ref = await _db.collection(COL.SUBSCRIBERS).add(data);
        await logActivity(_db, 'subscriber_added', { name: data.name, id: ref.id, subscriberId: ref.id });
      }
      Toast.success(App.t('saved'));
      Modal.close('modal-subscriber');
      await loadData();
    } catch(e) {
      Toast.error(App.t('error_generic'));
    }
  }

  /* ── Delete ──────────────────────────────────────── */
  function deleteSubscriber(id, name) {
    Modal.confirm({
      title: App.t('delete_subscriber_title'),
      message: App.t('delete_confirm') + `<br><strong>${name}</strong>`,
      type: 'danger',
      confirmText: App.t('delete'),
      onConfirm: async () => {
        try {
          await _db.collection(COL.SUBSCRIBERS).doc(id).delete();
          await logActivity(_db, 'subscriber_deleted', { name, id, subscriberId: id });
          Toast.success(App.t('deleted'));
          await loadData();
        } catch(e) { Toast.error(App.t('error_generic')); }
      }
    });
  }

  /* ── WhatsApp ─────────────────────────────────────── */
  function whatsapp(id) {
    const sub = _all.find(s => s.id === id);
    if (!sub?.phone) return Toast.warning(App.t('no_phone_number'));
    const msg = `${App.t('whatsapp_hello')} ${sub.name}, ${App.t('whatsapp_default_msg')}`;
    window.open(buildWhatsAppLink(sub.phone, msg), '_blank');
  }

  /* ── CSV Export ──────────────────────────────────── */
  function exportCSV() {
    const rows = [[App.t('name'), App.t('phone'), App.t('gender'), App.t('address'), App.t('sport'), App.t('status_lbl'),
      App.t('start_date'), App.t('expires'), App.t('total'), App.t('paid'), App.t('remaining')]];
    _filtered.forEach(r => {
      const s = r.subscriber, sub = r.sub;
      rows.push([s.name, (typeof PhoneInput!=='undefined'?PhoneInput.pretty(s.phone):s.phone), s.gender, s.address, sub?.sportName || '', r.status,
        sub?.startDate || '', sub?.endDate || '',
        sub ? String(sub.totalAmount || 0) : '', sub ? String(sub.amountPaid || 0) : '',
        sub ? String(r.remaining) : '']);
    });
    const csv = rows.map(r => r.map(c => `"${(c||'').replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `venus_subscribers_${DateUtil.today()}.csv`;
    a.click();
  }

  /* ── Public ──────────────────────────────────────── */
  return { render, openAdd, openEdit, openProfile, saveSubscriber,
           deleteSubscriber, whatsapp, onSearch, onFilter, goPage, exportCSV,
           showSearchSuggestions, hideSearchSuggestions, selectSearchTerm,
           openTimeline };
})();