// ═══════════════════════════════════════════════════
//  VENUS GYM — WhatsApp automation
//  WaQueue    → builds messages from editable templates and stores
//               them in the `wa_queue` collection (no duplicates)
//  WaSender   → drives the "Venus WhatsApp Sender" Chrome extension,
//               which types & sends each message in WhatsApp Web
//  WaPage     → the WhatsApp page (queue, progress, history)
//  WaSettings → Settings ▸ WhatsApp (on/off per type + templates)
// ═══════════════════════════════════════════════════

/* ── Local dictionary (keeps app.js light) ─────────── */
const WaI18n = (() => {
  const EN = {
    title: 'WhatsApp Sender', subtitle: 'Automatic reminders sent through your WhatsApp Web',
    type_expiring: 'Expiring soon', type_unpaid: 'Unpaid balance', type_renewal: 'Renewal', type_payment: 'Payment received', type_reminder: 'Expiry reminder',
    desc_expiring: 'Sent once to each subscription that enters the "Expiring Soon" window.',
    desc_unpaid: 'One message per subscriber listing everything they still owe (repeats every N days while unpaid).',
    desc_renewal: 'Sent when a subscription is renewed automatically.',
    desc_payment: 'Sent whenever a payment is recorded — tells the member what was paid and what remains.',
    desc_reminder: 'Queued only when you press 💬 beside Pay — tells the member how many days are left, or that the subscription has expired, plus what they owe (or a renewal invite if fully paid).',
    s_expires_line: 'Line before expiry', s_today_line: 'Line when it expires today', s_expired_line: 'Line after expiry', s_owed_line: 'Line when money is owed', s_paidup_line: 'Line when fully paid',
    ph_balance_line: 'amount owed / paid-up line',
    ph_days_ago: 'days since expiry', ph_status_line: 'expiry status line',
    remind_btn: 'Send a WhatsApp expiry reminder (days left / expired)', s_manual_only: 'Manual',
    st_pending: 'Pending', st_sending: 'Sending', st_sent: 'Sent', st_failed: 'Failed', st_skipped: 'Skipped',
    ext_ok: 'Extension connected', ext_missing: 'Extension not detected', wa_tab_open: 'WhatsApp Web tab open', wa_tab_closed: 'WhatsApp Web tab will open automatically',
    sent_today: 'Sent today', pending_count: 'Waiting',
    start: 'Start sending', stop: 'Stop', scan: 'Scan now', open_wa: 'Open WhatsApp Web', settings: 'Message settings',
    sending_to: 'Sending to', next_in: 'Next message in', sec: 's', idle: 'Idle — press Start to send the waiting messages.',
    paused_login: 'WhatsApp Web is not logged in. Open it, scan the QR code with the gym phone, then press Start.',
    paused_limit: 'Daily limit reached. The remaining messages will be sent tomorrow.',
    paused_failures: '3 messages failed in a row. Check the WhatsApp Web tab, then press Start again.',
    paused_ext: 'The extension stopped responding. Reload the extension or this page, then press Start.',
    done_all: 'All waiting messages were sent ✓',
    scan_done: 'new message(s) added to the queue', scan_none: 'Nothing new to add',
    edit: 'Edit', skip: 'Skip', retry: 'Retry', del: 'Delete', manual: 'Send manually', mark_sent: 'Mark as sent',
    edit_title: 'Edit message', save: 'Save', cancel: 'Cancel', empty: 'Nothing here.',
    err_no_phone: 'No phone number', err_already_paid: 'Skipped — already paid', err_already_renewed: 'Skipped — already renewed', err_invalid_number: 'Not on WhatsApp / invalid number', err_timeout: 'Timed out',
    err_interrupted: 'Interrupted (app closed while sending)', err_no_extension: 'Extension not reachable', err_send_click_failed: 'Could not press Send',
    install_title: 'Install the WhatsApp Sender extension (one time)',
    install_1: 'Unzip <b>Venus_WA_Extension.zip</b> on the reception computer.',
    install_2: 'In Chrome or Edge open <b>chrome://extensions</b> (Edge: <b>edge://extensions</b>).',
    install_3: 'Turn on <b>Developer mode</b>, click <b>Load unpacked</b>, and choose the unzipped folder.',
    install_4: 'Open <b>web.whatsapp.com</b> and link the gym phone by scanning the QR code.',
    install_5: 'Reload this page — the badge above turns green.',
    tip: 'Keep Chrome open and the computer awake while sending. Messages go out slowly on purpose (random pause between each) to look natural.',
    sel_all: 'Select all', selected: 'selected', send_sel: 'Send selected', skip_sel: 'Skip', retry_sel: 'Move to pending', del_sel: 'Delete',
    del_sel_title: 'Move to trash', del_sel_msg: 'Move {n} selected message(s) to the trash? You can restore them from the Trash tab.',
    bulk_done: 'message(s) updated', bulk_deleted: 'message(s) moved to the trash',
    st_trash: 'Trash', trash_hint: 'Deleted messages stay here and are never sent. Restore puts a message back where it was.',
    trash_moved: 'Moved to the trash', restore: 'Restore', restored: 'message(s) restored', purge: 'Delete forever',
    purge_title: 'Delete forever', purge_msg: 'Permanently delete {n} message(s)? This cannot be undone.', purged: 'message(s) permanently deleted',
    deleted_when: 'Deleted', deleted_by: 'by', was: 'Was', sending_sel: 'Sending only the selected messages…',
    f_search: 'Subscriber name or phone…', f_sport_all: 'All sports', f_type_all: 'All types', f_date_all: 'Any date',
    f_today: 'Today', f_yesterday: 'Yesterday', f_last7: 'Last 7 days', f_last30: 'Last 30 days', f_this_month: 'This month', f_last_month: 'Last month', f_custom: 'Custom range…',
    f_from: 'From', f_to: 'To', f_clear: 'Clear filters', f_showing: 'Showing {n} of {t}',
    send_filtered: 'Send filtered', sending_filtered: 'Sending only the filtered messages…', f_none_pending: 'No waiting messages match the filter',
    f_active_hint: 'Filter is on — only the waiting messages that match it will be sent.',
    // settings
    s_title: 'WhatsApp messages', s_sender: 'Sender', s_daily: 'Daily limit (messages)', s_min: 'Min pause (seconds)', s_max: 'Max pause (seconds)',
    s_unpaid_every: 'Repeat unpaid reminder every (days)', s_autoscan: 'Check for new reminders automatically when the app opens',
    s_types: 'Message types', s_active: 'Active', s_inactive: 'Inactive', s_template: 'Message', s_placeholders: 'Click to insert:',
    s_preview: 'Preview', s_remaining_line: 'Line when something is still unpaid', s_paid_line: 'Line when fully paid',
    s_saved: 'WhatsApp settings saved', s_reset: 'Restore default text',
    ph_name: 'member name', ph_sport: 'sport', ph_start: 'start date', ph_end: 'end date', ph_days_left: 'days left', ph_months: 'months',
    ph_amount: 'subscription price', ph_count: 'unpaid fees', ph_total_owed: 'total owed', ph_list: 'list of unpaid fees',
    ph_paid_now: 'amount just paid', ph_paid_total: 'paid so far', ph_total: 'subscription total', ph_remaining: 'remaining',
    ph_remaining_line: 'remaining / fully-paid line', ph_gym: 'gym name',
  };
  const AR = {
    title: 'مرسل واتساب', subtitle: 'تذكيرات تلقائية تُرسل عبر واتساب ويب الخاص بك',
    type_expiring: 'ينتهي قريباً', type_unpaid: 'رصيد غير مدفوع', type_renewal: 'تجديد', type_payment: 'استلام دفعة', type_reminder: 'تذكير بالانتهاء',
    desc_expiring: 'تُرسل مرة واحدة لكل اشتراك يدخل فترة «ينتهي قريباً».',
    desc_unpaid: 'رسالة واحدة لكل مشترك بكل المبالغ المستحقة عليه (تتكرر كل N يوم طالما لم يُدفع).',
    desc_renewal: 'تُرسل عند تجديد الاشتراك تلقائياً.',
    desc_payment: 'تُرسل عند تسجيل أي دفعة — تُعلم المشترك بما دفعه وما تبقى عليه.',
    desc_reminder: 'تُضاف فقط عند الضغط على 💬 بجانب زر الدفع — تُعلم المشترك بعدد الأيام المتبقية أو بانتهاء اشتراكه، مع المبلغ المستحق (أو دعوة للتجديد إذا كان مسدداً).',
    s_expires_line: 'السطر قبل الانتهاء', s_today_line: 'السطر عند الانتهاء اليوم', s_expired_line: 'السطر بعد الانتهاء', s_owed_line: 'السطر عند وجود مبلغ مستحق', s_paidup_line: 'السطر عند التسديد الكامل',
    ph_balance_line: 'سطر المبلغ المستحق / المسدد',
    ph_days_ago: 'أيام منذ الانتهاء', ph_status_line: 'سطر حالة الانتهاء',
    remind_btn: 'إرسال تذكير واتساب بالانتهاء (الأيام المتبقية / منتهٍ)', s_manual_only: 'يدوي',
    st_pending: 'بالانتظار', st_sending: 'جارٍ الإرسال', st_sent: 'تم الإرسال', st_failed: 'فشل', st_skipped: 'تم التخطي',
    ext_ok: 'الإضافة متصلة', ext_missing: 'الإضافة غير موجودة', wa_tab_open: 'تبويب واتساب ويب مفتوح', wa_tab_closed: 'سيُفتح تبويب واتساب ويب تلقائياً',
    sent_today: 'أُرسل اليوم', pending_count: 'بالانتظار',
    start: 'بدء الإرسال', stop: 'إيقاف', scan: 'فحص الآن', open_wa: 'فتح واتساب ويب', settings: 'إعدادات الرسائل',
    sending_to: 'جارٍ الإرسال إلى', next_in: 'الرسالة التالية بعد', sec: 'ث', idle: 'متوقف — اضغط «بدء الإرسال» لإرسال الرسائل المنتظرة.',
    paused_login: 'واتساب ويب غير مسجّل الدخول. افتحه وامسح رمز QR بهاتف النادي ثم اضغط «بدء الإرسال».',
    paused_limit: 'تم بلوغ الحد اليومي. سيتم إرسال الباقي غداً.',
    paused_failures: 'فشلت 3 رسائل متتالية. تحقق من تبويب واتساب ويب ثم اضغط «بدء الإرسال» مجدداً.',
    paused_ext: 'الإضافة توقفت عن الاستجابة. أعد تحميل الإضافة أو هذه الصفحة ثم اضغط «بدء الإرسال».',
    done_all: 'تم إرسال كل الرسائل المنتظرة ✓',
    scan_done: 'رسالة/رسائل جديدة أُضيفت إلى القائمة', scan_none: 'لا يوجد جديد',
    edit: 'تعديل', skip: 'تخطي', retry: 'إعادة المحاولة', del: 'حذف', manual: 'إرسال يدوي', mark_sent: 'تعليم كمُرسل',
    edit_title: 'تعديل الرسالة', save: 'حفظ', cancel: 'إلغاء', empty: 'لا يوجد شيء هنا.',
    err_no_phone: 'لا يوجد رقم هاتف', err_already_paid: 'تم التخطي — مدفوع مسبقاً', err_already_renewed: 'تم التخطي — مجدَّد مسبقاً', err_invalid_number: 'الرقم غير موجود على واتساب / غير صالح', err_timeout: 'انتهت المهلة',
    err_interrupted: 'توقف (أُغلق التطبيق أثناء الإرسال)', err_no_extension: 'تعذّر الوصول إلى الإضافة', err_send_click_failed: 'تعذّر الضغط على إرسال',
    install_title: 'تثبيت إضافة مرسل واتساب (مرة واحدة)',
    install_1: 'فك ضغط <b>Venus_WA_Extension.zip</b> على كمبيوتر الاستقبال.',
    install_2: 'في Chrome أو Edge افتح <b>chrome://extensions</b> (في Edge: <b>edge://extensions</b>).',
    install_3: 'فعّل <b>وضع المطوّر</b> ثم اضغط <b>Load unpacked / تحميل غير مضغوط</b> واختر المجلد.',
    install_4: 'افتح <b>web.whatsapp.com</b> واربط هاتف النادي بمسح رمز QR.',
    install_5: 'أعد تحميل هذه الصفحة — ستتحول الشارة أعلاه إلى الأخضر.',
    tip: 'أبقِ المتصفح مفتوحاً والكمبيوتر يعمل أثناء الإرسال. الرسائل تُرسل ببطء عمداً (توقف عشوائي بين كل رسالة) لتبدو طبيعية.',
    sel_all: 'تحديد الكل', selected: 'محدد', send_sel: 'إرسال المحدد', skip_sel: 'تخطي', retry_sel: 'إرجاع للانتظار', del_sel: 'حذف',
    del_sel_title: 'نقل إلى سلة المحذوفات', del_sel_msg: 'نقل {n} رسالة/رسائل محددة إلى سلة المحذوفات؟ يمكنك استعادتها من تبويب «المحذوفات».',
    bulk_done: 'رسالة/رسائل تم تحديثها', bulk_deleted: 'رسالة/رسائل نُقلت إلى سلة المحذوفات',
    st_trash: 'المحذوفات', trash_hint: 'الرسائل المحذوفة تبقى هنا ولا تُرسل أبداً. «استعادة» تُعيد الرسالة إلى مكانها السابق.',
    trash_moved: 'نُقلت إلى سلة المحذوفات', restore: 'استعادة', restored: 'رسالة/رسائل تمت استعادتها', purge: 'حذف نهائي',
    purge_title: 'حذف نهائي', purge_msg: 'حذف {n} رسالة/رسائل نهائياً؟ لا يمكن التراجع عن ذلك.', purged: 'رسالة/رسائل حُذفت نهائياً',
    deleted_when: 'حُذفت', deleted_by: 'بواسطة', was: 'كانت', sending_sel: 'جارٍ إرسال الرسائل المحددة فقط…',
    f_search: 'اسم المشترك أو رقمه…', f_sport_all: 'كل الرياضات', f_type_all: 'كل الأنواع', f_date_all: 'أي تاريخ',
    f_today: 'اليوم', f_yesterday: 'أمس', f_last7: 'آخر 7 أيام', f_last30: 'آخر 30 يوماً', f_this_month: 'هذا الشهر', f_last_month: 'الشهر الماضي', f_custom: 'فترة مخصصة…',
    f_from: 'من', f_to: 'إلى', f_clear: 'مسح الفلاتر', f_showing: 'عرض {n} من {t}',
    send_filtered: 'إرسال المفلتر', sending_filtered: 'جارٍ إرسال الرسائل المفلترة فقط…', f_none_pending: 'لا توجد رسائل منتظرة مطابقة للفلتر',
    f_active_hint: 'الفلتر مفعّل — سيتم إرسال الرسائل المنتظرة المطابقة له فقط.',
    s_title: 'رسائل واتساب', s_sender: 'المُرسِل', s_daily: 'الحد اليومي (رسائل)', s_min: 'أقل توقف (ثوانٍ)', s_max: 'أكثر توقف (ثوانٍ)',
    s_unpaid_every: 'تكرار تذكير الرصيد كل (أيام)', s_autoscan: 'البحث عن تذكيرات جديدة تلقائياً عند فتح التطبيق',
    s_types: 'أنواع الرسائل', s_active: 'مفعّل', s_inactive: 'غير مفعّل', s_template: 'نص الرسالة', s_placeholders: 'اضغط للإدراج:',
    s_preview: 'معاينة', s_remaining_line: 'السطر عند وجود مبلغ متبقٍ', s_paid_line: 'السطر عند التسديد الكامل',
    s_saved: 'تم حفظ إعدادات واتساب', s_reset: 'استعادة النص الافتراضي',
    ph_name: 'اسم المشترك', ph_sport: 'الرياضة', ph_start: 'تاريخ البدء', ph_end: 'تاريخ الانتهاء', ph_days_left: 'الأيام المتبقية', ph_months: 'الأشهر',
    ph_amount: 'سعر الاشتراك', ph_count: 'عدد الرسوم', ph_total_owed: 'إجمالي المستحق', ph_list: 'قائمة الرسوم',
    ph_paid_now: 'المبلغ المدفوع الآن', ph_paid_total: 'المدفوع حتى الآن', ph_total: 'إجمالي الاشتراك', ph_remaining: 'المتبقي',
    ph_remaining_line: 'سطر المتبقي / التسديد', ph_gym: 'اسم النادي',
  };
  return { t: k => ((typeof App !== 'undefined' && App.lang === 'ar') ? AR : EN)[k] || EN[k] || k };
})();

/* ═══════════════════════════════════════════════════ */
const WaQueue = (() => {
  const COL_Q = COL.WA_QUEUE, COL_T = COL.WA_TRASH;
  const TYPES = ['expiring', 'unpaid', 'renewal', 'payment', 'reminder'];
  const PLACEHOLDERS = {
    expiring: ['name', 'sport', 'start', 'end', 'days_left', 'months', 'amount', 'gym'],
    unpaid:   ['name', 'count', 'total_owed', 'list', 'gym'],
    renewal:  ['name', 'sport', 'months', 'start', 'end', 'amount', 'gym'],
    payment:  ['name', 'sport', 'months', 'start', 'end', 'paid_now', 'paid_total', 'total', 'remaining', 'remaining_line', 'gym'],
    reminder: ['name', 'sport', 'start', 'end', 'days_left', 'days_ago', 'status_line', 'balance_line', 'total', 'paid_total', 'remaining', 'gym'],
  };
  const DEFAULTS = {
    sender: { dailyLimit: 40, minDelay: 30, maxDelay: 90, unpaidEveryDays: 7, autoScan: true },
    types: {
      expiring: { active: true,  template: 'مرحباً {name} 👋\nنودّ تذكيرك بأن اشتراكك في {sport} ينتهي بتاريخ {end} (بعد {days_left} يوم).\nللتجديد يسعدنا استقبالك في {gym} 💪' },
      unpaid:   { active: false, template: 'مرحباً {name}،\nتذكير ودّي من {gym}: لديك {count} رسوم اشتراك غير مدفوعة بمجموع {total_owed}:\n{list}\nشكراً لتعاونك 🙏' },
      renewal:  { active: true,  template: 'مرحباً {name} 🎉\nتم تجديد اشتراكك في {sport} لمدة {months} شهر، من {start} إلى {end}.\nقيمة الاشتراك: {amount}. نتمنى لك تمريناً موفقاً 💪' },
      payment:  { active: true,  template: 'مرحباً {name} ✅\nتم استلام دفعة بقيمة {paid_now} عن اشتراك {sport} ({months} شهر: {start} ← {end}).\n{remaining_line}\nشكراً لك — {gym}',
                  remainingLine: 'المبلغ المتبقي للدفع لاحقاً: {remaining}', paidInFullLine: 'تم تسديد الاشتراك بالكامل ✓' },
      reminder: { active: true,  template: 'مرحباً {name} 👋\nتذكير من {gym} بخصوص اشتراكك في {sport}:\n{status_line}\n{balance_line}',
                  expiresLine: 'سينتهي اشتراكك بعد {days_left} يوم بتاريخ {end}.', todayLine: 'ينتهي اشتراكك اليوم {end}.', expiredLine: 'انتهى اشتراكك بتاريخ {end} (منذ {days_ago} يوم).',
                  owedLine: 'المبلغ المستحق: {remaining}.\nنرجو التسديد في أقرب وقت، شكراً لك 🙏', paidLine: 'للتجديد يسعدنا استقبالك في {gym} 💪' },
    },
  };

  let _cache = null, _cacheAt = 0;
  const _phones = new Map();

  function merge(saved = {}, gymName = '') {
    const out = JSON.parse(JSON.stringify(DEFAULTS));
    Object.assign(out.sender, saved.sender || {});
    TYPES.forEach(k => Object.assign(out.types[k], (saved.types || {})[k] || {}));
    out.gymName = gymName || 'Venus Gym';
    return out;
  }

  async function getSettings(db, force = false) {
    if (!force && _cache && Date.now() - _cacheAt < 60000) return _cache;
    let data = {};
    try { const d = await db.collection(COL.SETTINGS).doc('global').get(); if (d.exists) data = d.data(); } catch (_) {}
    _cache = merge(data.waSettings, data.gymName); _cacheAt = Date.now();
    return _cache;
  }
  function invalidate() { _cache = null; }

  function render(template, vars) {
    return String(template || '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m));
  }

  // Lebanese-friendly normalisation: 03123456 / 70123456 / +961 70 123 456 → 96170123456
  function normalizePhone(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0')) d = '961' + d.slice(1);
    else if (d.length <= 8) d = '961' + d;
    return d.length >= 10 ? d : '';
  }

  async function phoneOf(db, subscriberId) {
    if (!subscriberId) return '';
    if (_phones.has(subscriberId)) return _phones.get(subscriberId);
    let p = '';
    try { const d = await db.collection(COL.SUBSCRIBERS).doc(subscriberId).get(); if (d.exists) p = d.data().phone || ''; } catch (_) {}
    _phones.set(subscriberId, p);
    return p;
  }

  const safeId = k => String(k).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 140);
  const fmt$ = n => Currency.formatUSD(Number(n) || 0);
  const fmtD = d => DateUtil.format(d, (typeof App !== 'undefined' && App.lang) || 'en');

  // Adds one message unless that type is switched off or the same key already exists.
  async function enqueue(db, { type, key, subscriberId, name, phone, vars, sports }) {
    const s = await getSettings(db);
    const cfg = s.types[type];
    if (!cfg || !cfg.active) return null;
    const rawPhone = phone || await phoneOf(db, subscriberId);
    const num = normalizePhone(rawPhone);
    const fullVars = { gym: s.gymName, name: name || '', ...vars };
    if (type === 'payment') {
      fullVars.remaining_line = render((Number(vars.remainingRaw) > 0 ? cfg.remainingLine : cfg.paidInFullLine), fullVars);
    }
    const text = render(cfg.template, fullVars);
    const ref = db.collection(COL_Q).doc(safeId(key));
    const trashRef = db.collection(COL_T).doc(ref.id);
    return db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      if (snap.exists) return null;
      if ((await tx.get(trashRef)).exists) return null; // deleted on purpose → a new scan must not bring it back
      tx.set(ref, {
        type, key, subscriberId: subscriberId || null, name: name || '', phone: num, text,
        sports: Array.isArray(sports) ? sports : (vars && vars.sport ? [vars.sport] : []),
        status: num ? 'pending' : 'skipped', error: num ? null : 'no_phone',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(), createdDate: DateUtil.today(),
      });
      return ref.id;
    });
  }

  /* ── Event hooks (called by the Subscriptions module) ── */
  function onPayment(db, sub, paidNow) {
    if (!(Number(paidNow) > 0) || !sub) return Promise.resolve(null);
    const remaining = Math.max(0, (Number(sub.totalAmount) || 0) - (Number(sub.amountPaid) || 0));
    return enqueue(db, {
      type: 'payment', key: `payment_${sub.id || 'new'}_${Date.now()}`,
      subscriberId: sub.subscriberId, name: sub.subscriberName,
      vars: {
        sport: sub.sportName || '', months: sub.months || 1, start: fmtD(sub.startDate), end: fmtD(sub.endDate),
        paid_now: fmt$(paidNow), paid_total: fmt$(sub.amountPaid), total: fmt$(sub.totalAmount),
        remaining: fmt$(remaining), remainingRaw: remaining,
      },
    }).catch(e => { console.warn('WA payment enqueue failed', e); return null; });
  }

  function onRenewal(db, sub) {
    if (!sub) return Promise.resolve(null);
    return enqueue(db, {
      type: 'renewal', key: `renewal_${sub.id}`, subscriberId: sub.subscriberId, name: sub.subscriberName,
      vars: { sport: sub.sportName || '', months: sub.months || 1, start: fmtD(sub.startDate), end: fmtD(sub.endDate), amount: fmt$(sub.totalAmount) },
    }).catch(e => { console.warn('WA renewal enqueue failed', e); return null; });
  }

  /* ── Manual "Remind" (Outstanding Balances panel) ──────
     Queues one unpaid-balance message for this subscriber using the
     "Unpaid balance" template — even if that automatic type is switched
     off. A reminder still waiting in the queue is refreshed (amounts may
     have changed) instead of adding a duplicate.
     Returns 'added' | 'updated' | 'no_phone'. */
  async function queueUnpaid(db, { subscriberId, name, phone, items }) {
    const s = await getSettings(db);
    const num = normalizePhone(phone || await phoneOf(db, subscriberId));
    if (!num) return 'no_phone';
    const rows = (items || []).map(x => ({ ...x, _r: Math.max(0, (Number(x.totalAmount) || 0) - (Number(x.amountPaid) || 0)) }))
      .filter(x => x._r > 0).sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
    const total = rows.reduce((t, x) => t + x._r, 0);
    const list = rows.map(x => `• ${x.sportName || ''} — ${fmtD(x.startDate)}: ${fmt$(x._r)}`).join('\n');
    const text = render(s.types.unpaid.template, { gym: s.gymName, name: name || '', count: rows.length, total_owed: fmt$(total), list });

    const pend = await db.collection(COL_Q).where('subscriberId', '==', subscriberId || null).where('status', '==', 'pending').get();
    const old = pend.docs.find(d => d.data().type === 'unpaid');
    if (old) { await old.ref.update({ text, phone: num, name: name || '' }); return 'updated'; }

    const key = `unpaid_manual_${subscriberId}_${Date.now()}`;
    await db.collection(COL_Q).doc(safeId(key)).set({
      type: 'unpaid', key, subscriberId: subscriberId || null, name: name || '', phone: num, text, manual: true,
      sports: [...new Set(rows.map(x => x.sportName).filter(Boolean))],
      status: 'pending', error: null,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(), createdDate: DateUtil.today(),
    });
    return 'added';
  }

  /* ── Manual expiry reminder (💬 beside Pay in Subscriptions) ──
     `sub` decides the status line (days left / expires today / expired),
     `items` are the unpaid subscriptions whose balances are summed.
     Always available (manual), whatever the type's switch says. A reminder
     for this subscriber still waiting in the queue is refreshed instead of
     adding a duplicate. Returns 'added' | 'updated' | 'no_phone'. */
  async function queueReminder(db, { sub, items, phone }) {
    if (!sub) return null;
    const s = await getSettings(db);
    const cfg = s.types.reminder;
    const num = normalizePhone(phone || await phoneOf(db, sub.subscriberId));
    if (!num) return 'no_phone';
    const list = (items && items.length ? items : [sub]);
    const total = list.reduce((t, x) => t + (Number(x.totalAmount) || 0), 0);
    const paid  = list.reduce((t, x) => t + (Number(x.amountPaid) || 0), 0);
    const left = sub.endDate ? DateUtil.diffDays(sub.endDate) : 0;
    const vars = {
      gym: s.gymName, name: sub.subscriberName || '', sport: sub.sportName || '',
      start: fmtD(sub.startDate), end: fmtD(sub.endDate),
      days_left: Math.max(0, left), days_ago: Math.max(0, -left),
      total: fmt$(total), paid_total: fmt$(paid), remaining: fmt$(Math.max(0, total - paid)),
    };
    vars.status_line = render(left > 0 ? cfg.expiresLine : left === 0 ? cfg.todayLine : cfg.expiredLine, vars);
    vars.balance_line = render(total - paid > 0 ? cfg.owedLine : cfg.paidLine, vars);
    const text = render(cfg.template, vars);

    const pend = await db.collection(COL_Q).where('subscriberId', '==', sub.subscriberId || null).where('status', '==', 'pending').get();
    const old = pend.docs.find(d => d.data().type === 'reminder');
    if (old) { await old.ref.update({ text, phone: num, name: vars.name }); return 'updated'; }

    const key = `reminder_${sub.subscriberId || sub.id}_${Date.now()}`;
    await db.collection(COL_Q).doc(safeId(key)).set({
      type: 'reminder', key, subscriberId: sub.subscriberId || null, subId: sub.id || null, name: vars.name, phone: num, text, manual: true,
      sports: [...new Set(list.map(x => x.sportName).filter(Boolean))],
      status: 'pending', error: null,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(), createdDate: DateUtil.today(),
    });
    return 'added';
  }

  /* ── Daily scan: expiring + unpaid ─────────────────── */
  let _scanning = null;
  function autoScan(db) {
    let last = ''; try { last = localStorage.getItem('venus_wa_scan') || ''; } catch (_) {}
    if (last === DateUtil.today()) return Promise.resolve(0);
    return getSettings(db).then(s => (s.sender.autoScan ? scan(db) : 0)).catch(() => 0);
  }

  function scan(db) {
    if (_scanning) return _scanning;
    _scanning = (async () => {
      const s = await getSettings(db, true);
      if (!s.types.expiring.active && !s.types.unpaid.active) return 0;
      const [subSnap, peopleSnap] = await Promise.all([
        db.collection(COL.SUBSCRIPTIONS).get(),
        db.collection(COL.SUBSCRIBERS).get(),
      ]);
      peopleSnap.docs.forEach(d => _phones.set(d.id, d.data().phone || ''));
      const subs = subSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const today = DateUtil.today();
      let added = 0;

      if (s.types.expiring.active) {
        for (const x of subs) {
          if (x.frozen || x.renewedToId || !x.endDate || x.endDate < today) continue;
          if (!DateUtil.isExpiringSoon(x.endDate)) continue;
          // already renewed by hand (newer subscription for the same sport)?
          if (subs.some(o => o.id !== x.id && o.subscriberId === x.subscriberId && o.sportId === x.sportId && (o.endDate || '') > x.endDate)) continue;
          const id = await enqueue(db, {
            type: 'expiring', key: `expiring_${x.id}_${x.endDate}`, subscriberId: x.subscriberId, name: x.subscriberName,
            vars: { sport: x.sportName || '', start: fmtD(x.startDate), end: fmtD(x.endDate), days_left: Math.max(0, DateUtil.diffDays(x.endDate)), months: x.months || 1, amount: fmt$(x.totalAmount) },
          }).catch(() => null);
          if (id) added++;
        }
      }

      if (s.types.unpaid.active) {
        const every = Math.max(1, Number(s.sender.unpaidEveryDays) || 7);
        const bucket = Math.floor(Date.now() / 86400000 / every);
        const owed = new Map();
        subs.forEach(x => {
          const r = (Number(x.totalAmount) || 0) - (Number(x.amountPaid) || 0);
          if (!(r > 0) || !x.subscriberId) return;
          if (!owed.has(x.subscriberId)) owed.set(x.subscriberId, { name: x.subscriberName, items: [] });
          owed.get(x.subscriberId).items.push({ ...x, _r: r });
        });
        for (const [sid, o] of owed) {
          o.items.sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
          const total = o.items.reduce((t, x) => t + x._r, 0);
          const list = o.items.map(x => `• ${x.sportName || ''} — ${fmtD(x.startDate)}: ${fmt$(x._r)}`).join('\n');
          const id = await enqueue(db, {
            type: 'unpaid', key: `unpaid_${sid}_${bucket}`, subscriberId: sid, name: o.name,
            vars: { count: o.items.length, total_owed: fmt$(total), list },
            sports: [...new Set(o.items.map(x => x.sportName).filter(Boolean))],
          }).catch(() => null);
          if (id) added++;
        }
      }
      try { localStorage.setItem('venus_wa_scan', today); } catch (_) {}
      return added;
    })().finally(() => { _scanning = null; });
    return _scanning;
  }

  /* ── Last check right before sending ──────────────────
     A message may have waited in the queue for days. If the member paid
     or renewed in the meantime it must not go out:
       • expiring  → skipped once that subscription is renewed (or frozen / deleted)
       • unpaid    → skipped when nothing is owed any more; if only part was
                     paid, the text is rebuilt with today's amounts
       • reminder  → skipped when its subscription was renewed and nothing is owed
     payment / renewal confirmations always go out.
     Returns { send: true, text? } or { send: false, reason }. On a read error
     the message is sent as queued (weak connection must not block the queue). */
  async function recheck(db, item) {
    if (!['expiring', 'unpaid', 'reminder'].includes(item.type) || !item.subscriberId) return { send: true };
    try {
      const snap = await db.collection(COL.SUBSCRIPTIONS).where('subscriberId', '==', item.subscriberId).get();
      const subs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const renewed = SubLife.supersededIds(subs);
      const owed = subs.filter(x => SubLife.balance(x) > 0)
        .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));

      if (item.type === 'expiring') {
        const m = /^expiring_(.+)_(\d{4}-\d{2}-\d{2})$/.exec(item.key || '');
        const sub = m && subs.find(x => x.id === m[1]);
        if (!sub || sub.frozen || renewed.has(sub.id) || (sub.endDate || '') !== m[2]) return { send: false, reason: 'already_renewed' };
        return { send: true };
      }
      if (item.type === 'reminder') {
        const sub = item.subId && subs.find(x => x.id === item.subId);
        if (sub && renewed.has(sub.id) && !owed.length) return { send: false, reason: 'already_renewed' };
        return { send: true };
      }
      // unpaid
      if (!owed.length) return { send: false, reason: 'already_paid' };
      const s = await getSettings(db);
      const total = owed.reduce((t, x) => t + SubLife.balance(x), 0);
      const list = owed.map(x => `• ${x.sportName || ''} — ${fmtD(x.startDate)}: ${fmt$(SubLife.balance(x))}`).join('\n');
      const text = render(s.types.unpaid.template, { gym: s.gymName, name: item.name || '', count: owed.length, total_owed: fmt$(total), list });
      return { send: true, text };
    } catch (e) {
      console.warn('WA pre-send check failed — sending as queued', e);
      return { send: true };
    }
  }

  /* ── Queue helpers for the sender/page ─────────────── */
  async function nextPending(db) {
    const snap = await db.collection(COL_Q).where('status', '==', 'pending').limit(100).get();
    const ts = d => d.createdAt?.toMillis?.() || 0;
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => ts(a) - ts(b));
    return list[0] || null;
  }
  async function countSentToday(db) {
    const snap = await db.collection(COL_Q).where('sentDate', '==', DateUtil.today()).get();
    return snap.size;
  }
  function mark(db, id, data) { return db.collection(COL_Q).doc(id).update(data); }
  async function recoverInterrupted(db) {
    const snap = await db.collection(COL_Q).where('status', '==', 'sending').get();
    await Promise.all(snap.docs.map(d => d.ref.update({ status: 'failed', error: 'interrupted' })));
  }

  /* ── Trash: deleted messages move to `wa_trash` (same id) and can be put back ── */
  async function _batched(db, items, apply) {
    for (let i = 0; i < items.length; i += 200) {
      const b = db.batch();
      items.slice(i, i + 200).forEach(x => apply(b, x));
      await b.commit();
    }
  }
  // items: queue messages as loaded ({ id, ...data })
  function toTrash(db, items, by) {
    return _batched(db, items, (b, { id, ...data }) => {
      b.set(db.collection(COL_T).doc(id), { ...data, deletedAt: firebase.firestore.FieldValue.serverTimestamp(), deletedDate: DateUtil.today(), deletedBy: by || '' });
      b.delete(db.collection(COL_Q).doc(id));
    });
  }
  // items: trash documents as stored ({ id, ...data })
  function restore(db, items) {
    return _batched(db, items, (b, { id, deletedAt, deletedDate, deletedBy, ...data }) => {
      // deleted in the middle of sending → we can't know if it went out, so never re-send it automatically
      if (data.status === 'sending') { data.status = 'failed'; data.error = 'interrupted'; }
      b.set(db.collection(COL_Q).doc(id), data);
      b.delete(db.collection(COL_T).doc(id));
    });
  }
  function purge(db, items) { return _batched(db, items, (b, x) => b.delete(db.collection(COL_T).doc(x.id))); }

  return { COL_Q, COL_T, toTrash, restore, purge, TYPES, PLACEHOLDERS, DEFAULTS, getSettings, invalidate, render, normalizePhone,
           enqueue, onPayment, onRenewal, queueUnpaid, queueReminder, scan, autoScan, recheck, nextPending, countSentToday, mark, recoverInterrupted };
})();

/* ═══════════════════════════════════════════════════ */
const WaSender = (() => {
  const L = WaI18n.t;
  let _running = false, _stop = false, _current = null, _nextAt = 0, _paused = '', _sentRun = 0, _failedRun = 0;
  const _subs = new Set();
  const emit = () => _subs.forEach(f => { try { f(); } catch (_) {} });

  /* bridge to the extension (content script relays window messages) */
  let _req = 0; const _wait = new Map();
  window.addEventListener('message', e => {
    if (e.source !== window || !e.data || e.data.source !== 'venus-ext') return;
    const d = e.data;
    if (d.replyTo && _wait.has('r' + d.replyTo)) { _wait.get('r' + d.replyTo)(d.resp); _wait.delete('r' + d.replyTo); }
    if (d.event && d.event.type === 'wa:result' && _wait.has('j' + d.event.jobId)) { _wait.get('j' + d.event.jobId)(d.event); _wait.delete('j' + d.event.jobId); }
  });
  const extVersion = () => document.documentElement.dataset.venusWa || '';
  function call(payload, timeout = 10000) {
    return new Promise(res => {
      const id = ++_req; _wait.set('r' + id, res);
      window.postMessage({ source: 'venus-app', id, payload }, '*');
      setTimeout(() => { if (_wait.has('r' + id)) { _wait.delete('r' + id); res({ ok: false, error: 'no_extension' }); } }, timeout);
    });
  }
  function waitResult(jobId, timeout) {
    return new Promise(res => {
      _wait.set('j' + jobId, res);
      setTimeout(() => { if (_wait.has('j' + jobId)) { _wait.delete('j' + jobId); res({ status: 'failed', error: 'timeout' }); } }, timeout);
    });
  }
  const ping = () => call({ type: 'wa:ping' }, 3000);
  const focusWa = () => call({ type: 'wa:focus' }, 3000);

  async function sendOne(item) {
    const jobId = `${item.id}_${Date.now()}`;
    const r = await call({ type: 'wa:send', jobId, phone: item.phone, text: item.text });
    if (!r || !r.ok) return { status: 'failed', error: (r && r.error) || 'no_extension' };
    return waitResult(jobId, 150000);
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function pause(ms) {
    _nextAt = Date.now() + ms; emit();
    while (Date.now() < _nextAt && !_stop) await sleep(500);
    _nextAt = 0; emit();
  }

  // ids (optional): send only these queue items, in the given order
  async function start(db, ids) {
    if (_running) return;
    const only = Array.isArray(ids) ? ids.slice() : null;
    const nextFromIds = async () => {
      while (only.length) {
        const d = await db.collection(WaQueue.COL_Q).doc(only.shift()).get();
        if (d.exists && d.data().status === 'pending') return { id: d.id, ...d.data() };
      }
      return null;
    };
    if (!extVersion()) { Toast.error(L('ext_missing')); return; }
    _running = true; _stop = false; _paused = ''; _sentRun = 0; _failedRun = 0; emit();
    let fails = 0;
    try {
      await WaQueue.recoverInterrupted(db).catch(() => {});
      const s = await WaQueue.getSettings(db, true);
      let budget = s.sender.dailyLimit - await WaQueue.countSentToday(db);
      const minD = Math.max(5, Number(s.sender.minDelay) || 30), maxD = Math.max(minD, Number(s.sender.maxDelay) || 90);
      while (!_stop) {
        if (budget <= 0) { _paused = 'limit'; break; }
        const item = only ? await nextFromIds() : await WaQueue.nextPending(db);
        if (!item) { if (_sentRun || _failedRun) Toast.success(L('done_all')); break; }
        const chk = await WaQueue.recheck(db, item);
        if (!chk.send) { // paid / renewed while waiting → never send, no delay needed
          await WaQueue.mark(db, item.id, { status: 'skipped', error: chk.reason });
          continue;
        }
        if (chk.text && chk.text !== item.text) { item.text = chk.text; await WaQueue.mark(db, item.id, { text: chk.text }); }
        _current = item; emit();
        await WaQueue.mark(db, item.id, { status: 'sending' });
        const r = await sendOne(item);
        if (r.status === 'sent') {
          await WaQueue.mark(db, item.id, { status: 'sent', error: null, sentAt: firebase.firestore.FieldValue.serverTimestamp(), sentDate: DateUtil.today() });
          budget--; _sentRun++; fails = 0;
        } else if (r.status === 'not_logged_in') {
          await WaQueue.mark(db, item.id, { status: 'pending' });
          _paused = 'login'; break;
        } else if (r.status === 'invalid') {
          await WaQueue.mark(db, item.id, { status: 'failed', error: 'invalid_number' }); _failedRun++;
        } else {
          await WaQueue.mark(db, item.id, { status: 'failed', error: r.error || 'timeout' }); _failedRun++; fails++;
          if (r.error === 'no_extension') { _paused = 'ext'; break; }
          if (fails >= 3) { _paused = 'failures'; break; }
        }
        _current = null; emit();
        if (_stop) break;
        await pause((minD + Math.random() * (maxD - minD)) * 1000);
      }
    } catch (e) {
      console.error('WhatsApp sender stopped', e);
      Toast.error(App.t('error_generic'));
    } finally {
      _running = false; _current = null; _nextAt = 0; emit();
    }
  }
  function stop() { _stop = true; _nextAt = 0; emit(); }

  return {
    start, stop, ping, focusWa, extVersion,
    subscribe(f) { _subs.add(f); return () => _subs.delete(f); },
    get state() { return { running: _running, current: _current, nextAt: _nextAt, paused: _paused, sent: _sentRun, failed: _failedRun }; },
  };
})();

/* ═══════════════════════════════════════════════════ */
const WaPage = (() => {
  const L = WaI18n.t;
  let _sel = new Set();
  let _db, _items = [], _live = [], _trash = [], _tab = 'pending', _unsubSnap = null, _unsubTrash = null, _unsubSender = null, _tick = null, _waTab = false, _sentToday = 0, _limit = 40;
  const TYPE_ICON = { expiring: '⏳', unpaid: '💸', renewal: '🔁', payment: '✅', reminder: '⏰' };

  /* ── Filters (subscriber / sport / type / date) ───────
     Kept while the app is open. When any filter is on, Start sends
     only the waiting messages that match it. */
  const _f = { q: '', sport: '', type: '', date: '', from: '', to: '' };
  let _subMap = new Map(), _subBySub = new Map(), _subMapAt = 0;

  // Sport names for older queue items that were saved without `sports`
  async function loadSubMap(force = false) {
    if (!force && _subMapAt && Date.now() - _subMapAt < 5 * 60000) return;
    try {
      const snap = await _db.collection(COL.SUBSCRIPTIONS).get();
      _subMap = new Map(); _subBySub = new Map();
      snap.docs.forEach(d => {
        const x = d.data(); _subMap.set(d.id, x.sportName || '');
        if (x.subscriberId && x.sportName) {
          if (!_subBySub.has(x.subscriberId)) _subBySub.set(x.subscriberId, new Set());
          _subBySub.get(x.subscriberId).add(x.sportName);
        }
      });
      _subMapAt = Date.now();
    } catch (_) {}
  }
  function sportsOf(x) {
    if (Array.isArray(x.sports) && x.sports.length) return x.sports;
    const m = /^(expiring|renewal|payment)_([^_]+)/.exec(x.key || '');
    if (m && _subMap.get(m[2])) return [_subMap.get(m[2])];
    return x.subscriberId && _subBySub.has(x.subscriberId) ? [..._subBySub.get(x.subscriberId)] : [];
  }

  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function dateRange() {
    const now = new Date(), today = ymd(now), back = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
    switch (_f.date) {
      case 'today': return [today, today];
      case 'yesterday': return [back(1), back(1)];
      case 'last7': return [back(6), today];
      case 'last30': return [back(29), today];
      case 'this_month': return [ymd(new Date(now.getFullYear(), now.getMonth(), 1)), today];
      case 'last_month': return [ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)), ymd(new Date(now.getFullYear(), now.getMonth(), 0))];
      case 'custom': { let a = _f.from || '0000-01-01', b = _f.to || '9999-12-31'; if (a > b) [a, b] = [b, a]; return [a, b]; }
      default: return null;
    }
  }
  // Sent messages are filtered by the day they were sent, deleted ones by the day they were
  // deleted, the rest by the day they were queued
  function itemDate(x) {
    if (x.status === 'trash') return x.deletedDate || '';
    if (x.status === 'sent' && x.sentDate) return x.sentDate;
    if (x.createdDate) return x.createdDate;
    const d = x.createdAt?.toDate?.(); return d ? ymd(d) : '';
  }
  const filterOn = () => !!(_f.q.trim() || _f.sport || _f.type || (_f.date && (_f.date !== 'custom' || _f.from || _f.to)));
  function matches(x) {
    if (_f.type && x.type !== _f.type) return false;
    if (_f.sport && !sportsOf(x).includes(_f.sport)) return false;
    const q = _f.q.trim().toLowerCase();
    if (q) {
      const digits = q.replace(/\D/g, '').replace(/^0+/, '');
      const byName = String(x.name || '').toLowerCase().includes(q);
      const byPhone = digits.length >= 3 && String(x.phone || '').includes(digits);
      if (!byName && !byPhone) return false;
    }
    const r = dateRange();
    if (r) { const d = itemDate(x); if (!d || d < r[0] || d > r[1]) return false; }
    return true;
  }
  const _filtered = () => _items.filter(matches);
  const _filteredPending = () => _filtered().filter(x => x.status === 'pending');

  async function render(db) {
    _db = db;
    const content = document.getElementById('page-content');
    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">💬 ${L('title')}</h1>
          <p class="page-subtitle">${L('subtitle')}</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-outline" onclick="App.navigate('settings');setTimeout(()=>SettingsModule.switchTab('whatsapp'),60)">⚙️ ${L('settings')}</button>
        </div>
      </div>
      <div class="wa-status-row" id="wa-status-row"></div>
      <div class="wa-control" id="wa-control"></div>
      <div class="wa-install" id="wa-install"></div>
      <div class="wa-filters" id="wa-filters"></div>
      <div class="wa-tabs" id="wa-tabs"></div>
      <div class="wa-list" id="wa-list"><div class="page-loader"><div class="spinner"></div></div></div>`;

    cleanup();
    _unsubSender = WaSender.subscribe(() => { renderControl(); renderStatus(); renderBulk(); });
    _tick = setInterval(() => { if (!document.getElementById('wa-control')) return cleanup(); if (WaSender.state.nextAt) renderControl(); }, 1000);
    _unsubSnap = db.collection(WaQueue.COL_Q).orderBy('createdAt', 'desc').limit(400).onSnapshot(snap => {
      if (!document.getElementById('wa-list')) return cleanup();
      _live = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      _sentToday = _live.filter(x => x.sentDate === DateUtil.today()).length;
      _refresh();
    }, () => {
      document.getElementById('wa-list').innerHTML = `<p style="color:var(--danger)">${App.t('failed_load_data')}</p>`;
    });
    _unsubTrash = db.collection(WaQueue.COL_T).orderBy('deletedAt', 'desc').limit(400).onSnapshot(snap => {
      if (!document.getElementById('wa-list')) return cleanup();
      // shown with status 'trash'; the stored status is kept in `was` and comes back on restore
      _trash = snap.docs.map(d => { const x = d.data(); return { id: d.id, ...x, was: x.status, status: 'trash' }; });
      _refresh();
    }, e => console.error('WhatsApp trash', e));

    WaQueue.getSettings(db).then(s => { _limit = s.sender.dailyLimit; renderStatus(); });
    renderControl(); renderInstall(); renderFilters();
    loadSubMap().then(() => { if (!document.getElementById('wa-list')) return; renderSportOptions(); renderTabs(); renderList(); renderControl(); });
    refreshExt();
    WaQueue.autoScan(db).catch(() => {});
  }

  function _refresh() {
    _items = [..._live, ..._trash];
    renderStatus(); renderSportOptions(); renderTabs(); renderList(); renderControl();
  }

  function cleanup() {
    if (_unsubSnap) { _unsubSnap(); _unsubSnap = null; }
    if (_unsubTrash) { _unsubTrash(); _unsubTrash = null; }
    if (_unsubSender) { _unsubSender(); _unsubSender = null; }
    if (_tick) { clearInterval(_tick); _tick = null; }
  }

  async function refreshExt() {
    if (WaSender.extVersion()) { const r = await WaSender.ping(); _waTab = !!(r && r.waTab); }
    renderStatus(); renderInstall();
  }

  function renderStatus() {
    const el = document.getElementById('wa-status-row'); if (!el) return;
    const v = WaSender.extVersion();
    const pending = _items.filter(x => x.status === 'pending').length;
    el.innerHTML = `
      <div class="wa-stat ${v ? 'ok' : 'bad'}"><b>${v ? '🟢' : '🔴'} ${v ? L('ext_ok') : L('ext_missing')}</b><span>${v ? 'v' + v + ' · ' + (_waTab ? L('wa_tab_open') : L('wa_tab_closed')) : '—'}</span></div>
      <div class="wa-stat"><b>${_sentToday} / ${_limit}</b><span>${L('sent_today')}</span></div>
      <div class="wa-stat ${pending ? 'warn' : ''}"><b>${pending}</b><span>${L('pending_count')}</span></div>`;
  }

  function renderControl() {
    const el = document.getElementById('wa-control'); if (!el) return;
    const st = WaSender.state;
    let line = `<span class="text-muted">${L('idle')}</span>`;
    if (st.running && st.current) line = `<span class="wa-live"><span class="wa-live-dot"></span>${L('sending_to')} <b>${st.current.name || (typeof PhoneInput!=='undefined' ? PhoneInput.pretty('+' + st.current.phone) : st.current.phone)}</b>…</span>`;
    else if (st.running && st.nextAt) {
      const s = Math.max(0, Math.ceil((st.nextAt - Date.now()) / 1000));
      line = `<span class="wa-live">⏱ ${L('next_in')} <b>${s}${L('sec')}</b></span>`;
    }
    const paused = st.paused && !st.running
      ? `<div class="wa-paused">⚠️ ${L('paused_' + st.paused)}</div>` : '';
    const counters = (st.sent || st.failed) ? `<span class="wa-run-count">✅ ${st.sent} · ❌ ${st.failed}</span>` : '';
    const fOn = filterOn(), fN = fOn ? _filteredPending().length : 0;
    if (fOn && !st.running && !st.paused) line = `<span class="wa-f-hint">🔎 ${L('f_active_hint')}</span>`;
    el.innerHTML = `
      <div class="wa-control-bar">
        ${st.running
          ? `<button class="btn btn-danger" onclick="WaSender.stop()">⏹ ${L('stop')}</button>`
          : fOn
            ? `<button class="btn btn-primary" ${fN ? '' : 'disabled'} onclick="WaPage.start()">▶ ${L('send_filtered')} (${fN})</button>`
            : `<button class="btn btn-primary" onclick="WaPage.start()">▶ ${L('start')}</button>`}
        <button class="btn btn-outline" onclick="WaPage.scanNow(this)">🔍 ${L('scan')}</button>
        <button class="btn btn-ghost" onclick="WaSender.focusWa()" ${WaSender.extVersion() ? '' : 'disabled'}>🟩 ${L('open_wa')}</button>
        <div class="wa-control-line">${line} ${counters}</div>
      </div>
      ${paused}
      <div class="wa-tip">💡 ${L('tip')}</div>`;
  }

  function renderInstall() {
    const el = document.getElementById('wa-install'); if (!el) return;
    const v = WaSender.extVersion();
    el.innerHTML = `
      <details class="wa-install-box" ${v ? '' : 'open'}>
        <summary>🧩 ${L('install_title')}</summary>
        <ol>${[1, 2, 3, 4, 5].map(i => `<li>${L('install_' + i)}</li>`).join('')}</ol>
      </details>`;
  }

  function renderTabs() {
    const el = document.getElementById('wa-tabs'); if (!el) return;
    const src = _filtered();
    const c = s => src.filter(x => (s === 'failed' ? (x.status === 'failed') : x.status === s) || (s === 'pending' && x.status === 'sending')).length;
    el.innerHTML = ['pending', 'sent', 'failed', 'skipped', 'trash'].map(s =>
      `<button class="wa-tab ${s === 'trash' ? 'wa-tab-trash ' : ''}${_tab === s ? 'active' : ''}" onclick="WaPage.setTab('${s}')">${s === 'trash' ? '🗑 ' : ''}${L('st_' + s)} <span>${c(s)}</span></button>`).join('');
  }

  function renderList() {
    const el = document.getElementById('wa-list'); if (!el) return;
    const list = _tabList();
    const ids = new Set(_selectable().map(x => x.id));
    _sel.forEach(id => { if (!ids.has(id)) _sel.delete(id); });
    const hint = _tab === 'trash' ? `<div class="wa-tip wa-trash-hint">♻️ ${L('trash_hint')}</div>` : '';
    if (!list.length) { el.innerHTML = `${hint}<p class="text-muted" style="padding:24px 4px">${L('empty')}</p>`; return; }
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    el.innerHTML = `${hint}<div class="wa-bulk" id="wa-bulk"></div>` + list.map(x => {
      const err = x.error ? `<span class="wa-err">${L('err_' + x.error) !== 'err_' + x.error ? L('err_' + x.error) : esc(x.error)}</span>` : '';
      const when = x.sentAt?.toDate?.() || x.createdAt?.toDate?.();
      const manual = x.phone ? `<a class="btn btn-ghost btn-sm" target="_blank" href="https://wa.me/${x.phone}?text=${encodeURIComponent(x.text || '')}">💬 ${L('manual')}</a>` : '';
      const actions = {
        pending: `<button class="btn btn-outline btn-sm" onclick="WaPage.edit('${x.id}')">✏️ ${L('edit')}</button>
                  <button class="btn btn-ghost btn-sm" onclick="WaPage.setStatus('${x.id}','skipped')">⤼ ${L('skip')}</button>
                  ${manual}
                  ${x.phone ? `<button class="btn btn-ghost btn-sm" onclick="WaPage.markSent('${x.id}')">✔ ${L('mark_sent')}</button>` : ''}`,
        sending: '',
        sent: '',
        failed: `<button class="btn btn-outline btn-sm" onclick="WaPage.setStatus('${x.id}','pending')">↻ ${L('retry')}</button>${manual}`,
        skipped: `${x.phone ? `<button class="btn btn-outline btn-sm" onclick="WaPage.setStatus('${x.id}','pending')">↻ ${L('retry')}</button>` : ''}${manual}`,
        trash: `<button class="btn btn-outline btn-sm" onclick="WaPage.restore('${x.id}')">♻️ ${L('restore')}</button>`,
      }[x.status] || '';
      const inTrash = x.status === 'trash';
      const whenTxt = inTrash
        ? `🗑 ${L('deleted_when')} ${DateUtil.timeAgo((x.deletedAt?.toDate?.() || new Date()).getTime())}${x.deletedBy ? ` ${L('deleted_by')} ${esc(x.deletedBy)}` : ''}`
        : (when ? DateUtil.timeAgo(when.getTime()) : '');
      return `
        <div class="wa-item wa-${x.status} ${_sel.has(x.id) ? 'is-selected' : ''}" data-wid="${x.id}">
          <div class="wa-item-head">
            ${x.status === 'sending' ? '' : `<input type="checkbox" class="subs-cb wa-cb" data-id="${x.id}" ${_sel.has(x.id) ? 'checked' : ''} onchange="WaPage.toggleSel('${x.id}',this.checked)">`}
            <span class="wa-type wa-type-${x.type}">${TYPE_ICON[x.type] || '💬'} ${L('type_' + x.type)}</span>
            <b class="wa-name">${esc(x.name) || '—'}</b>
            <span class="wa-phone">${x.phone ? (typeof PhoneInput!=='undefined' ? PhoneInput.display('+' + x.phone, {small:true}) : '+' + x.phone) : ''}</span>
            ${inTrash ? `<span class="wa-was">${L('was')}: ${L('st_' + x.was)}</span>` : ''}
            <span class="wa-when"${inTrash ? ' dir="auto"' : ''}>${whenTxt}</span>
            ${x.status === 'sending' ? `<span class="wa-sending">⏳ ${L('st_sending')}</span>` : ''}
            ${err}
          </div>
          <div class="wa-text" dir="auto">${esc(x.text).replace(/\n/g, '<br>')}</div>
          <div class="wa-actions">${actions}<button class="btn btn-ghost btn-sm wa-del" title="${L(inTrash ? 'purge' : 'del')}" onclick="WaPage.${inTrash ? 'purge' : 'remove'}('${x.id}')">${inTrash ? `✕ ${L('purge')}` : '🗑'}</button></div>
        </div>`;
    }).join('');
    renderBulk();
  }

  /* ── Filter bar ──────────────────────────────────── */
  function renderFilters() {
    const el = document.getElementById('wa-filters'); if (!el) return;
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const opt = (v, label, cur) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
    const dates = ['today', 'yesterday', 'last7', 'last30', 'this_month', 'last_month', 'custom'];
    el.innerHTML = `
      <div class="wa-f-row">
        <input class="form-input wa-f-q" type="search" id="wa-f-q" list="wa-f-names" placeholder="🔎 ${L('f_search')}" value="${esc(_f.q)}" oninput="WaPage.setFilter('q',this.value)">
        <datalist id="wa-f-names"></datalist>
        <select class="form-select" id="wa-f-sport" onchange="WaPage.setFilter('sport',this.value)"></select>
        <select class="form-select" id="wa-f-type" onchange="WaPage.setFilter('type',this.value)">
          ${opt('', L('f_type_all'), _f.type)}${WaQueue.TYPES.map(k => opt(k, `${TYPE_ICON[k]} ${L('type_' + k)}`, _f.type)).join('')}
        </select>
        <select class="form-select" id="wa-f-date" onchange="WaPage.setFilter('date',this.value)">
          ${opt('', L('f_date_all'), _f.date)}${dates.map(k => opt(k, L('f_' + k), _f.date)).join('')}
        </select>
        <span class="wa-f-custom" ${_f.date === 'custom' ? '' : 'hidden'}>
          <label>${L('f_from')} <input class="form-input" type="date" value="${esc(_f.from)}" onchange="WaPage.setFilter('from',this.value)"></label>
          <label>${L('f_to')} <input class="form-input" type="date" value="${esc(_f.to)}" onchange="WaPage.setFilter('to',this.value)"></label>
        </span>
        <span class="wa-f-info" id="wa-f-info"></span>
      </div>`;
    renderSportOptions();
  }

  function renderSportOptions() {
    const sel = document.getElementById('wa-f-sport'); if (!sel) return;
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const names = new Set(); _items.forEach(x => sportsOf(x).forEach(n => n && names.add(n)));
    if (_f.sport) names.add(_f.sport);
    const list = [...names].sort((a, b) => a.localeCompare(b));
    const html = `<option value="">${L('f_sport_all')}</option>` + list.map(n => `<option value="${esc(n)}" ${n === _f.sport ? 'selected' : ''}>${esc(n)}</option>`).join('');
    if (sel.dataset.h !== html) { sel.innerHTML = html; sel.dataset.h = html; }
    const dl = document.getElementById('wa-f-names');
    if (dl) {
      const nm = [...new Set(_items.map(x => x.name).filter(Boolean))].sort((a, b) => a.localeCompare(b));
      const h = nm.map(n => `<option value="${esc(n)}"></option>`).join('');
      if (dl.dataset.h !== h) { dl.innerHTML = h; dl.dataset.h = h; }
    }
    renderFilterInfo();
  }

  function renderFilterInfo() {
    const el = document.getElementById('wa-f-info'); if (!el) return;
    el.innerHTML = filterOn()
      ? `<span>${L('f_showing').replace('{n}', `<b>${_filtered().length}</b>`).replace('{t}', _items.length)}</span>
         <button class="btn btn-ghost btn-sm" onclick="WaPage.clearFilters()">✕ ${L('f_clear')}</button>`
      : '';
    document.getElementById('wa-filters')?.classList.toggle('is-on', filterOn());
  }

  function setFilter(k, v) {
    _f[k] = v || '';
    if (k === 'date') {
      const c = document.querySelector('#wa-filters .wa-f-custom');
      if (c) c.hidden = v !== 'custom';
      if (v !== 'custom') { _f.from = ''; _f.to = ''; c?.querySelectorAll('input').forEach(i => { i.value = ''; }); }
    }
    _sel.clear();
    renderFilterInfo(); renderTabs(); renderList(); renderControl();
  }

  function clearFilters() {
    Object.keys(_f).forEach(k => { _f[k] = ''; });
    _sel.clear();
    renderFilters(); renderTabs(); renderList(); renderControl();
  }

  /* ── Multi-select ─────────────────────────────────── */
  const _tabList = () => _items.filter(x => (x.status === _tab || (_tab === 'pending' && x.status === 'sending')) && matches(x));
  const _selectable = () => _tabList().filter(x => x.status !== 'sending');
  const _selItems = () => _selectable().filter(x => _sel.has(x.id));

  function renderBulk() {
    const el = document.getElementById('wa-bulk'); if (!el) return;
    const all = _selectable(), n = _selItems().length, dis = n ? '' : 'disabled';
    document.querySelectorAll('#wa-list .wa-item[data-wid]').forEach(it => {
      const on = _sel.has(it.dataset.wid);
      it.classList.toggle('is-selected', on);
      const cb = it.querySelector('.wa-cb'); if (cb) cb.checked = on;
    });
    if (!all.length) { el.innerHTML = ''; return; }
    const running = WaSender.state.running;
    const acts = {
      pending: `<button class="btn btn-primary btn-sm" ${n && !running ? '' : 'disabled'} onclick="WaPage.sendSelected()">▶ ${L('send_sel')}</button>
                <button class="btn btn-outline btn-sm" ${dis} onclick="WaPage.bulkStatus('skipped')">⤼ ${L('skip_sel')}</button>`,
      failed:  `<button class="btn btn-outline btn-sm" ${dis} onclick="WaPage.bulkStatus('pending')">↻ ${L('retry_sel')}</button>`,
      skipped: `<button class="btn btn-outline btn-sm" ${dis} onclick="WaPage.bulkStatus('pending')">↻ ${L('retry_sel')}</button>`,
      sent: '',
      trash: `<button class="btn btn-primary btn-sm" ${dis} onclick="WaPage.bulkRestore()">♻️ ${L('restore')}</button>`,
    }[_tab] || '';
    el.innerHTML = `
      <label class="wa-bulk-all">
        <input type="checkbox" class="subs-cb" id="wa-sel-all" ${n && n === all.length ? 'checked' : ''} onchange="WaPage.selectAll(this.checked)">
        ${L('sel_all')} (${all.length})
      </label>
      <span class="wa-bulk-n">${n} ${L('selected')}</span>
      <div class="wa-bulk-actions">
        ${acts}
        ${_tab === 'trash'
          ? `<button class="btn btn-danger btn-sm" ${dis} onclick="WaPage.bulkPurge()">✕ ${L('purge')}</button>`
          : `<button class="btn btn-danger btn-sm" ${dis} onclick="WaPage.bulkDelete()">🗑 ${L('del_sel')}</button>`}
        ${n ? `<button class="btn btn-ghost btn-sm" title="✕" onclick="WaPage.selectAll(false)">✕</button>` : ''}
      </div>`;
    const cbAll = el.querySelector('#wa-sel-all');
    if (cbAll) cbAll.indeterminate = n > 0 && n < all.length;
  }

  function toggleSel(id, on) { on ? _sel.add(id) : _sel.delete(id); renderBulk(); }
  function selectAll(on) { _sel.clear(); if (on) _selectable().forEach(x => _sel.add(x.id)); renderBulk(); }

  async function _commit(items, apply) {
    for (let i = 0; i < items.length; i += 400) {
      const b = _db.batch();
      items.slice(i, i + 400).forEach(x => apply(b, _db.collection(WaQueue.COL_Q).doc(x.id)));
      await b.commit();
    }
  }

  async function bulkStatus(status) {
    const items = _selItems(); if (!items.length) return;
    try {
      await _commit(items, (b, ref) => b.update(ref, { status, error: null }));
      _sel.clear();
      Toast.success(`${items.length} ${L('bulk_done')}`);
    } catch (e) { console.error(e); Toast.error(App.t('error_generic')); }
  }

  function bulkDelete() {
    const items = _selItems(); if (!items.length) return;
    Modal.confirm({
      title: L('del_sel_title'),
      message: L('del_sel_msg').replace('{n}', `<strong>${items.length}</strong>`),
      type: 'danger', confirmText: `${L('del_sel')} (${items.length})`,
      onConfirm: async () => {
        try {
          await WaQueue.toTrash(_db, items, _who());
          _sel.clear();
          Toast.success(`${items.length} ${L('bulk_deleted')}`);
        } catch (e) { console.error(e); Toast.error(App.t('error_generic')); }
      },
    });
  }

  /* ── Trash ────────────────────────────────────────── */
  const _who = () => App.profile?.name || App.profile?.email || '';
  // trash rows on screen → documents as stored (real status back, view-only field removed)
  const _stored = items => items.map(({ was, ...x }) => ({ ...x, status: was }));

  async function _restoreItems(items) {
    if (!items.length) return;
    try {
      await WaQueue.restore(_db, _stored(items));
      _sel.clear();
      Toast.success(`${items.length} ${L('restored')}`);
    } catch (e) { console.error(e); Toast.error(App.t('error_generic')); }
  }
  function _purgeItems(items) {
    if (!items.length) return;
    Modal.confirm({
      title: L('purge_title'),
      message: L('purge_msg').replace('{n}', `<strong>${items.length}</strong>`),
      type: 'danger', confirmText: `${L('purge')} (${items.length})`,
      onConfirm: async () => {
        try {
          await WaQueue.purge(_db, items);
          _sel.clear();
          Toast.success(`${items.length} ${L('purged')}`);
        } catch (e) { console.error(e); Toast.error(App.t('error_generic')); }
      },
    });
  }
  const restore = id => _restoreItems(_trash.filter(x => x.id === id));
  const purge = id => _purgeItems(_trash.filter(x => x.id === id));
  const bulkRestore = () => _restoreItems(_selItems());
  const bulkPurge = () => _purgeItems(_selItems());

  function sendSelected() {
    if (WaSender.state.running) return;
    const ts = d => d.createdAt?.toMillis?.() || 0;
    const ids = _selItems().filter(x => x.status === 'pending').sort((a, b) => ts(a) - ts(b)).map(x => x.id);
    if (!ids.length) return;
    _sel.clear(); renderBulk();
    Toast.info(L('sending_sel'));
    WaSender.start(_db, ids).then(refreshExt);
  }

  function setTab(t) { if (t !== _tab) _sel.clear(); _tab = t; renderTabs(); renderList(); }
  function start() {
    if (WaSender.state.running) return;
    if (filterOn()) {
      const ts = d => d.createdAt?.toMillis?.() || 0;
      const ids = _filteredPending().sort((a, b) => ts(a) - ts(b)).map(x => x.id);
      if (!ids.length) { Toast.info(L('f_none_pending')); return; }
      Toast.info(L('sending_filtered'));
      WaSender.start(_db, ids).then(refreshExt);
      return;
    }
    WaSender.start(_db).then(refreshExt);
  }
  async function scanNow(btn) {
    try { localStorage.removeItem('venus_wa_scan'); } catch (_) {}
    const n = await WaQueue.scan(_db).catch(() => 0);
    Toast.info(n ? `${n} ${L('scan_done')}` : L('scan_none'));
  }
  function setStatus(id, status) { return WaQueue.mark(_db, id, { status, error: null }); }
  function markSent(id) { return WaQueue.mark(_db, id, { status: 'sent', error: null, sentAt: firebase.firestore.FieldValue.serverTimestamp(), sentDate: DateUtil.today() }); }
  async function remove(id) {
    const x = _live.find(i => i.id === id); if (!x) return;
    try {
      await WaQueue.toTrash(_db, [x], _who());
      Toast.success(`🗑 ${L('trash_moved')}`);
    } catch (e) { console.error(e); Toast.error(App.t('error_generic')); }
  }

  function edit(id) {
    const x = _items.find(i => i.id === id); if (!x) return;
    document.getElementById('modal-wa-edit')?.remove();
    const el = document.createElement('div');
    el.className = 'modal-overlay'; el.id = 'modal-wa-edit';
    el.innerHTML = `
      <div class="modal">
        <div class="modal-header"><span class="modal-title">✏️ ${L('edit_title')} — ${x.name || ''}</span>
          <button class="modal-close" onclick="Modal.close('modal-wa-edit')">✕</button></div>
        <div class="modal-body"><textarea class="form-textarea wa-edit-text" dir="auto" id="wa-edit-text" rows="8"></textarea></div>
        <div class="modal-footer">
          <button class="btn btn-ghost" onclick="Modal.close('modal-wa-edit')">${L('cancel')}</button>
          <button class="btn btn-primary" id="wa-edit-save">💾 ${L('save')}</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('#wa-edit-text').value = x.text || '';
    el.querySelector('#wa-edit-save').addEventListener('click', async () => {
      await WaQueue.mark(_db, id, { text: el.querySelector('#wa-edit-text').value });
      Modal.close('modal-wa-edit');
    });
    Modal.open('modal-wa-edit');
  }

  return { render, setTab, start, scanNow, setStatus, markSent, remove, edit,
           toggleSel, selectAll, bulkStatus, bulkDelete, restore, purge, bulkRestore, bulkPurge, sendSelected, setFilter, clearFilters };
})();

/* ═══════════════════════════════════════════════════ */
const WaSettings = (() => {
  const L = WaI18n.t;
  let _db, _s;
  const SAMPLE = {
    name: 'أحمد', sport: 'Calisthenics', start: '1 Oct 2026', end: '1 Nov 2026', days_left: 5, months: 1, amount: '$35.00',
    count: 2, total_owed: '$70.00', list: '• Calisthenics — 1 Sep 2026: $35.00\n• Calisthenics — 1 Oct 2026: $35.00',
    paid_now: '$20.00', paid_total: '$20.00', total: '$35.00', remaining: '$15.00', days_ago: 3,
  };

  async function render(container, db) {
    _db = db;
    _s = await WaQueue.getSettings(db, true);
    const snd = _s.sender;
    container.innerHTML = `
      <div class="settings-card">
        <div class="settings-card-title">📤 ${L('s_sender')}</div>
        <div class="wa-set-grid">
          <div class="form-group"><label class="form-label">${L('s_daily')}</label><input class="form-input" type="number" min="1" max="500" id="was-daily" value="${snd.dailyLimit}"></div>
          <div class="form-group"><label class="form-label">${L('s_min')}</label><input class="form-input" type="number" min="5" max="600" id="was-min" value="${snd.minDelay}"></div>
          <div class="form-group"><label class="form-label">${L('s_max')}</label><input class="form-input" type="number" min="5" max="900" id="was-max" value="${snd.maxDelay}"></div>
          <div class="form-group"><label class="form-label">${L('s_unpaid_every')}</label><input class="form-input" type="number" min="1" max="60" id="was-every" value="${snd.unpaidEveryDays}"></div>
        </div>
        <label class="form-check"><input type="checkbox" id="was-autoscan" ${snd.autoScan ? 'checked' : ''}><span class="form-check-label">${L('s_autoscan')}</span></label>
      </div>
      <div class="settings-card">
        <div class="settings-card-title">💬 ${L('s_types')}</div>
        ${WaQueue.TYPES.map(typeCard).join('')}
        <button class="btn btn-primary" onclick="WaSettings.save()">💾 ${App.t('save')}</button>
      </div>`;
    WaQueue.TYPES.forEach(k => { syncCard(k); preview(k); });
  }

  function typeCard(k) {
    const c = _s.types[k];
    const chips = WaQueue.PLACEHOLDERS[k].map(p => `<button type="button" class="wa-chip" title="${L('ph_' + p)}" onclick="WaSettings.insert('${k}','{${p}}')">{${p}}</button>`).join('');
    const extra = k === 'payment' ? `
      <div class="wa-set-grid two">
        <div class="form-group"><label class="form-label">${L('s_remaining_line')}</label><input class="form-input" dir="auto" id="wat-${k}-rem" value="${(c.remainingLine || '').replace(/"/g, '&quot;')}" oninput="WaSettings.preview('${k}')" onfocus="WaSettings.focus(this)"></div>
        <div class="form-group"><label class="form-label">${L('s_paid_line')}</label><input class="form-input" dir="auto" id="wat-${k}-full" value="${(c.paidInFullLine || '').replace(/"/g, '&quot;')}" oninput="WaSettings.preview('${k}')" onfocus="WaSettings.focus(this)"></div>
      </div>` : k === 'reminder' ? `
      <div class="wa-set-grid">
        ${[['exp', 'expiresLine', 's_expires_line'], ['today', 'todayLine', 's_today_line'], ['ago', 'expiredLine', 's_expired_line'], ['owed', 'owedLine', 's_owed_line'], ['paid', 'paidLine', 's_paidup_line']].map(([id, f, lbl]) =>
          `<div class="form-group"><label class="form-label">${L(lbl)}</label><input class="form-input" dir="auto" id="wat-${k}-${id}" value="${(c[f] || '').replace(/"/g, '&quot;')}" oninput="WaSettings.preview('${k}')" onfocus="WaSettings.focus(this)"></div>`).join('')}
      </div>` : '';
    const sw = k === 'reminder'
      ? `<input type="checkbox" id="wat-${k}-on" checked hidden><span class="wa-type-state">${L('s_manual_only')}</span>`
      : `<label class="wa-switch"><input type="checkbox" id="wat-${k}-on" ${c.active ? 'checked' : ''} onchange="WaSettings.sync('${k}')"><span></span></label>`;
    return `
      <div class="wa-type-card" id="wat-card-${k}">
        <div class="wa-type-head">
          ${sw}
          <div>
            <div class="wa-type-title">${L('type_' + k)} <span class="wa-type-state" id="wat-${k}-state"></span></div>
            <div class="wa-type-desc">${L('desc_' + k)}</div>
          </div>
        </div>
        <div class="wa-type-body">
          <label class="form-label">${L('s_template')}</label>
          <textarea class="form-textarea" dir="auto" rows="5" id="wat-${k}-tpl" oninput="WaSettings.preview('${k}')" onfocus="WaSettings.focus(this)"></textarea>
          ${extra}
          <div class="wa-chips"><span>${L('s_placeholders')}</span>${chips}</div>
          <div class="wa-preview"><div class="wa-preview-label">${L('s_preview')}</div><div class="wa-bubble" dir="auto" id="wat-${k}-prev"></div></div>
          <button type="button" class="btn btn-ghost btn-sm" onclick="WaSettings.reset('${k}')">↺ ${L('s_reset')}</button>
        </div>
      </div>`;
  }

  let _focused = null;
  function focus(el) { _focused = el; }

  function syncCard(k) {
    const on = document.getElementById(`wat-${k}-on`)?.checked;
    document.getElementById(`wat-card-${k}`)?.classList.toggle('is-off', !on);
    const st = document.getElementById(`wat-${k}-state`); if (st) st.textContent = on ? L('s_active') : L('s_inactive');
    const ta = document.getElementById(`wat-${k}-tpl`); if (ta && !ta.dataset.init) { ta.value = _s.types[k].template || ''; ta.dataset.init = '1'; }
  }

  function preview(k) {
    const ta = document.getElementById(`wat-${k}-tpl`); const out = document.getElementById(`wat-${k}-prev`);
    if (!ta || !out) return;
    const vars = { ...SAMPLE, gym: _s.gymName };
    if (k === 'payment') vars.remaining_line = WaQueue.render(document.getElementById(`wat-${k}-rem`).value, vars);
    if (k === 'reminder') { vars.status_line = WaQueue.render(document.getElementById(`wat-${k}-exp`).value, vars);
      vars.balance_line = WaQueue.render(document.getElementById(`wat-${k}-owed`).value, vars); }
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    out.innerHTML = esc(WaQueue.render(ta.value, vars)).replace(/\n/g, '<br>');
  }

  function insert(k, token) {
    const target = (_focused && _focused.id && _focused.id.startsWith(`wat-${k}-`)) ? _focused : document.getElementById(`wat-${k}-tpl`);
    const s = target.selectionStart ?? target.value.length, e = target.selectionEnd ?? s;
    target.value = target.value.slice(0, s) + token + target.value.slice(e);
    target.focus(); target.selectionStart = target.selectionEnd = s + token.length;
    preview(k);
  }

  function reset(k) {
    const d = WaQueue.DEFAULTS.types[k];
    document.getElementById(`wat-${k}-tpl`).value = d.template;
    if (k === 'payment') { document.getElementById(`wat-${k}-rem`).value = d.remainingLine; document.getElementById(`wat-${k}-full`).value = d.paidInFullLine; }
    if (k === 'reminder') { document.getElementById(`wat-${k}-exp`).value = d.expiresLine; document.getElementById(`wat-${k}-today`).value = d.todayLine; document.getElementById(`wat-${k}-ago`).value = d.expiredLine; document.getElementById(`wat-${k}-owed`).value = d.owedLine; document.getElementById(`wat-${k}-paid`).value = d.paidLine; }
    preview(k);
  }

  async function save() {
    const num = (id, def, min, max) => { const v = Math.round(Number(document.getElementById(id)?.value)); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def; };
    const minD = num('was-min', 30, 5, 600), maxD = Math.max(minD, num('was-max', 90, 5, 900));
    const waSettings = {
      sender: { dailyLimit: num('was-daily', 40, 1, 500), minDelay: minD, maxDelay: maxD, unpaidEveryDays: num('was-every', 7, 1, 60), autoScan: !!document.getElementById('was-autoscan')?.checked },
      types: {},
    };
    WaQueue.TYPES.forEach(k => {
      waSettings.types[k] = { active: !!document.getElementById(`wat-${k}-on`)?.checked, template: document.getElementById(`wat-${k}-tpl`)?.value || '' };
      if (k === 'reminder') Object.assign(waSettings.types[k], { active: true, expiresLine: document.getElementById(`wat-${k}-exp`).value, todayLine: document.getElementById(`wat-${k}-today`).value, expiredLine: document.getElementById(`wat-${k}-ago`).value, owedLine: document.getElementById(`wat-${k}-owed`).value, paidLine: document.getElementById(`wat-${k}-paid`).value });
      if (k === 'payment') { waSettings.types[k].remainingLine = document.getElementById(`wat-${k}-rem`).value; waSettings.types[k].paidInFullLine = document.getElementById(`wat-${k}-full`).value; }
    });
    try {
      await _db.collection(COL.SETTINGS).doc('global').set({ waSettings, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
      WaQueue.invalidate();
      Toast.success(L('s_saved'));
    } catch (e) { Toast.error(App.t('error_generic')); }
  }

  return { render, save, sync: syncCard, preview, insert, reset, focus };
})();