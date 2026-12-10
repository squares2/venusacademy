// ═══════════════════════════════════════════════════
//  VENUS GYM — Finance & Partners (owner only)
//
//  One ledger of every dollar that came in or went out:
//    in  ← subscriptions (amount paid, dated by the period's start date)
//        ← POS sales (amount paid, split over the sold items, dated by the sale)
//        ← courses (members' payments, dated by the day they joined)
//    out ← coach commissions on subscriptions, course coach costs & course
//          expenses, the capital price of the POS items sold, and the gym's other
//          expenses entered here (rent, salaries…)
//  Net profit = in − out. Partners get their share % of the net profit;
//  payouts given to them are recorded, so the balance still owed is always known.
//
//  Partners / payouts / other expenses live in settings/finance.
// ═══════════════════════════════════════════════════
const FinanceModule = (() => {
  const EN = {
    title: 'Finance & Partners', subtitle: 'Income, costs, net profit and the partners\' split',
    tab_overview: 'Overview', tab_partners: 'Partners', tab_expenses: 'Expenses',
    p_today: 'Today', p_7d: 'Last 7 days', p_month: 'This month', p_lastmonth: 'Last month', p_3m: 'Last 3 months',
    p_year: 'This year', p_lastyear: 'Last year', p_all: 'All time', p_custom: 'Custom',
    src_all: 'All sources', src_subs: 'Subscriptions', src_pos: 'Point of sale', src_courses: 'Courses', src_other: 'Other expenses',
    all_sports: 'All sports', all_products: 'All items', all_courses: 'All courses',
    by_day: 'By day', by_month: 'By month', by_year: 'By year', auto: 'Auto',
    income: 'Income', costs: 'Costs', net: 'Net profit', margin: 'Margin', avg_day: 'Average / day',
    vs_prev: 'vs previous period', best: 'Best', no_data: 'No money movement in this period',
    chart_title: 'Income & net profit', mix_title: 'Where the money comes from', costs_title: 'Where the money goes',
    sports_title: 'Subscriptions by sport', products_title: 'Best-selling items', courses_title: 'Courses — net result',
    click_filter: 'Click a line to see only it', clear_filter: 'Show everything',
    pos_profit: 'POS profit', c_goods: 'Cost of items sold', c_commission: 'Coach commissions', c_course: 'Course costs', c_rent: 'Rent', c_salaries: 'Salaries', c_utilities: 'Electricity & water',
    c_stock: 'Stock purchases', c_maintenance: 'Maintenance & equipment', c_marketing: 'Marketing', c_other: 'Other',
    qty: 'qty', subs_n: 'payments', members_n: 'members',
    split_title: 'Profit split for this period', split_hint: 'Always on the whole gym\'s net profit for the chosen period (source / sport / item filters are not applied here).',
    owner: 'Owner', share: 'Share', amount: 'Amount', partners_title: 'Partners', add_partner: '+ Add partner',
    partner_name: 'Partner name', partner_since: 'Partner since', save: 'Save', remove: 'Remove', cancel: 'Cancel',
    shares_over: 'The partners\' shares add up to more than 100%', saved: 'Saved', save_failed: 'Saving failed — check the connection and try again',
    monthly_title: 'Month by month', month: 'Month',
    balance_title: 'Partner balances (all time)', earned: 'Earned', paid_out: 'Paid out', due: 'Still owed', overpaid: 'Paid ahead',
    pay_partner: '💵 Record a payout', payout_title: 'Payout to a partner', partner: 'Partner', date: 'Date', note: 'Note',
    payouts_title: 'Payouts history', no_payouts: 'No payouts recorded yet', no_partners: 'No partners yet — add one to split the profit',
    statement: '🖨 Statement', delete_q: 'Delete this entry?', deleted: 'Deleted',
    add_expense: '+ Add expense', expense_title: 'Gym expense', category: 'Category', expenses_title: 'Other expenses in this period',
    no_expenses: 'No other expenses in this period', expenses_hint: 'Costs that aren\'t already in the app (rent, salaries, electricity, buying stock…). They reduce the net profit before it is split. Items with a capital price are already deducted when they are sold — don\'t enter buying them here as well, or they are counted twice.',
    since_note: 'counts profit from {d}', stmt_title: 'Partner statement', stmt_period: 'Period', stmt_total: 'Total',
    loading_fail: 'Failed to load the finance data', amount_req: 'Enter an amount', name_req: 'Enter a name',
  };
  const AR = {
    title: 'المالية والشركاء', subtitle: 'المداخيل والمصاريف وصافي الربح وحصص الشركاء',
    tab_overview: 'نظرة عامة', tab_partners: 'الشركاء', tab_expenses: 'المصاريف',
    p_today: 'اليوم', p_7d: 'آخر 7 أيام', p_month: 'هذا الشهر', p_lastmonth: 'الشهر الماضي', p_3m: 'آخر 3 أشهر',
    p_year: 'هذه السنة', p_lastyear: 'السنة الماضية', p_all: 'كل الفترات', p_custom: 'فترة مخصصة',
    src_all: 'كل المصادر', src_subs: 'الاشتراكات', src_pos: 'نقطة البيع', src_courses: 'الدورات', src_other: 'مصاريف أخرى',
    all_sports: 'كل الرياضات', all_products: 'كل الأصناف', all_courses: 'كل الدورات',
    by_day: 'يومي', by_month: 'شهري', by_year: 'سنوي', auto: 'تلقائي',
    income: 'المداخيل', costs: 'المصاريف', net: 'صافي الربح', margin: 'نسبة الربح', avg_day: 'المعدل اليومي',
    vs_prev: 'مقارنة بالفترة السابقة', best: 'الأفضل', no_data: 'لا توجد حركة مالية في هذه الفترة',
    chart_title: 'المداخيل وصافي الربح', mix_title: 'من أين يأتي المال', costs_title: 'أين يذهب المال',
    sports_title: 'الاشتراكات حسب الرياضة', products_title: 'الأصناف الأكثر مبيعاً', courses_title: 'الدورات — النتيجة الصافية',
    click_filter: 'اضغط على سطر لعرضه وحده', clear_filter: 'عرض الكل',
    pos_profit: 'ربح نقطة البيع', c_goods: 'كلفة المنتجات المباعة', c_commission: 'عمولات المدربين', c_course: 'تكاليف الدورات', c_rent: 'إيجار', c_salaries: 'رواتب', c_utilities: 'كهرباء وماء',
    c_stock: 'شراء بضاعة', c_maintenance: 'صيانة ومعدات', c_marketing: 'إعلانات', c_other: 'أخرى',
    qty: 'كمية', subs_n: 'دفعة', members_n: 'مشترك',
    split_title: 'تقسيم الربح لهذه الفترة', split_hint: 'دائماً على صافي ربح النادي كاملاً للفترة المختارة (فلاتر المصدر / الرياضة / الصنف لا تُطبَّق هنا).',
    owner: 'المالك', share: 'الحصة', amount: 'المبلغ', partners_title: 'الشركاء', add_partner: '+ إضافة شريك',
    partner_name: 'اسم الشريك', partner_since: 'شريك منذ', save: 'حفظ', remove: 'حذف', cancel: 'إلغاء',
    shares_over: 'مجموع حصص الشركاء أكثر من 100%', saved: 'تم الحفظ', save_failed: 'فشل الحفظ — تحقق من الاتصال وحاول مجدداً',
    monthly_title: 'شهراً بشهر', month: 'الشهر',
    balance_title: 'أرصدة الشركاء (كل الفترات)', earned: 'المستحق', paid_out: 'المدفوع', due: 'الباقي له', overpaid: 'مدفوع مسبقاً',
    pay_partner: '💵 تسجيل دفعة', payout_title: 'دفعة لشريك', partner: 'الشريك', date: 'التاريخ', note: 'ملاحظة',
    payouts_title: 'سجل الدفعات', no_payouts: 'لا توجد دفعات مسجلة بعد', no_partners: 'لا يوجد شركاء بعد — أضف شريكاً لتقسيم الربح',
    statement: '🖨 كشف حساب', delete_q: 'حذف هذا السجل؟', deleted: 'تم الحذف',
    add_expense: '+ إضافة مصروف', expense_title: 'مصروف للنادي', category: 'الفئة', expenses_title: 'المصاريف الأخرى في هذه الفترة',
    no_expenses: 'لا توجد مصاريف أخرى في هذه الفترة', expenses_hint: 'مصاريف غير موجودة أصلاً في البرنامج (إيجار، رواتب، كهرباء، شراء بضاعة…). تُخصم من صافي الربح قبل تقسيمه. المنتجات التي لها سعر رأس مال تُخصم كلفتها تلقائياً عند بيعها — لا تُدخل شراءها هنا أيضاً كي لا تُحتسب مرتين.',
    since_note: 'يُحتسب الربح من {d}', stmt_title: 'كشف حساب شريك', stmt_period: 'الفترة', stmt_total: 'المجموع',
    loading_fail: 'فشل تحميل البيانات المالية', amount_req: 'أدخل المبلغ', name_req: 'أدخل الاسم',
  };
  const t = k => ((typeof App !== 'undefined' && App.lang === 'ar') ? AR : EN)[k] || EN[k] || k;
  const $ = n => Currency.formatUSD(Number(n) || 0);
  const esc = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const parse = s => new Date(s + 'T00:00:00');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const COLORS = { subs: '#C9A84C', pos: '#3498DB', courses: '#2ECC71' };
  const EXP_CATS = ['rent','salaries','utilities','stock','maintenance','marketing','other'];
  const F_KEY = 'venus_fin_filters';

  let _db, _tab = 'overview';
  let _raw = null;            // collections as loaded
  let _fin = { partners: [], payouts: [], expenses: [] }; // settings/finance
  let _ledger = [];           // every money movement
  let _posLines = [];         // every sold item with its capital price (see PosProfit)
  let _f = { period: 'month', from: '', to: '', src: 'all', sport: '', product: '', course: '', group: 'auto' };
  try { Object.assign(_f, JSON.parse(localStorage.getItem(F_KEY) || '{}')); } catch (_) {}
  const saveF = () => { try { localStorage.setItem(F_KEY, JSON.stringify(_f)); } catch (_) {} };

  /* ── Page ─────────────────────────────────────────── */
  async function render(db) {
    _db = db;
    const c = document.getElementById('page-content');
    c.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">${t('title')}</h1>
          <p class="page-subtitle">${t('subtitle')}</p>
        </div>
      </div>
      <div class="fin-tabs" id="fin-tabs">
        ${['overview','partners','expenses'].map(k => `<button class="fin-tab${_tab===k?' active':''}" data-tab="${k}">${t('tab_'+k)}</button>`).join('')}
      </div>
      <div class="fin-bar" id="fin-bar"></div>
      <div id="fin-body"><div class="page-loader"><div class="spinner"></div></div></div>`;
    c.querySelector('#fin-tabs').addEventListener('click', e => {
      const b = e.target.closest('[data-tab]'); if (!b) return;
      _tab = b.dataset.tab;
      c.querySelectorAll('.fin-tab').forEach(x => x.classList.toggle('active', x === b));
      draw();
    });
    try { await load(); } catch (e) {
      console.error(e);
      document.getElementById('fin-body').innerHTML = `<p style="color:var(--danger)">${t('loading_fail')}</p>`;
      return;
    }
    draw();
  }

  async function load() {
    const [subs, sales, courses, sports, products, fin, costs] = await Promise.all([
      _db.collection(COL.SUBSCRIPTIONS).get(),
      _db.collection(COL.SALES).get(),
      _db.collection(COL.COURSES).get(),
      _db.collection(COL.SPORTS).get(),
      _db.collection(COL.PRODUCTS).get(),
      _db.collection(COL.SETTINGS).doc('finance').get().catch(() => null),
      PosProfit.loadCosts(_db),
    ]);
    const m = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
    _raw = { subs: m(subs), sales: m(sales), courses: m(courses), sports: m(sports), products: m(products), costs };
    const f = fin && fin.exists ? fin.data() : {};
    _fin = { partners: f.partners || [], payouts: f.payouts || [], expenses: f.expenses || [] };
    buildLedger();
  }

  /* ── Ledger ───────────────────────────────────────── */
  function buildLedger() {
    const L = []; _posLines = [];
    const sportName = id => (_raw.sports.find(s => s.id === id) || {}).name;
    _raw.subs.forEach(s => {
      const paid = Number(s.amountPaid) || 0;
      if (!(paid > 0) || !s.startDate) return;
      const base = { date: s.startDate, src: 'subs', sport: s.sportId || '', sportName: s.sportName || sportName(s.sportId) || '—' };
      L.push({ ...base, kind: 'in', amount: paid, who: s.subscriberName || '' });
      const com = s.coachName ? paid * (Number(s.coachCommission) || 0) / 100 : 0;
      if (com > 0) L.push({ ...base, kind: 'out', cat: 'commission', amount: com, label: s.coachName });
    });
    _raw.sales.forEach(x => {
      const d = x.createdAt?.toDate?.(); if (!d) return;
      const total = Number(x.totalUsd) || 0;
      const paid = Math.min(total, Number(x.amountPaid ?? total) || 0);
      // capital price of what was sold (in full, even if the bill is only partly paid)
      PosProfit.lines(x, _raw.costs, total > 0 ? Math.max(0, paid) / total : 1).forEach(l => {
        _posLines.push({ ...l, date: ymd(d) });
        if (l.cost > 0) L.push({ date: ymd(d), src: 'pos', kind: 'out', cat: 'goods', amount: l.cost, product: l.product, productName: l.name, label: l.name });
      });
      if (!(paid > 0)) return;
      const items = (x.items || []).filter(i => (Number(i.qty) || 0) * (Number(i.priceUsd) || 0) > 0);
      const ratio = total > 0 ? paid / total : 1;
      if (!items.length) { L.push({ date: ymd(d), src: 'pos', kind: 'in', amount: paid, product: '', productName: '—', qty: 0 }); return; }
      items.forEach(i => L.push({ date: ymd(d), src: 'pos', kind: 'in', amount: i.qty * i.priceUsd * ratio,
        product: i.id || i.name, productName: i.name || '—', qty: Number(i.qty) || 0 }));
    });
    _raw.courses.forEach(c => {
      const cDate = c.startDate || (c.createdAt?.toDate ? ymd(c.createdAt.toDate()) : '');
      const base = { src: 'courses', course: c.id, courseName: c.name || '—' };
      (c.members || []).forEach(mb => {
        const paid = Number(mb.amountPaid) || 0;
        const date = mb.joinedAt || cDate;
        if (paid > 0 && date) L.push({ ...base, date, kind: 'in', amount: paid, who: mb.name || '' });
      });
      const coachCost = (c.coaches || []).reduce((a, x) => a + (Number(x.cost) || 0), 0);
      if (coachCost > 0 && cDate) L.push({ ...base, date: cDate, kind: 'out', cat: 'course', amount: coachCost, label: c.name });
      (c.expenses || []).forEach(e => {
        const a = Number(e.amount) || 0, date = e.date || cDate;
        if (a > 0 && date) L.push({ ...base, date, kind: 'out', cat: 'course', amount: a, label: e.label || c.name });
      });
    });
    _fin.expenses.forEach(e => {
      if ((Number(e.amount) || 0) > 0 && e.date) L.push({ date: e.date, src: 'other', kind: 'out', cat: e.cat || 'other', amount: Number(e.amount), label: e.note || '', id: e.id });
    });
    L.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    _ledger = L;
  }

  /* ── Period ───────────────────────────────────────── */
  function range(f = _f) {
    const now = new Date(), Y = now.getFullYear(), M = now.getMonth();
    const today = ymd(now);
    switch (f.period) {
      case 'today': return [today, today];
      case '7d': return [ymd(new Date(Y, M, now.getDate() - 6)), today];
      case 'month': return [ymd(new Date(Y, M, 1)), ymd(new Date(Y, M + 1, 0))];
      case 'lastmonth': return [ymd(new Date(Y, M - 1, 1)), ymd(new Date(Y, M, 0))];
      case '3m': return [ymd(new Date(Y, M - 2, 1)), ymd(new Date(Y, M + 1, 0))];
      case 'year': return [`${Y}-01-01`, `${Y}-12-31`];
      case 'lastyear': return [`${Y-1}-01-01`, `${Y-1}-12-31`];
      case 'custom': {
        let a = f.from || ymd(new Date(Y, M, 1)), b = f.to || today;
        if (a > b) [a, b] = [b, a];
        return [a, b];
      }
      default: return [_ledger.length ? _ledger[0].date : today, _ledger.length ? _ledger[_ledger.length - 1].date > today ? _ledger[_ledger.length - 1].date : today : today];
    }
  }
  const days = (a, b) => Math.round((parse(b) - parse(a)) / 86400000) + 1;
  function prevRange(a, b) {
    if (_f.period === 'all') return null;
    if (_f.period === 'month' || _f.period === 'lastmonth' || _f.period === '3m') {
      const n = _f.period === '3m' ? 3 : 1, s = parse(a);
      return [ymd(new Date(s.getFullYear(), s.getMonth() - n, 1)), ymd(new Date(s.getFullYear(), s.getMonth(), 0))];
    }
    if (_f.period === 'year' || _f.period === 'lastyear') { const y = +a.slice(0, 4) - 1; return [`${y}-01-01`, `${y}-12-31`]; }
    const n = days(a, b), s = parse(a);
    return [ymd(new Date(s.getFullYear(), s.getMonth(), s.getDate() - n)), ymd(new Date(s.getFullYear(), s.getMonth(), s.getDate() - 1))];
  }

  // Ledger entries that match the source / item filters (period applied separately)
  function matches(e, f = _f) {
    if (f.src === 'all') return true;
    if (e.src !== f.src) return false;
    if (f.src === 'subs' && f.sport && e.sport !== f.sport) return false;
    if (f.src === 'pos' && f.product && e.product !== f.product) return false;
    if (f.src === 'courses' && f.course && e.course !== f.course) return false;
    return true;
  }
  const inR = (e, a, b) => e.date >= a && e.date <= b;
  function totals(list) {
    const r = { in: 0, out: 0, subs: 0, pos: 0, courses: 0 };
    list.forEach(e => { if (e.kind === 'in') { r.in += e.amount; r[e.src] += e.amount; } else r.out += e.amount; });
    r.net = r.in - r.out;
    return r;
  }

  function groupOf(a, b) {
    if (_f.group !== 'auto') return _f.group;
    const n = days(a, b);
    return n <= 62 ? 'day' : n <= 800 ? 'month' : 'year';
  }
  const keyOf = (date, g) => g === 'day' ? date : g === 'month' ? date.slice(0, 7) : date.slice(0, 4);
  function bucketKeys(a, b, g) {
    const out = [];
    if (g === 'day') { for (let d = parse(a); ymd(d) <= b; d.setDate(d.getDate() + 1)) out.push(ymd(d)); }
    else if (g === 'month') { for (let d = new Date(+a.slice(0,4), +a.slice(5,7) - 1, 1); keyOf(ymd(d),'month') <= b.slice(0,7); d.setMonth(d.getMonth() + 1)) out.push(ymd(d).slice(0, 7)); }
    else for (let y = +a.slice(0, 4); y <= +b.slice(0, 4); y++) out.push(String(y));
    return out.slice(-400);
  }
  function bucketLabel(k, g, long = false) {
    const lang = (typeof App !== 'undefined' && App.lang === 'ar') ? 'ar' : 'en-GB';
    if (g === 'day') { const d = parse(k); return long ? d.toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : `${d.getDate()}/${d.getMonth() + 1}`; }
    if (g === 'month') { const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, 1); return d.toLocaleDateString(lang, long ? { month: 'long', year: 'numeric' } : { month: 'short', year: '2-digit' }); }
    return k;
  }

  /* ── Filter bar ───────────────────────────────────── */
  function drawBar() {
    const bar = document.getElementById('fin-bar'); if (!bar) return;
    const periods = ['today','7d','month','lastmonth','3m','year','lastyear','all','custom'];
    const sel = (id, opts, val) => `<select class="filter-select" id="${id}">${opts.map(([v, l]) => `<option value="${v}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const sportsOpts = [['', t('all_sports')], ..._raw.sports.map(s => [s.id, s.name])];
    const prodMap = new Map(); _ledger.forEach(e => { if (e.src === 'pos' && e.product) prodMap.set(e.product, e.productName); });
    const prodOpts = [['', t('all_products')], ...[...prodMap].sort((x, y) => String(x[1]).localeCompare(String(y[1])))];
    const courseOpts = [['', t('all_courses')], ..._raw.courses.map(c => [c.id, c.name || '—'])];
    const showFilters = _tab === 'overview';
    bar.innerHTML = `
      <div class="fin-chips">${periods.map(p => `<button class="fin-chip${_f.period === p ? ' active' : ''}" data-period="${p}">${t('p_' + p)}</button>`).join('')}</div>
      <div class="fin-filters">
        <span class="fin-range"${_f.period === 'custom' ? '' : ' style="display:none"'}>
          <input class="filter-select" type="date" id="fin-from" value="${_f.from || range()[0]}">
          <span>→</span>
          <input class="filter-select" type="date" id="fin-to" value="${_f.to || range()[1]}">
        </span>
        ${showFilters ? sel('fin-src', ['all','subs','pos','courses'].map(s => [s, t('src_' + s)]), _f.src) : ''}
        ${showFilters && _f.src === 'subs' ? sel('fin-sport', sportsOpts, _f.sport) : ''}
        ${showFilters && _f.src === 'pos' ? sel('fin-product', prodOpts, _f.product) : ''}
        ${showFilters && _f.src === 'courses' ? sel('fin-course', courseOpts, _f.course) : ''}
        ${showFilters ? sel('fin-group', [['auto', t('auto')], ['day', t('by_day')], ['month', t('by_month')], ['year', t('by_year')]], _f.group) : ''}
      </div>`;
    bar.querySelectorAll('[data-period]').forEach(b => b.onclick = () => { _f.period = b.dataset.period; saveF(); draw(); });
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onchange = () => { fn(el.value); saveF(); draw(); }; };
    on('fin-from', v => _f.from = v); on('fin-to', v => _f.to = v);
    on('fin-src', v => { _f.src = v; _f.sport = _f.product = _f.course = ''; });
    on('fin-sport', v => _f.sport = v); on('fin-product', v => _f.product = v); on('fin-course', v => _f.course = v);
    on('fin-group', v => _f.group = v);
  }

  function draw() {
    if (!_raw) return;
    drawBar();
    const body = document.getElementById('fin-body'); if (!body) return;
    if (_tab === 'partners') body.innerHTML = partnersHtml();
    else if (_tab === 'expenses') body.innerHTML = expensesHtml();
    else body.innerHTML = overviewHtml();
    bind(body);
  }

  /* ── Overview ─────────────────────────────────────── */
  function overviewHtml() {
    const [a, b] = range();
    const list = _ledger.filter(e => inR(e, a, b) && matches(e));
    const T = totals(list);
    const showPos = _f.src === 'all' || _f.src === 'pos';
    const ip = PosProfit.group(showPos ? _posLines.filter(l => inR(l, a, b) && (_f.src !== 'pos' || !_f.product || l.product === _f.product)) : []);
    const pr = prevRange(a, b);
    const P = pr ? totals(_ledger.filter(e => inR(e, pr[0], pr[1]) && matches(e))) : null;
    const g = groupOf(a, b);
    const keys = bucketKeys(a, b, g);
    const B = new Map(keys.map(k => [k, { k, in: 0, out: 0, subs: 0, pos: 0, courses: 0 }]));
    list.forEach(e => { const x = B.get(keyOf(e.date, g)); if (!x) return; if (e.kind === 'in') { x.in += e.amount; x[e.src] += e.amount; } else x.out += e.amount; });
    const buckets = [...B.values()].map(x => ({ ...x, net: x.in - x.out }));
    const best = buckets.reduce((m, x) => x.net > (m ? m.net : -Infinity) ? x : m, null);
    const nDays = Math.max(1, Math.min(days(a, b), days(a, ymd(new Date())) || 1));

    const delta = (cur, prev) => {
      if (!P || !(Math.abs(prev) > 0.004)) return '';
      const p = (cur - prev) / Math.abs(prev) * 100;
      return `<span class="fin-delta ${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toFixed(0)}% <small>${t('vs_prev')}</small></span>`;
    };
    const filterName = _f.src === 'subs' && _f.sport ? (_raw.sports.find(s => s.id === _f.sport) || {}).name
      : _f.src === 'pos' && _f.product ? (_ledger.find(e => e.product === _f.product) || {}).productName
      : _f.src === 'courses' && _f.course ? (_raw.courses.find(c => c.id === _f.course) || {}).name : '';

    return `
      ${filterName || _f.src !== 'all' ? `<div class="fin-focus">🔎 ${esc(t('src_' + _f.src))}${filterName ? ' · <b>' + esc(filterName) + '</b>' : ''}
        <button class="btn btn-ghost btn-sm" data-act="clear">✕ ${t('clear_filter')}</button></div>` : ''}
      <div class="fin-hero">
        <div class="fin-hero-main">
          <div class="fin-hero-label">${t('net')} · ${esc(periodTitle(a, b))}</div>
          <div class="fin-hero-value ${T.net >= 0 ? 'pos' : 'neg'}">${$(T.net)}</div>
          ${delta(T.net, P ? P.net : 0)}
        </div>
        <div class="fin-hero-side">
          <div class="fin-kpi"><span>${t('income')}</span><b style="color:var(--gold-400)">${$(T.in)}</b>${delta(T.in, P ? P.in : 0)}</div>
          <div class="fin-kpi"><span>${t('costs')}</span><b style="color:var(--danger)">${$(T.out)}</b></div>
          ${showPos ? `<div class="fin-kpi"><span>${t('pos_profit')}</span><b style="color:${ip.total.profit >= 0 ? 'var(--success)' : 'var(--danger)'}">${$(ip.total.profit)}</b></div>` : ''}
          <div class="fin-kpi"><span>${t('margin')}</span><b>${T.in > 0 ? Math.round(T.net / T.in * 100) + '%' : '—'}</b></div>
          <div class="fin-kpi"><span>${t('avg_day')}</span><b>${$(T.net / nDays)}</b></div>
          ${best && best.net > 0 && buckets.length > 1 ? `<div class="fin-kpi"><span>${t('best')} · ${esc(bucketLabel(best.k, g, true))}</span><b style="color:var(--success)">${$(best.net)}</b></div>` : ''}
        </div>
      </div>
      <div class="chart-card fin-chart-card">
        <div class="chart-card-header"><div>
          <div class="chart-title">${t('chart_title')}</div>
          <div class="chart-subtitle fin-legend">
            ${['subs','pos','courses'].filter(s => _f.src === 'all' || _f.src === s).map(s => `<span><i style="background:${COLORS[s]}"></i>${t('src_' + s)}</span>`).join('')}
            <span><i class="line"></i>${t('net')}</span>
          </div>
        </div></div>
        ${list.length ? comboChart(buckets, g) : `<p class="text-muted" style="padding:30px 0;text-align:center">${t('no_data')}</p>`}
      </div>
      <div class="fin-grid">
        ${_f.src === 'all' ? mixCard(T) : ''}
        ${costsCard(list)}
        ${(_f.src === 'all' || _f.src === 'subs') ? rankCard(t('sports_title'), groupBy(list.filter(e => e.src === 'subs' && e.kind === 'in'), 'sport', 'sportName'), 'sport', COLORS.subs, t('subs_n')) : ''}
        ${(_f.src === 'all' || _f.src === 'pos') ? rankCard(t('products_title'), groupBy(list.filter(e => e.src === 'pos' && e.kind === 'in'), 'product', 'productName'), 'product', COLORS.pos, t('qty')) : ''}
        ${showPos ? PosProfit.card(ip, { click: true, subtitle: t('click_filter') }) : ''}
        ${(_f.src === 'all' || _f.src === 'courses') ? coursesCard(list) : ''}
      </div>`;
  }

  function periodTitle(a, b) {
    if (_f.period !== 'custom' && _f.period !== 'all') return t('p_' + _f.period);
    return a === b ? DateUtil.format(a) : `${DateUtil.format(a)} → ${DateUtil.format(b)}`;
  }

  function groupBy(list, key, nameKey) {
    const m = new Map();
    list.forEach(e => {
      const k = e[key] || '—';
      const x = m.get(k) || { id: k, name: e[nameKey] || '—', amount: 0, n: 0 };
      x.amount += e.amount; x.n += key === 'product' ? (e.qty || 0) : 1;
      m.set(k, x);
    });
    return [...m.values()].sort((x, y) => y.amount - x.amount);
  }

  // Stacked income bars per bucket + net profit line
  function comboChart(buckets, g) {
    const W = 920, H = 300, pl = 58, pr = 14, pt = 16, pb = 34;
    const iw = W - pl - pr, ih = H - pt - pb;
    const srcs = ['subs','pos','courses'].filter(s => _f.src === 'all' || _f.src === s);
    const maxV = Math.max(1, ...buckets.map(x => Math.max(x.in, x.net)));
    const minV = Math.min(0, ...buckets.map(x => x.net));
    const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, Math.abs(v))))); return Math.ceil(v / p) * p; };
    const top = nice(maxV), bot = minV < 0 ? -nice(-minV) : 0;
    const y = v => pt + (top - v) / (top - bot) * ih;
    const n = buckets.length, step = iw / n, bw = Math.max(2, Math.min(38, step * 0.62));
    let s = `<svg class="fin-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img">`;
    for (let i = 0; i <= 4; i++) {
      const v = bot + (top - bot) * i / 4, yy = y(v);
      s += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" class="fin-grid-line${Math.abs(v) < 1e-9 ? ' zero' : ''}"/>`;
      s += `<text x="${pl - 8}" y="${yy + 4}" text-anchor="end" class="fin-axis">${Math.round(v).toLocaleString('en')}</text>`;
    }
    const every = Math.ceil(n / 12);
    buckets.forEach((x, i) => {
      const cx = pl + step * i + step / 2;
      let acc = 0;
      srcs.forEach(src => {
        const v = x[src]; if (!(v > 0)) return;
        const y1 = y(acc + v), y0 = y(acc);
        s += `<rect x="${cx - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0.5, y0 - y1)}" rx="${Math.min(4, bw / 4)}" fill="${COLORS[src]}" opacity=".9"/>`;
        acc += v;
      });
      s += `<rect class="fin-hit" x="${pl + step * i}" y="${pt}" width="${step}" height="${ih}" data-i="${i}"/>`;
      if (i % every === 0) s += `<text x="${cx}" y="${H - 12}" text-anchor="middle" class="fin-axis">${esc(bucketLabel(x.k, g))}</text>`;
    });
    const pts = buckets.map((x, i) => [pl + step * i + step / 2, y(x.net)]);
    if (pts.length > 1) {
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      s += `<path d="${d} L${pts[pts.length - 1][0].toFixed(1)},${y(0)} L${pts[0][0].toFixed(1)},${y(0)} Z" class="fin-net-area"/>`;
      s += `<path d="${d}" class="fin-net-line"/>`;
    }
    if (n <= 62) pts.forEach((p, i) => { if (buckets[i].in || buckets[i].out) s += `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" class="fin-net-dot"/>`; });
    s += `</svg>`;
    const data = encodeURIComponent(JSON.stringify(buckets.map(x => ({ l: bucketLabel(x.k, g, true), s: x.subs, p: x.pos, c: x.courses, o: x.out, n: x.net }))));
    return `<div class="fin-chart" data-b="${data}">${s}<div class="fin-tip" hidden></div></div>`;
  }

  function mixCard(T) {
    const parts = ['subs','pos','courses'].map(s => ({ s, v: T[s] })).filter(x => x.v > 0);
    const tot = parts.reduce((a, x) => a + x.v, 0);
    const R = 54, C = 2 * Math.PI * R;
    let off = 0;
    const rings = parts.map(x => {
      const len = tot ? x.v / tot * C : 0;
      const r = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${COLORS[x.s]}" stroke-width="18" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;
      off += len; return r;
    }).join('');
    return `<div class="chart-card">
      <div class="chart-card-header"><div><div class="chart-title">${t('mix_title')}</div></div></div>
      <div class="fin-donut-wrap">
        <svg viewBox="0 0 140 140" class="fin-donut"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--bg-hover)" stroke-width="18"/>${rings}
          <text x="70" y="66" text-anchor="middle" class="fin-donut-lbl">${t('income')}</text>
          <text x="70" y="84" text-anchor="middle" class="fin-donut-val">${$(tot)}</text></svg>
        <div class="fin-donut-legend">${['subs','pos','courses'].map(s => `
          <div data-src="${s}" class="fin-click"><i style="background:${COLORS[s]}"></i><span>${t('src_' + s)}</span>
            <b>${$(T[s])}</b><small>${tot ? Math.round(T[s] / tot * 100) : 0}%</small></div>`).join('')}</div>
      </div></div>`;
  }

  function costsCard(list) {
    const m = new Map();
    list.filter(e => e.kind === 'out').forEach(e => m.set(e.cat, (m.get(e.cat) || 0) + e.amount));
    const rows = [...m].sort((a, b) => b[1] - a[1]);
    const max = rows.length ? rows[0][1] : 1;
    return `<div class="chart-card">
      <div class="chart-card-header"><div><div class="chart-title">${t('costs_title')}</div></div></div>
      ${rows.length ? rows.map(([c, v]) => bar(t('c_' + c), v, max, 'var(--danger)')).join('') : `<p class="text-muted text-sm">—</p>`}
    </div>`;
  }

  function bar(label, v, max, color, extra = '', attrs = '') {
    return `<div class="rev-bar-row${attrs ? ' fin-click' : ''}" ${attrs}>
      <span class="rev-bar-label" title="${esc(label)}">${esc(label)}${extra}</span>
      <div class="rev-bar-track"><div class="rev-bar-fill" style="width:${max > 0 ? Math.max(2, Math.round(v / max * 100)) : 0}%;background:${color}"></div></div>
      <span class="rev-bar-value">${$(v)}</span></div>`;
  }

  function rankCard(title, rows, kind, color, unit) {
    const max = rows.length ? rows[0].amount : 1;
    return `<div class="chart-card">
      <div class="chart-card-header"><div><div class="chart-title">${title}</div><div class="chart-subtitle">${t('click_filter')}</div></div></div>
      ${rows.length ? rows.slice(0, 10).map(r => bar(r.name, r.amount, max, color, ` <small class="text-muted">· ${Math.round(r.n * 100) / 100} ${unit}</small>`, `data-${kind}="${esc(r.id)}"`)).join('') : `<p class="text-muted text-sm">—</p>`}
    </div>`;
  }

  function coursesCard(list) {
    const m = new Map();
    list.filter(e => e.src === 'courses').forEach(e => {
      const x = m.get(e.course) || { id: e.course, name: e.courseName, in: 0, out: 0 };
      x[e.kind] += e.amount; m.set(e.course, x);
    });
    const rows = [...m.values()].map(x => ({ ...x, net: x.in - x.out })).sort((a, b) => b.net - a.net);
    const max = Math.max(1, ...rows.map(r => Math.abs(r.net)));
    return `<div class="chart-card">
      <div class="chart-card-header"><div><div class="chart-title">${t('courses_title')}</div><div class="chart-subtitle">${t('click_filter')}</div></div></div>
      ${rows.length ? rows.map(r => bar(r.name, r.net, max, r.net >= 0 ? COLORS.courses : 'var(--danger)', ` <small class="text-muted">· ${$(r.in)} − ${$(r.out)}</small>`, `data-course="${esc(r.id)}"`)).join('') : `<p class="text-muted text-sm">—</p>`}
    </div>`;
  }

  /* ── Partners ─────────────────────────────────────── */
  const partnerShare = () => _fin.partners.reduce((a, p) => a + (Number(p.share) || 0), 0);
  // Net profit of the whole gym between a and b, counted for a partner only from his "since" date
  const netBetween = (a, b) => totals(_ledger.filter(e => inR(e, a, b))).net;

  function partnersHtml() {
    const [a, b] = range();
    const net = netBetween(a, b);
    const ps = _fin.partners;
    const over = partnerShare() > 100;
    const ownerPct = Math.max(0, 100 - partnerShare());
    const shareOf = (p, x, y) => {
      const from = p.since && p.since > x ? p.since : x;
      return from > y ? 0 : netBetween(from, y) * (Number(p.share) || 0) / 100;
    };
    const partnersTotal = ps.reduce((s, p) => s + shareOf(p, a, b), 0);
    const ownerAmt = net - partnersTotal;

    // month by month (inside the chosen period)
    const months = bucketKeys(a, b, 'month').slice(-24);
    const mRows = months.map(k => {
      const ma = (k + '-01') < a ? a : k + '-01';
      const me = ymd(new Date(+k.slice(0, 4), +k.slice(5, 7), 0)), mb = me > b ? b : me;
      const T = totals(_ledger.filter(e => inR(e, ma, mb)));
      const pAmt = ps.map(p => shareOf(p, ma, mb));
      return { k, T, pAmt, owner: T.net - pAmt.reduce((s, v) => s + v, 0) };
    }).filter(r => r.T.in || r.T.out);

    // all-time balances
    const allA = _ledger.length ? _ledger[0].date : ymd(new Date()), allB = ymd(new Date());
    const bal = ps.map(p => {
      const earned = shareOf(p, allA, allB);
      const paid = _fin.payouts.filter(x => x.partnerId === p.id).reduce((s, x) => s + (Number(x.amount) || 0), 0);
      return { p, earned, paid, due: earned - paid };
    });

    const R = 60, C = 2 * Math.PI * R;
    let off = 0;
    const slices = [{ name: t('owner'), pct: ownerPct, color: 'var(--gold-400)' }, ...ps.map((p, i) => ({ name: p.name, pct: Number(p.share) || 0, color: ['#3498DB','#2ECC71','#9B59B6','#E67E22','#1ABC9C','#E84393'][i % 6] }))];
    const rings = slices.filter(s => s.pct > 0).map(s => {
      const len = Math.min(100, s.pct) / 100 * C;
      const r = `<circle r="${R}" cx="80" cy="80" fill="none" stroke="${s.color}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 80 80)"/>`;
      off += len; return r;
    }).join('');

    return `
      <div class="fin-split">
        <div class="chart-card fin-split-card">
          <div class="chart-card-header"><div><div class="chart-title">${t('split_title')} · ${esc(periodTitle(a, b))}</div>
            <div class="chart-subtitle">${t('split_hint')}</div></div></div>
          <div class="fin-split-body">
            <svg viewBox="0 0 160 160" class="fin-donut big"><circle r="${R}" cx="80" cy="80" fill="none" stroke="var(--bg-hover)" stroke-width="22"/>${rings}
              <text x="80" y="76" text-anchor="middle" class="fin-donut-lbl">${t('net')}</text>
              <text x="80" y="96" text-anchor="middle" class="fin-donut-val ${net >= 0 ? '' : 'neg'}">${$(net)}</text></svg>
            <div class="fin-split-list">
              <div class="fin-split-row owner"><i style="background:var(--gold-400)"></i><span>👑 ${t('owner')}</span><small>${ownerPct}%</small><b>${$(ownerAmt)}</b></div>
              ${ps.map((p, i) => `<div class="fin-split-row"><i style="background:${slices[i + 1].color}"></i><span>🤝 ${esc(p.name)}${p.since ? ` <small class="text-muted">(${t('since_note').replace('{d}', DateUtil.format(p.since))})</small>` : ''}</span><small>${Number(p.share) || 0}%</small><b>${$(shareOf(p, a, b))}</b></div>`).join('')}
              ${ps.length ? '' : `<p class="text-muted text-sm" style="margin-top:8px">${t('no_partners')}</p>`}
              ${over ? `<p style="color:var(--danger);font-size:12px;margin-top:8px">⚠ ${t('shares_over')}</p>` : ''}
            </div>
          </div>
        </div>

        <div class="chart-card">
          <div class="chart-card-header"><div><div class="chart-title">${t('partners_title')}</div></div>
            <button class="btn btn-outline btn-sm" data-act="add-partner">${t('add_partner')}</button></div>
          <div id="fin-partners-edit">
            ${ps.map(p => partnerRow(p)).join('')}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn btn-primary btn-sm" data-act="save-partners">💾 ${t('save')}</button></div>
        </div>
      </div>

      <div class="chart-card">
        <div class="chart-card-header"><div><div class="chart-title">${t('balance_title')}</div></div>
          ${ps.length ? `<button class="btn btn-success btn-sm" data-act="payout">${t('pay_partner')}</button>` : ''}</div>
        ${bal.length ? `<div class="fin-bal-grid">${bal.map(x => `
          <div class="fin-bal">
            <div class="fin-bal-name">🤝 ${esc(x.p.name)} <small class="text-muted">${Number(x.p.share) || 0}%</small></div>
            <div class="fin-bal-row"><span>${t('earned')}</span><b>${$(x.earned)}</b></div>
            <div class="fin-bal-row"><span>${t('paid_out')}</span><b>${$(x.paid)}</b></div>
            <div class="fin-bal-due ${x.due >= 0 ? '' : 'ahead'}"><span>${x.due >= 0 ? t('due') : t('overpaid')}</span><b>${$(Math.abs(x.due))}</b></div>
            <div style="display:flex;gap:6px;margin-top:8px">
              <button class="btn btn-success btn-sm" data-act="payout" data-pid="${x.p.id}" data-amt="${Math.max(0, Math.round(x.due * 100) / 100)}">💵</button>
              <button class="btn btn-outline btn-sm" data-act="statement" data-pid="${x.p.id}">${t('statement')}</button>
            </div>
          </div>`).join('')}</div>` : `<p class="text-muted text-sm">${t('no_partners')}</p>`}
      </div>

      ${mRows.length ? `<div class="chart-card">
        <div class="chart-card-header"><div><div class="chart-title">${t('monthly_title')}</div><div class="chart-subtitle">${esc(periodTitle(a, b))}</div></div></div>
        <div class="table-scroll"><table class="commission-table fin-table" style="width:100%">
          <thead><tr><th>${t('month')}</th><th>${t('income')}</th><th>${t('costs')}</th><th>${t('net')}</th><th>👑 ${t('owner')}</th>${ps.map(p => `<th>🤝 ${esc(p.name)}</th>`).join('')}</tr></thead>
          <tbody>${mRows.map(r => `<tr><td>${esc(bucketLabel(r.k, 'month', true))}</td><td>${$(r.T.in)}</td><td style="color:var(--danger)">${$(r.T.out)}</td>
            <td style="color:${r.T.net >= 0 ? 'var(--success)' : 'var(--danger)'};font-weight:700">${$(r.T.net)}</td><td>${$(r.owner)}</td>${r.pAmt.map(v => `<td>${$(v)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div></div>` : ''}

      <div class="chart-card">
        <div class="chart-card-header"><div><div class="chart-title">${t('payouts_title')}</div></div></div>
        ${_fin.payouts.length ? `<div class="table-scroll"><table class="commission-table" style="width:100%">
          <thead><tr><th>${t('date')}</th><th>${t('partner')}</th><th>${t('amount')}</th><th>${t('note')}</th><th></th></tr></thead>
          <tbody>${[..._fin.payouts].sort((x, y) => (y.date || '').localeCompare(x.date || '')).map(x => `<tr>
            <td>${DateUtil.format(x.date)}</td><td>${esc((ps.find(p => p.id === x.partnerId) || {}).name || '—')}</td>
            <td style="color:var(--success);font-weight:700">${$(x.amount)}</td><td>${esc(x.note || '')}</td>
            <td><button class="btn btn-ghost btn-sm" data-act="del-payout" data-id="${x.id}">🗑</button></td></tr>`).join('')}</tbody>
        </table></div>` : `<p class="text-muted text-sm">${t('no_payouts')}</p>`}
      </div>`;
  }

  function partnerRow(p) {
    return `<div class="fin-prow" data-id="${esc(p.id)}">
      <input class="form-input" data-f="name" placeholder="${t('partner_name')}" value="${esc(p.name || '')}">
      <div class="currency-input-wrap fin-pct"><input class="form-input" data-f="share" type="number" min="0" max="100" step="0.5" value="${p.share ?? ''}"><span class="currency-prefix">%</span></div>
      <input class="form-input" data-f="since" type="date" title="${t('partner_since')}" value="${esc(p.since || '')}">
      <button class="btn btn-ghost btn-sm" data-act="rm-partner" title="${t('remove')}">✕</button>
    </div>`;
  }

  /* ── Expenses ─────────────────────────────────────── */
  function expensesHtml() {
    const [a, b] = range();
    const list = _fin.expenses.filter(e => e.date >= a && e.date <= b).sort((x, y) => (y.date || '').localeCompare(x.date || ''));
    const tot = list.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const byCat = new Map(); list.forEach(e => byCat.set(e.cat || 'other', (byCat.get(e.cat || 'other') || 0) + (Number(e.amount) || 0)));
    const max = Math.max(1, ...byCat.values());
    return `
      <div class="fin-split">
        <div class="chart-card">
          <div class="chart-card-header"><div><div class="chart-title">${t('expenses_title')}</div><div class="chart-subtitle">${t('expenses_hint')}</div></div></div>
          <div class="fin-hero-value neg" style="font-size:30px;margin:6px 0 12px">${$(tot)}</div>
          ${[...byCat].sort((x, y) => y[1] - x[1]).map(([c, v]) => bar(t('c_' + c), v, max, 'var(--danger)')).join('')}
        </div>
        <div class="chart-card">
          <div class="chart-card-header"><div><div class="chart-title">${t('expense_title')}</div></div></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">${t('date')}</label><input class="form-input" type="date" id="fin-ex-date" value="${ymd(new Date())}"></div>
            <div class="form-group"><label class="form-label">${t('category')}</label>
              <select class="form-select" id="fin-ex-cat">${EXP_CATS.map(c => `<option value="${c}">${t('c_' + c)}</option>`).join('')}</select></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">${t('amount')} (USD)</label>
              <div class="currency-input-wrap"><span class="currency-prefix">$</span><input class="form-input" type="number" min="0" step="0.01" id="fin-ex-amount"></div></div>
            <div class="form-group"><label class="form-label">${t('note')}</label><input class="form-input" id="fin-ex-note"></div>
          </div>
          <button class="btn btn-primary" data-act="add-expense">${t('add_expense')}</button>
        </div>
      </div>
      <div class="chart-card">
        ${list.length ? `<div class="table-scroll"><table class="commission-table" style="width:100%">
          <thead><tr><th>${t('date')}</th><th>${t('category')}</th><th>${t('amount')}</th><th>${t('note')}</th><th></th></tr></thead>
          <tbody>${list.map(e => `<tr><td>${DateUtil.format(e.date)}</td><td>${t('c_' + (e.cat || 'other'))}</td>
            <td style="color:var(--danger);font-weight:700">${$(e.amount)}</td><td>${esc(e.note || '')}</td>
            <td><button class="btn btn-ghost btn-sm" data-act="del-expense" data-id="${e.id}">🗑</button></td></tr>`).join('')}</tbody>
        </table></div>` : `<p class="text-muted text-sm">${t('no_expenses')}</p>`}
      </div>`;
  }

  /* ── Saving settings/finance (read-modify-write in a transaction) ── */
  async function saveFin(mutate) {
    const ref = _db.collection(COL.SETTINGS).doc('finance');
    try {
      await _db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const cur = snap.exists ? snap.data() : {};
        const next = { partners: cur.partners || [], payouts: cur.payouts || [], expenses: cur.expenses || [] };
        mutate(next);
        tx.set(ref, { ...next, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
        _fin = next;
      });
      buildLedger();
      return true;
    } catch (e) { console.error('Finance save failed', e); Toast.error(t('save_failed')); return false; }
  }

  /* ── Events ───────────────────────────────────────── */
  function bind(body) {
    // chart tooltip
    body.querySelectorAll('.fin-chart').forEach(ch => {
      const data = JSON.parse(decodeURIComponent(ch.dataset.b || '%5B%5D'));
      const tip = ch.querySelector('.fin-tip');
      ch.addEventListener('mousemove', e => {
        const h = e.target.closest('.fin-hit'); if (!h) { tip.hidden = true; return; }
        const x = data[+h.dataset.i];
        tip.innerHTML = `<b>${esc(x.l)}</b>
          ${x.s ? `<div><i style="background:${COLORS.subs}"></i>${t('src_subs')}<span>${$(x.s)}</span></div>` : ''}
          ${x.p ? `<div><i style="background:${COLORS.pos}"></i>${t('src_pos')}<span>${$(x.p)}</span></div>` : ''}
          ${x.c ? `<div><i style="background:${COLORS.courses}"></i>${t('src_courses')}<span>${$(x.c)}</span></div>` : ''}
          ${x.o ? `<div><i style="background:var(--danger)"></i>${t('costs')}<span>−${$(x.o)}</span></div>` : ''}
          <div class="tot">${t('net')}<span style="color:${x.n >= 0 ? 'var(--success)' : 'var(--danger)'}">${$(x.n)}</span></div>`;
        tip.hidden = false;
        const r = ch.getBoundingClientRect();
        let left = e.clientX - r.left + 14; if (left + 190 > r.width) left = e.clientX - r.left - 200;
        tip.style.left = Math.max(0, left) + 'px'; tip.style.top = Math.max(0, e.clientY - r.top - 20) + 'px';
      });
      ch.addEventListener('mouseleave', () => { tip.hidden = true; });
    });

    body.onclick = async e => {
      const el = e.target.closest('[data-act],[data-sport],[data-product],[data-course],[data-src]');
      if (!el) return;
      const act = el.dataset.act;
      if (!act) {
        if (el.dataset.sport !== undefined) Object.assign(_f, { src: 'subs', sport: el.dataset.sport, product: '', course: '' });
        else if (el.dataset.product !== undefined) Object.assign(_f, { src: 'pos', product: el.dataset.product, sport: '', course: '' });
        else if (el.dataset.course !== undefined) Object.assign(_f, { src: 'courses', course: el.dataset.course, sport: '', product: '' });
        else if (el.dataset.src) Object.assign(_f, { src: el.dataset.src, sport: '', product: '', course: '' });
        saveF(); draw(); window.scrollTo({ top: 0, behavior: 'smooth' }); return;
      }
      if (act === 'clear') { Object.assign(_f, { src: 'all', sport: '', product: '', course: '' }); saveF(); draw(); }
      else if (act === 'add-partner') {
        const box = document.getElementById('fin-partners-edit');
        box.insertAdjacentHTML('beforeend', partnerRow({ id: uid(), name: '', share: '', since: ymd(new Date()) }));
        box.lastElementChild.querySelector('input').focus();
      }
      else if (act === 'rm-partner') el.closest('.fin-prow').remove();
      else if (act === 'save-partners') {
        const rows = [...document.querySelectorAll('#fin-partners-edit .fin-prow')].map(r => ({
          id: r.dataset.id,
          name: r.querySelector('[data-f=name]').value.trim(),
          share: Math.max(0, Math.min(100, Number(r.querySelector('[data-f=share]').value) || 0)),
          since: r.querySelector('[data-f=since]').value || '',
        }));
        if (rows.some(r => !r.name)) return Toast.warning(t('name_req'));
        if (rows.reduce((s, r) => s + r.share, 0) > 100) return Toast.warning(t('shares_over'));
        if (await saveFin(f => { f.partners = rows; })) { Toast.success(t('saved')); draw(); }
      }
      else if (act === 'payout') openPayout(el.dataset.pid || '', el.dataset.amt || '');
      else if (act === 'statement') statement(el.dataset.pid);
      else if (act === 'del-payout') confirmDel(() => saveFin(f => { f.payouts = f.payouts.filter(x => x.id !== el.dataset.id); }));
      else if (act === 'del-expense') confirmDel(() => saveFin(f => { f.expenses = f.expenses.filter(x => x.id !== el.dataset.id); }));
      else if (act === 'add-expense') {
        const amount = Number(document.getElementById('fin-ex-amount').value);
        if (!(amount > 0)) return Toast.warning(t('amount_req'));
        const item = { id: uid(), date: document.getElementById('fin-ex-date').value || ymd(new Date()),
          cat: document.getElementById('fin-ex-cat').value, amount: Math.round(amount * 100) / 100,
          note: document.getElementById('fin-ex-note').value.trim() };
        if (await saveFin(f => { f.expenses.push(item); })) { Toast.success(t('saved')); draw(); }
      }
    };
  }

  function confirmDel(fn) {
    Modal.confirm({ title: t('remove'), message: t('delete_q'), type: 'danger', confirmText: t('remove'),
      onConfirm: async () => { if (await fn()) { Toast.success(t('deleted')); draw(); } } });
  }

  function openPayout(pid, amt) {
    document.getElementById('modal-fin-payout')?.remove();
    const el = document.createElement('div');
    el.className = 'modal-overlay'; el.id = 'modal-fin-payout';
    el.innerHTML = `
      <div class="modal modal-sm">
        <div class="modal-header"><span class="modal-title">💵 ${t('payout_title')}</span>
          <button class="modal-close" onclick="Modal.close('modal-fin-payout')">✕</button></div>
        <div class="modal-body">
          <div class="form-group"><label class="form-label">${t('partner')}</label>
            <select class="form-select" id="fin-po-p">${_fin.partners.map(p => `<option value="${esc(p.id)}"${p.id === pid ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">${t('amount')} (USD)</label>
              <div class="currency-input-wrap"><span class="currency-prefix">$</span><input class="form-input" type="number" min="0" step="0.01" id="fin-po-a" value="${esc(amt)}"></div></div>
            <div class="form-group"><label class="form-label">${t('date')}</label><input class="form-input" type="date" id="fin-po-d" value="${ymd(new Date())}"></div>
          </div>
          <div class="form-group"><label class="form-label">${t('note')}</label><input class="form-input" id="fin-po-n"></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="Modal.close('modal-fin-payout')">${t('cancel')}</button>
          <button class="btn btn-success" id="fin-po-save">💾 ${t('save')}</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('#fin-po-save').onclick = async () => {
      const amount = Number(document.getElementById('fin-po-a').value);
      if (!(amount > 0)) return Toast.warning(t('amount_req'));
      const item = { id: uid(), partnerId: document.getElementById('fin-po-p').value, amount: Math.round(amount * 100) / 100,
        date: document.getElementById('fin-po-d').value || ymd(new Date()), note: document.getElementById('fin-po-n').value.trim() };
      if (await saveFin(f => { f.payouts.push(item); })) { Modal.close('modal-fin-payout'); Toast.success(t('saved')); draw(); }
    };
    Modal.open('modal-fin-payout');
  }

  // Printable statement for one partner: month by month share + payouts + balance
  function statement(pid) {
    const p = _fin.partners.find(x => x.id === pid); if (!p) return;
    const allA = _ledger.length ? _ledger[0].date : ymd(new Date()), today = ymd(new Date());
    const start = p.since && p.since > allA ? p.since : allA;
    const rows = bucketKeys(start, today, 'month').map(k => {
      const ma = (k + '-01') < start ? start : k + '-01';
      const me = ymd(new Date(+k.slice(0, 4), +k.slice(5, 7), 0)), mb = me > today ? today : me;
      const net = netBetween(ma, mb);
      return { k, net, share: net * (Number(p.share) || 0) / 100 };
    }).filter(r => r.net);
    const pays = _fin.payouts.filter(x => x.partnerId === pid).sort((x, y) => (x.date || '').localeCompare(y.date || ''));
    const earned = rows.reduce((s, r) => s + r.share, 0), paid = pays.reduce((s, x) => s + (Number(x.amount) || 0), 0);
    const rtl = typeof App !== 'undefined' && App.lang === 'ar';
    const w = window.open('', '_blank'); if (!w) return;
    w.document.write(`<!DOCTYPE html><html dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(t('stmt_title'))} — ${esc(p.name)}</title>
      <style>body{font-family:Cairo,Inter,Arial,sans-serif;padding:28px;color:#222}h1{margin:0 0 4px;font-size:22px}h2{font-size:16px;margin:24px 0 8px}
      .muted{color:#777;font-size:13px}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border-bottom:1px solid #ddd;padding:7px;text-align:start}
      th{background:#f4efe1}.tot td{font-weight:700;border-top:2px solid #C9A84C}.box{display:flex;gap:20px;margin-top:18px}
      .box div{flex:1;border:1px solid #e5dcc0;border-radius:10px;padding:12px}.box b{display:block;font-size:20px;margin-top:4px}</style></head><body>
      <h1>${esc(t('stmt_title'))} — ${esc(p.name)}</h1>
      <div class="muted">${t('share')}: ${Number(p.share) || 0}% · ${t('stmt_period')}: ${DateUtil.format(start)} → ${DateUtil.format(today)}</div>
      <div class="box"><div>${t('earned')}<b>${$(earned)}</b></div><div>${t('paid_out')}<b>${$(paid)}</b></div>
        <div>${earned - paid >= 0 ? t('due') : t('overpaid')}<b>${$(Math.abs(earned - paid))}</b></div></div>
      <h2>${t('monthly_title')}</h2>
      <table><tr><th>${t('month')}</th><th>${t('net')}</th><th>${t('share')}</th></tr>
      ${rows.map(r => `<tr><td>${esc(bucketLabel(r.k, 'month', true))}</td><td>${$(r.net)}</td><td>${$(r.share)}</td></tr>`).join('')}
      <tr class="tot"><td>${t('stmt_total')}</td><td></td><td>${$(earned)}</td></tr></table>
      <h2>${t('payouts_title')}</h2>
      <table><tr><th>${t('date')}</th><th>${t('amount')}</th><th>${t('note')}</th></tr>
      ${pays.map(x => `<tr><td>${DateUtil.format(x.date)}</td><td>${$(x.amount)}</td><td>${esc(x.note || '')}</td></tr>`).join('') || `<tr><td colspan="3">${t('no_payouts')}</td></tr>`}
      <tr class="tot"><td>${t('stmt_total')}</td><td>${$(paid)}</td><td></td></tr></table>
      <script>setTimeout(()=>print(),300)<\/script></body></html>`);
    w.document.close();
  }

  return { render };
})();
