// ═══════════════════════════════════════════════════
//  VENUS ACADEMY — Public website logic
//  Reads (read-only) from Firestore:
//    products        → shop (name, priceUsd, stock, category, image)
//    sports          → programs (name, nameAr, price, icon, description)
//    public_coaches  → weekly schedule (sanitized mirror kept by the admin app)
// ═══════════════════════════════════════════════════
const Site = (() => {
  const CFG = typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {};
  const LS = { lang: 'venus_site_lang', theme: 'venus_site_theme', cart: 'venus_site_cart' };
  const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const CAT_ICON = { water: '💧', food: '🍎', supplement: '💊', gear: '🏋️', apparel: '👕', other: '📦' };
  const CAT_ORDER = ['supplement', 'water', 'food', 'gear', 'apparel', 'other'];

  // ── Translations ──────────────────────────────────
  const I18N = {
    en: {
      brand_sub: 'ACADEMY', nav_shop: 'Shop', nav_programs: 'Programs', nav_schedule: 'Schedule', nav_coaches: 'Coaches', nav_diet: 'Nutrition', nav_contact: 'Contact',
      th_gold: 'Royal Gold', th_light: 'Ivory Light', th_crimson: 'Crimson Power', th_ocean: 'Ocean Pulse',
      hero_eyebrow: 'Now open · Join the academy', hero_l1: 'Train strong.', hero_l2: 'Live golden.',
      hero_lead: 'Venus Academy brings expert coaches, real nutrition plans and a fully stocked shop under one roof. Browse live prices below and order in one tap on WhatsApp.',
      cta_shop: 'Browse the shop', cta_wa: 'Chat with us',
      st_products: 'Products', st_sports: 'Programs', st_coaches: 'Coaches', st_support: 'WhatsApp support',
      hc_title: 'Today at Venus', hc_featured: 'Featured in the shop', live: 'LIVE', hc_foot: 'Prices update the moment the gym changes them.',
      shop_kicker: 'The Venus Shop', shop_title: 'Everything you need, <em>priced live</em>',
      shop_sub: 'Supplements, drinks, gear and apparel — the same prices you pay at the counter. Add items to your list and send the order on WhatsApp.',
      search_ph: 'Search products…', sort_name: 'Sort: A → Z', sort_low: 'Price: low → high', sort_high: 'Price: high → low',
      cat_all: 'All', cat_water: 'Water', cat_food: 'Food', cat_supplement: 'Supplements', cat_gear: 'Gear', cat_apparel: 'Apparel', cat_other: 'Other',
      add: 'Add', added: 'Added', details: 'Details', in_stock: 'In stock', add_list: 'Add to order list', order_now: 'Order now on WhatsApp', no_desc: 'Ask us on WhatsApp for more details about this product.', wa_one: 'Hello Venus Academy! I would like to order {q} × {p} ({t}).', out: 'Out of stock', low: 'Only {n} left',
      no_products: 'No products match your search.', no_products_yet: 'The shop catalog will appear here soon.',
      prog_kicker: 'The Academy', prog_title: 'Programs built for <em>every goal</em>',
      prog_sub: 'Pick your sport, train with a dedicated coach and pay one simple monthly fee.',
      per_month: '/ month', join: 'Join', no_sports: 'Programs will be listed here soon.', sport_desc: 'Train with our coaches in a motivating atmosphere.',
      co_kicker: 'Meet the team', co_title: 'Our <em>coaches</em>', co_sub: 'Experienced coaches who train you, guide your diet and follow your progress.', co_book: 'Train with {c}', wa_coach: 'Hello! I would like to train with coach {c}. What are the available times?', co_sessions: '{n} sessions / week', co_flexible: 'Times on request', coach_word: 'Coach',
      sch_kicker: 'Weekly timetable', sch_title: 'Find your <em>session</em>', sch_sub: 'Every class, every coach, every day of the week.',
      today: 'Today', no_sessions: 'No sessions on this day — rest & recover 💤', with_coach: 'with {c}',
      day_sun: 'Sun', day_mon: 'Mon', day_tue: 'Tue', day_wed: 'Wed', day_thu: 'Thu', day_fri: 'Fri', day_sat: 'Sat',
      am: 'AM', pm: 'PM',
      diet_kicker: 'Nutrition system', diet_title: 'Results are made <em>in the kitchen</em> too',
      diet_sub: 'Every member can get a personal meal plan designed around their body, schedule and goal — then followed up by their coach.',
      d1_t: 'Assessment', d1_p: 'Weight, body shape, routine and food preferences — we start from you.',
      d2_t: 'Personal plan', d2_p: 'A day-by-day meal plan with portions, matched to your training.',
      d3_t: 'Workout pairing', d3_p: 'Your coach links the plan to a workout program for faster results.',
      d4_t: 'Follow-up', d4_p: 'Regular check-ins and adjustments until you hit your target.',
      g_cut: 'Fat loss', g_bulk: 'Muscle gain', g_fit: 'Healthy lifestyle',
      protein: 'Protein', carbs: 'Carbs', fats: 'Fats', kcal_lbl: 'Approx. daily calories (example)',
      diet_note: 'Sample day for illustration — your real plan is built personally by your coach.', diet_cta: 'Get my personal plan',
      w1_t: 'Certified coaches', w1_p: 'Coaches dedicated to your sport, at fixed weekly times.',
      w2_t: 'Real nutrition', w2_p: 'Personal meal plans — not generic printouts.',
      w3_t: 'Clear pricing', w3_p: 'One monthly fee per program. No hidden costs.',
      w4_t: 'Always reachable', w4_p: 'Questions, orders, bookings — one WhatsApp away.',
      ct_kicker: 'Get in touch', ct_title: "Ready to start? <em>Let's talk.</em>",
      ct_sub: 'Send a message to the owner directly — ask about programs, prices or place an order.',
      ct_btn: 'Message on WhatsApp', ct_owner: 'Owner',
      rights: 'All rights reserved.', wa_tip: 'Chat with {o}',
      cart_title: 'Your order list', cart_total: 'Estimated total', cart_send: 'Send order on WhatsApp', cart_clear: 'Clear list',
      cart_empty: 'Your list is empty.<br>Tap “Add” on any product.', added_toast: '✓ {p} added to your list',
      offline_note: 'Showing the last saved prices — reconnecting…', denied_note: 'The catalog is not public yet.',
      wa_hello: 'Hello Venus Academy! I would like to ask about…',
      wa_diet: 'Hello! I would like a personal diet plan from Venus Academy.',
      wa_join: 'Hello! I would like to join {s} ({p} / month). What are the next steps?',
      wa_order: 'Hello Venus Academy! I would like to order:', wa_total: 'Estimated total',
    },
    ar: {
      brand_sub: 'أكاديمي', nav_shop: 'المتجر', nav_programs: 'البرامج', nav_schedule: 'الجدول', nav_coaches: 'المدربون', nav_diet: 'التغذية', nav_contact: 'تواصل',
      th_gold: 'ذهبي ملكي', th_light: 'عاجي فاتح', th_crimson: 'أحمر القوة', th_ocean: 'أزرق المحيط',
      hero_eyebrow: 'مفتوح الآن · انضم إلى الأكاديمية', hero_l1: 'تمرّن بقوة.', hero_l2: 'عِش بتألّق.',
      hero_lead: 'أكاديمية فينوس تجمع مدربين محترفين، وأنظمة غذائية حقيقية، ومتجراً متكاملاً تحت سقف واحد. تصفّح الأسعار المحدّثة مباشرة واطلب بلمسة واحدة عبر واتساب.',
      cta_shop: 'تصفّح المتجر', cta_wa: 'راسلنا',
      st_products: 'منتج', st_sports: 'برنامج', st_coaches: 'مدرّب', st_support: 'دعم عبر واتساب',
      hc_title: 'اليوم في فينوس', hc_featured: 'مختارات من المتجر', live: 'مباشر', hc_foot: 'الأسعار تتحدّث فور تغييرها في النادي.',
      shop_kicker: 'متجر فينوس', shop_title: 'كل ما تحتاجه، <em>بأسعار مباشرة</em>',
      shop_sub: 'مكملات، مشروبات، معدات وملابس — بنفس أسعار الكاونتر. أضف المنتجات إلى قائمتك وأرسل الطلب عبر واتساب.',
      search_ph: 'ابحث عن منتج…', sort_name: 'ترتيب: أبجدي', sort_low: 'السعر: من الأقل', sort_high: 'السعر: من الأعلى',
      cat_all: 'الكل', cat_water: 'مياه', cat_food: 'أطعمة', cat_supplement: 'مكملات غذائية', cat_gear: 'معدات', cat_apparel: 'ملابس', cat_other: 'أخرى',
      add: 'أضف', added: 'مُضاف', details: 'التفاصيل', in_stock: 'متوفر', add_list: 'أضف إلى قائمة الطلب', order_now: 'اطلب الآن عبر واتساب', no_desc: 'راسلنا على واتساب لمزيد من التفاصيل حول هذا المنتج.', wa_one: 'مرحباً أكاديمية فينوس! أودّ طلب {q} × {p} ({t}).', out: 'نفد المخزون', low: 'متبقٍ {n} فقط',
      no_products: 'لا توجد منتجات مطابقة لبحثك.', no_products_yet: 'سيظهر كتالوج المتجر هنا قريباً.',
      prog_kicker: 'الأكاديمية', prog_title: 'برامج مصمّمة <em>لكل هدف</em>',
      prog_sub: 'اختر رياضتك، تدرّب مع مدرّب مخصّص، وادفع اشتراكاً شهرياً بسيطاً.',
      per_month: '/ شهرياً', join: 'اشترك', no_sports: 'ستظهر البرامج هنا قريباً.', sport_desc: 'تدرّب مع مدربينا في أجواء محفّزة.',
      co_kicker: 'تعرّف على الفريق', co_title: '<em>مدربونا</em>', co_sub: 'مدربون ذوو خبرة يدرّبونك، يوجّهون نظامك الغذائي ويتابعون تقدّمك.', co_book: 'تدرّب مع {c}', wa_coach: 'مرحباً! أودّ التدرّب مع المدرّب {c}. ما هي الأوقات المتاحة؟', co_sessions: '{n} حصص أسبوعياً', co_flexible: 'المواعيد عند الطلب', coach_word: 'مدرّب',
      sch_kicker: 'الجدول الأسبوعي', sch_title: 'اعثر على <em>حصّتك</em>', sch_sub: 'كل الحصص، كل المدربين، كل أيام الأسبوع.',
      today: 'اليوم', no_sessions: 'لا توجد حصص في هذا اليوم — وقت الراحة والاستشفاء 💤', with_coach: 'مع {c}',
      day_sun: 'الأحد', day_mon: 'الإثنين', day_tue: 'الثلاثاء', day_wed: 'الأربعاء', day_thu: 'الخميس', day_fri: 'الجمعة', day_sat: 'السبت',
      am: 'ص', pm: 'م',
      diet_kicker: 'نظام التغذية', diet_title: 'النتائج تُصنع <em>في المطبخ</em> أيضاً',
      diet_sub: 'يحصل كل مشترك على خطة غذائية شخصية مصمّمة حسب جسمه وروتينه وهدفه — مع متابعة من مدرّبه.',
      d1_t: 'التقييم', d1_p: 'الوزن، شكل الجسم، الروتين اليومي والأطعمة المفضلة — نبدأ منك.',
      d2_t: 'خطة شخصية', d2_p: 'خطة وجبات يومية بالكميات، متوافقة مع تمارينك.',
      d3_t: 'ربط بالتمارين', d3_p: 'يربط مدرّبك الخطة ببرنامج تمارين لنتائج أسرع.',
      d4_t: 'المتابعة', d4_p: 'متابعة وتعديلات منتظمة حتى تصل إلى هدفك.',
      g_cut: 'خسارة الدهون', g_bulk: 'بناء العضلات', g_fit: 'نمط حياة صحي',
      protein: 'بروتين', carbs: 'كربوهيدرات', fats: 'دهون', kcal_lbl: 'سعرات يومية تقريبية (مثال)',
      diet_note: 'يوم نموذجي للتوضيح فقط — خطتك الحقيقية يُعدّها مدرّبك شخصياً.', diet_cta: 'احصل على خطتي الشخصية',
      w1_t: 'مدربون محترفون', w1_p: 'مدرّب مخصّص لرياضتك بمواعيد أسبوعية ثابتة.',
      w2_t: 'تغذية حقيقية', w2_p: 'خطط غذائية شخصية — لا أوراق عامة مطبوعة.',
      w3_t: 'أسعار واضحة', w3_p: 'اشتراك شهري واحد لكل برنامج. بلا تكاليف مخفية.',
      w4_t: 'متاحون دائماً', w4_p: 'استفسارات، طلبات، حجوزات — على بُعد رسالة واتساب.',
      ct_kicker: 'تواصل معنا', ct_title: 'جاهز للبدء؟ <em>لنتحدّث.</em>',
      ct_sub: 'أرسل رسالة مباشرة إلى صاحب النادي — اسأل عن البرامج والأسعار أو اطلب منتجاتك.',
      ct_btn: 'راسلنا على واتساب', ct_owner: 'المالك',
      rights: 'جميع الحقوق محفوظة.', wa_tip: 'تحدّث مع {o}',
      cart_title: 'قائمة طلبك', cart_total: 'المجموع التقريبي', cart_send: 'أرسل الطلب عبر واتساب', cart_clear: 'إفراغ القائمة',
      cart_empty: 'قائمتك فارغة.<br>اضغط «أضف» على أي منتج.', added_toast: '✓ تمت إضافة {p} إلى قائمتك',
      offline_note: 'نعرض آخر أسعار محفوظة — جارٍ إعادة الاتصال…', denied_note: 'الكتالوج غير متاح للعامة بعد.',
      wa_hello: 'مرحباً أكاديمية فينوس! أودّ الاستفسار عن…',
      wa_diet: 'مرحباً! أودّ الحصول على خطة غذائية شخصية من أكاديمية فينوس.',
      wa_join: 'مرحباً! أودّ الاشتراك في {s} ({p} شهرياً). ما هي الخطوات التالية؟',
      wa_order: 'مرحباً أكاديمية فينوس! أودّ طلب:', wa_total: 'المجموع التقريبي',
    },
  };

  // Sample diet days (illustration only)
  const GOALS = {
    cut:  { kcal: '1,800', m: [40, 30, 30], meals: [
      ['🍳', { en: 'Breakfast', ar: 'الفطور' }, '7:30', { en: '3 egg whites + 1 egg, oats with berries, green tea', ar: '٣ بياض بيض + بيضة، شوفان مع توت، شاي أخضر' }],
      ['🥗', { en: 'Lunch', ar: 'الغداء' }, '13:00', { en: 'Grilled chicken breast, big salad, ½ cup brown rice', ar: 'صدر دجاج مشوي، سلطة كبيرة، نصف كوب أرز أسمر' }],
      ['🍎', { en: 'Snack', ar: 'سناك' }, '16:30', { en: 'Greek yogurt + apple, or a whey shake', ar: 'لبن يوناني + تفاحة، أو مخفوق بروتين' }],
      ['🐟', { en: 'Dinner', ar: 'العشاء' }, '20:00', { en: 'Baked fish, steamed vegetables, lemon & olive oil', ar: 'سمك بالفرن، خضار مطهوة على البخار، ليمون وزيت زيتون' }],
    ]},
    bulk: { kcal: '3,000', m: [30, 50, 20], meals: [
      ['🥞', { en: 'Breakfast', ar: 'الفطور' }, '7:30', { en: '4 eggs, oats with banana & peanut butter, milk', ar: '٤ بيضات، شوفان مع موز وزبدة فول سوداني، حليب' }],
      ['🍗', { en: 'Lunch', ar: 'الغداء' }, '13:00', { en: 'Chicken or beef, 1½ cups rice, vegetables', ar: 'دجاج أو لحم، كوب ونصف أرز، خضار' }],
      ['🥤', { en: 'Pre / post workout', ar: 'قبل / بعد التمرين' }, '17:00', { en: 'Whey + oats shake, dates, banana', ar: 'مخفوق بروتين مع شوفان، تمر، موز' }],
      ['🍝', { en: 'Dinner', ar: 'العشاء' }, '21:00', { en: 'Whole-wheat pasta with lean mince, cottage cheese', ar: 'معكرونة قمح كامل مع لحم مفروم قليل الدهن، جبنة قريش' }],
    ]},
    fit:  { kcal: '2,200', m: [30, 45, 25], meals: [
      ['🥑', { en: 'Breakfast', ar: 'الفطور' }, '8:00', { en: 'Whole-grain toast, avocado, eggs, fresh juice', ar: 'خبز حبوب كاملة، أفوكادو، بيض، عصير طازج' }],
      ['🍲', { en: 'Lunch', ar: 'الغداء' }, '13:30', { en: 'Lentil soup, grilled chicken, tabbouleh', ar: 'شوربة عدس، دجاج مشوي، تبولة' }],
      ['🥜', { en: 'Snack', ar: 'سناك' }, '17:00', { en: 'Handful of nuts + a fruit', ar: 'حفنة مكسرات + فاكهة' }],
      ['🥙', { en: 'Dinner', ar: 'العشاء' }, '20:00', { en: 'Labneh wrap with vegetables, herbal tea', ar: 'لفافة لبنة مع خضار، شاي أعشاب' }],
    ]},
  };

  // ── State ─────────────────────────────────────────
  let lang = 'en', products = [], sports = [], coaches = [];
  let cat = 'all', q = '', sort = 'name', day = DAY_KEYS[new Date().getDay()], goal = 'cut';
  let cart = {};
  const loaded = { products: false, sports: false, coaches: false };

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (k, vars) => {
    let s = (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k;
    if (vars) Object.keys(vars).forEach(v => { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
  };
  const L = v => (v && typeof v === 'object') ? (v[lang] || v.en || '') : (v || '');
  const money = n => { n = Number(n) || 0; return '$' + (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(2)); };
  const store = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (_) {} };
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } };
  const ownerName = () => L(CFG.ownerName) || 'Venus Academy';
  const waNumber = () => String(CFG.whatsapp || '').replace(/\D/g, '');
  const waUrl = msg => `https://wa.me/${waNumber()}?text=${encodeURIComponent(msg)}`;
  const sportName = s => (lang === 'ar' && s.nameAr) ? s.nameAr : (s.name || '');

  function fmtTime(hhmm) {
    if (!hhmm) return { t: '—', p: '' };
    const [h, m] = hhmm.split(':').map(Number);
    return { t: `${h % 12 === 0 ? 12 : h % 12}:${String(m || 0).padStart(2, '0')}`, p: h >= 12 ? t('pm') : t('am') };
  }

  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ── Language & theme ──────────────────────────────
  function applyLang() {
    const root = document.documentElement;
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$('.wa-tip').forEach(el => { el.textContent = t('wa_tip', { o: ownerName().split(' ')[0] }); });
    document.title = lang === 'ar' ? 'أكاديمية فينوس — نادي، متجر وتغذية' : 'Venus Academy — Gym, Shop & Nutrition';
    fillContact(); updateWaLinks(); renderAll();
  }
  function toggleLang() { lang = lang === 'en' ? 'ar' : 'en'; store(LS.lang, lang); applyLang(); }

  function setTheme(name) {
    document.documentElement.setAttribute('data-theme', name);
    store(LS.theme, name);
    $$('[data-theme-pick]').forEach(b => b.classList.toggle('on', b.dataset.themePick === name));
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta && bg) meta.content = bg;
  }
  function toggleThemeMenu(e) { e.stopPropagation(); $('#themeMenu').classList.toggle('open'); }
  function toggleMenu() { document.body.classList.toggle('menu-open'); }

  // ── WhatsApp links ────────────────────────────────
  function updateWaLinks() {
    $$('.wa-link').forEach(a => {
      const key = a.dataset.wa || 'hello';
      a.href = waUrl(t('wa_' + key));
    });
  }

  // ── Contact ───────────────────────────────────────
  function fillContact() {
    const name = ownerName();
    $('#ownerName').textContent = name;
    $('#ownerInitials').textContent = (L(CFG.ownerName && CFG.ownerName.en ? CFG.ownerName.en : name) || 'V')
      .split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const rows = [];
    if (waNumber()) rows.push(`<li><a href="${waUrl(t('wa_hello'))}" target="_blank" rel="noopener"><i>💬</i><span dir="ltr">${esc(String(CFG.whatsapp).trim().startsWith('+') ? String(CFG.whatsapp).trim() : '+' + waNumber())}</span></a></li>`);
    if (CFG.phone) rows.push(`<li><a href="tel:${esc(String(CFG.phone).replace(/[^\d+]/g, ''))}"><i>📞</i><span dir="ltr">${esc(CFG.phone)}</span></a></li>`);
    if (L(CFG.address)) rows.push(CFG.mapUrl
      ? `<li><a href="${esc(CFG.mapUrl)}" target="_blank" rel="noopener"><i>📍</i><span>${esc(L(CFG.address))}</span></a></li>`
      : `<li><span><i>📍</i><span>${esc(L(CFG.address))}</span></span></li>`);
    if (L(CFG.hours)) rows.push(`<li><span><i>🕒</i><span>${esc(L(CFG.hours))}</span></span></li>`);
    $('#contactInfo').innerHTML = rows.join('');
    const soc = [];
    if (CFG.instagram) soc.push(`<a href="${esc(CFG.instagram)}" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>`);
    if (CFG.facebook) soc.push(`<a href="${esc(CFG.facebook)}" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M14 9V7c0-.8.5-1 1-1h2V2h-3c-3 0-4 2-4 4.5V9H8v4h2v9h4v-9h3l.5-4H14z"/></svg></a>`);
    soc.push(`<a href="${waUrl(t('wa_hello'))}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg width="18" height="18"><use href="#i-wa"/></svg></a>`);
    $('#socials').innerHTML = soc.join('');
  }

  // ── Shop ──────────────────────────────────────────
  const catOf = p => CAT_ICON[p.category] ? p.category : 'other';
  const stockState = p => (p.stock === null || p.stock === undefined || p.stock === '') ? 'ok'
    : Number(p.stock) <= 0 ? 'out' : Number(p.stock) <= 3 ? 'low' : 'ok';

  function renderCats() {
    const counts = {}; products.forEach(p => { const c = catOf(p); counts[c] = (counts[c] || 0) + 1; });
    const cats = CAT_ORDER.filter(c => counts[c]);
    if (cat !== 'all' && !counts[cat]) cat = 'all';
    $('#cats').innerHTML = [`<button class="chip ${cat === 'all' ? 'on' : ''}" data-cat="all">✨ ${t('cat_all')} <small>${products.length}</small></button>`]
      .concat(cats.map(c => `<button class="chip ${cat === c ? 'on' : ''}" data-cat="${c}">${CAT_ICON[c]} ${t('cat_' + c)} <small>${counts[c]}</small></button>`)).join('');
  }

  function filtered() {
    const qq = q.trim().toLowerCase();
    let list = products.filter(p => (cat === 'all' || catOf(p) === cat) && (!qq || (p.name || '').toLowerCase().includes(qq) || t('cat_' + catOf(p)).toLowerCase().includes(qq)));
    const byName = (a, b) => (a.name || '').localeCompare(b.name || '');
    if (sort === 'low') list.sort((a, b) => (a.priceUsd || 0) - (b.priceUsd || 0) || byName(a, b));
    else if (sort === 'high') list.sort((a, b) => (b.priceUsd || 0) - (a.priceUsd || 0) || byName(a, b));
    else list.sort(byName);
    // in-stock first, keeping the chosen order
    return list.filter(p => stockState(p) !== 'out').concat(list.filter(p => stockState(p) === 'out'));
  }

  function productCard(p, i) {
    const c = catOf(p), st = stockState(p), inCart = !!cart[p.id];
    const media = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async">` : `<span class="p-emoji">${CAT_ICON[c]}</span>`;
    const badge = st === 'out' ? `<span class="p-stock out">${t('out')}</span>` : st === 'low' ? `<span class="p-stock low">${t('low', { n: Number(p.stock) })}</span>` : '';
    const desc = String(p.description || '').trim();
    return `<article class="card product pop ${st === 'out' ? 'out' : ''}" style="animation-delay:${Math.min(i, 12) * 35}ms">
      <div class="p-media" data-open="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(p.name)}">${media}<span class="p-tag">${CAT_ICON[c]} ${t('cat_' + c)}</span>${badge}<span class="p-peek">${t('details')}</span></div>
      <div class="p-body">
        <h3 class="p-name" dir="auto" data-open="${esc(p.id)}">${esc(p.name)}</h3>
        ${desc ? `<p class="p-desc" dir="auto" data-open="${esc(p.id)}">${esc(desc)}</p>` : ''}
        <div class="p-row">
          <span class="price">${money(p.priceUsd)}</span>
          <button class="add-btn ${inCart ? 'in' : ''}" data-add="${esc(p.id)}" ${st === 'out' ? 'disabled' : ''}>
            ${inCart ? '✓ ' + t('added') : '+ ' + t('add')}
          </button>
        </div>
      </div>
    </article>`;
  }

  function renderProducts() {
    if (!loaded.products && !products.length) return; // keep skeletons
    renderCats();
    const list = filtered();
    $('#products').innerHTML = list.map(productCard).join('');
    const empty = $('#prodEmpty');
    empty.hidden = !!list.length;
    empty.textContent = products.length ? t('no_products') : t('no_products_yet');
  }

  // ── Programs ──────────────────────────────────────
  function coachesForSport(id) {
    const names = [];
    coaches.forEach(c => (c.specialties || []).forEach(sp => { if (sp.sportId === id && c.name && !names.includes(c.name)) names.push(c.name); }));
    return names;
  }
  function renderSports() {
    const el = $('#sports');
    if (!loaded.sports && !sports.length) return;
    if (!sports.length) { el.innerHTML = `<p class="empty" style="grid-column:1/-1">${t('no_sports')}</p>`; return; }
    el.innerHTML = sports.map((s, i) => {
      const cs = coachesForSport(s.id);
      const price = Number(s.price) || 0;
      const msg = t('wa_join', { s: sportName(s), p: money(price) });
      return `<article class="card sport pop" style="animation-delay:${i * 60}ms">
        <div class="s-ic">${esc(s.icon || '🏋️')}</div>
        <h3>${esc(sportName(s))}</h3>
        <p>${esc(s.description || t('sport_desc'))}</p>
        ${cs.length ? `<div class="s-coaches">${cs.map(n => `<span>🎽 ${esc(n)}</span>`).join('')}</div>` : ''}
        <div class="s-foot">
          <div class="s-price"><sup>$</sup>${price.toLocaleString('en-US')} <small>${t('per_month')}</small></div>
          <a class="join" href="${waUrl(msg)}" target="_blank" rel="noopener">${t('join')} <svg class="flip-rtl" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg></a>
        </div>
      </article>`;
    }).join('');
  }

  // ── Coaches ───────────────────────────────────────
  function renderCoaches() {
    const list = coaches.filter(c => c.name).sort((a, b) => a.name.localeCompare(b.name));
    $('#coaches').hidden = !list.length;
    $$('.nav-coaches').forEach(a => { a.hidden = !list.length; });
    if (!list.length) return;
    const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    $('#coachGrid').innerHTML = list.map((c, i) => {
      const initials = c.name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
      const specs = (c.specialties || []).filter(sp => sp.sportId || sp.sportName);
      const nSess = specs.reduce((n, sp) => n + (sp.days || []).length, 0);
      const rows = specs.map(sp => {
        const s = sports.find(x => x.id === sp.sportId);
        const nm = (lang === 'ar' && (sp.sportNameAr || s?.nameAr)) ? (sp.sportNameAr || s.nameAr) : (sp.sportName || s?.name || '');
        const days = order.filter(d => (sp.days || []).includes(d));
        const tm = sp.time ? fmtTime(sp.time) : null;
        return `<div class="co-sport">
          <div class="co-sp-top"><span>${esc(sp.icon || s?.icon || '🏋️')} ${esc(nm)}</span>${tm ? `<b dir="ltr">${tm.t} ${tm.p}</b>` : ''}</div>
          <div class="co-days">${order.map(d => `<i class="${days.includes(d) ? 'on' : ''}" title="${t('day_' + d)}">${lang === 'ar' ? { sun: 'ح', mon: 'ن', tue: 'ث', wed: 'ر', thu: 'خ', fri: 'ج', sat: 'س' }[d] : t('day_' + d).slice(0, 2)}</i>`).join('')}</div>
        </div>`;
      }).join('');
      return `<article class="card coach pop" style="animation-delay:${i * 60}ms">
        <div class="co-head">
          <div class="co-av">${esc(initials)}</div>
          <div><h3 dir="auto">${esc(c.name)}</h3><span>${nSess ? t('co_sessions', { n: nSess }) : t('co_flexible')}</span></div>
        </div>
        ${rows ? `<div class="co-sports">${rows}</div>` : ''}
        <a class="join co-book" href="${waUrl(t('wa_coach', { c: c.name }))}" target="_blank" rel="noopener"><svg width="16" height="16"><use href="#i-wa"/></svg> ${esc(t('co_book', { c: c.name.split(' ')[0] }))}</a>
      </article>`;
    }).join('');
  }

  // ── Schedule ──────────────────────────────────────
  function sessionsFor(d) {
    const out = [];
    coaches.forEach(c => (c.specialties || []).forEach(sp => {
      if ((sp.days || []).includes(d)) {
        const s = sports.find(x => x.id === sp.sportId);
        out.push({ time: sp.time || '', coach: c.name || '', icon: sp.icon || s?.icon || '🏋️',
          sport: (lang === 'ar' && (sp.sportNameAr || s?.nameAr)) ? (sp.sportNameAr || s.nameAr) : (sp.sportName || s?.name || '') });
      }
    }));
    return out.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  }
  function renderSchedule() {
    const has = DAY_KEYS.some(d => sessionsFor(d).length);
    $('#schedule').hidden = !has;
    $$('.nav-sched').forEach(a => { a.hidden = !has; });
    if (!has) return;
    const todayKey = DAY_KEYS[new Date().getDay()];
    // week starts on Monday
    const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    $('#days').innerHTML = order.map(d => {
      const n = sessionsFor(d).length;
      return `<button class="day ${d === day ? 'on' : ''} ${d === todayKey ? 'today' : ''}" data-day="${d}">
        <b>${t('day_' + d)}</b><small>${d === todayKey ? t('today') : n + ' ×'}</small></button>`;
    }).join('');
    const list = sessionsFor(day);
    $('#sessions').innerHTML = list.length ? list.map((s, i) => {
      const tm = fmtTime(s.time);
      return `<div class="session" style="animation-delay:${i * 50}ms">
        <div class="tm" dir="ltr">${tm.t}<small>${tm.p}</small></div>
        <span class="ic">${esc(s.icon)}</span>
        <div class="info"><b>${esc(s.sport)}</b><span>${esc(t('with_coach', { c: s.coach }))}</span></div>
      </div>`;
    }).join('') : `<div class="no-sess">${t('no_sessions')}</div>`;
  }

  // ── Hero live card & counters ─────────────────────
  function renderHero() {
    const todayKey = DAY_KEYS[new Date().getDay()];
    const sess = sessionsFor(todayKey).slice(0, 2);
    const feat = products.filter(p => stockState(p) !== 'out').sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0)).slice(0, 4 - sess.length);
    const rows = sess.map(s => {
      const tm = fmtTime(s.time);
      return `<div class="hc-row"><span class="ic">${esc(s.icon)}</span><span class="nm">${esc(s.sport)}<small>${esc(t('with_coach', { c: s.coach }))}</small></span><span class="pr" dir="ltr">${tm.t} ${tm.p}</span></div>`;
    }).concat(feat.map(p => `<div class="hc-row"><span class="ic">${p.image ? `<img src="${esc(p.image)}" alt="">` : CAT_ICON[catOf(p)]}</span><span class="nm">${esc(p.name)}<small>${t('cat_' + catOf(p))}</small></span><span class="pr">${money(p.priceUsd)}</span></div>`));
    if (rows.length) $('#heroToday').innerHTML = rows.join('');
    $('.hc-top span').textContent = sess.length ? t('hc_title') : t('hc_featured');
    countTo('products', products.length); countTo('sports', sports.length); countTo('coaches', coaches.length);
  }
  function countTo(key, n) {
    const el = document.querySelector(`[data-count="${key}"]`); if (!el) return;
    const from = Number(el.dataset.v || 0); if (from === n) return;
    el.dataset.v = n;
    const t0 = performance.now(), dur = 900;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (n - from) * e) + (k === 1 && n > 0 ? '+' : '');
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ── Diet ──────────────────────────────────────────
  function renderDiet() {
    const g = GOALS[goal];
    $$('#goalTabs button').forEach(b => b.classList.toggle('on', b.dataset.goal === goal));
    const colors = ['var(--accent)', '#2ECC71', '#3498DB'];
    $('#macros').innerHTML = `<div class="kcal"><b dir="ltr">${g.kcal}</b><span>kcal · ${t('kcal_lbl')}</span></div>` +
      ['protein', 'carbs', 'fats'].map((k, i) => `<div class="macro"><div class="lbl">${t(k)}<span>${g.m[i]}%</span></div><div class="bar"><i style="background:${colors[i]}" data-w="${g.m[i]}"></i></div></div>`).join('');
    $('#plate').innerHTML = g.meals.map((m, i) => `<div class="meal" style="animation-delay:${i * 70}ms"><div class="mh"><i>${m[0]}</i>${esc(L(m[1]))}<small dir="ltr">${m[2]}</small></div><p>${esc(L(m[3]))}</p></div>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('#macros .bar i').forEach(b => { b.style.width = b.dataset.w + '%'; })));
  }

  // ── Order list (cart) ─────────────────────────────
  function saveCart() { store(LS.cart, cart); updateCartBadge(); }
  function updateCartBadge() {
    const n = Object.values(cart).reduce((a, b) => a + b, 0);
    const el = $('#cartCount'); el.hidden = !n; el.textContent = n;
  }
  function addToCart(id, quiet) {
    const p = products.find(x => x.id === id); if (!p || stockState(p) === 'out') return;
    cart[id] = (cart[id] || 0) + 1; saveCart();
    const el = $('#cartCount'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    if (!quiet) toast(t('added_toast', { p: p.name }));
    $$(`[data-add="${CSS.escape(id)}"]`).forEach(b => { b.classList.add('in'); b.textContent = '✓ ' + t('added'); });
    if (document.body.classList.contains('cart-open')) renderCart();
  }
  function changeQty(id, d) {
    cart[id] = (cart[id] || 0) + d;
    if (cart[id] <= 0) delete cart[id];
    saveCart(); renderCart(); renderProducts();
  }
  function renderCart() {
    const items = Object.keys(cart).map(id => ({ p: products.find(x => x.id === id), q: cart[id] })).filter(x => x.p);
    const body = $('#cartBody');
    if (!items.length) {
      body.innerHTML = `<div class="cart-empty"><i>🛍️</i>${t('cart_empty')}</div>`;
    } else {
      body.innerHTML = items.map(({ p, q }) => `<div class="ci">
        <span class="th">${p.image ? `<img src="${esc(p.image)}" alt="">` : CAT_ICON[catOf(p)]}</span>
        <span class="nm">${esc(p.name)}<small>${money((p.priceUsd || 0) * q)}</small></span>
        <span class="qty"><button data-qty="${esc(p.id)}" data-d="-1">−</button><span>${q}</span><button data-qty="${esc(p.id)}" data-d="1">+</button></span>
      </div>`).join('');
    }
    const total = items.reduce((s, { p, q }) => s + (p.priceUsd || 0) * q, 0);
    $('#cartTotal').textContent = money(total);
    const lines = items.map(({ p, q }) => `• ${q} × ${p.name} — ${money((p.priceUsd || 0) * q)}`);
    const msg = `${t('wa_order')}\n${lines.join('\n')}\n\n${t('wa_total')}: ${money(total)}`;
    const send = $('#cartSend');
    send.href = items.length ? waUrl(msg) : '#';
    send.style.opacity = items.length ? '' : '.5';
    send.style.pointerEvents = items.length ? '' : 'none';
  }
  function openCart() { renderCart(); document.body.classList.add('cart-open'); }
  function closeCart() { document.body.classList.remove('cart-open'); }
  function clearCart() { cart = {}; saveCart(); renderCart(); renderProducts(); }

  // ── Product details window ─────────────────────
  let pmId = null, pmQty = 1;
  function openProduct(id) {
    if (!products.find(x => x.id === id)) return;
    pmId = id; pmQty = 1; renderProductModal();
    document.body.classList.add('pm-open');
    setTimeout(() => { const c = $('#pm [data-pm-close]'); if (c) c.focus({ preventScroll: true }); }, 50);
  }
  function closeProduct() { document.body.classList.remove('pm-open'); }
  function renderProductModal() {
    const p = products.find(x => x.id === pmId); if (!p) { closeProduct(); return; }
    const c = catOf(p), st = stockState(p), desc = String(p.description || '').trim();
    const total = money((p.priceUsd || 0) * pmQty);
    const stock = st === 'out' ? `<span class="pm-st out">● ${t('out')}</span>` : st === 'low' ? `<span class="pm-st low">● ${t('low', { n: Number(p.stock) })}</span>` : `<span class="pm-st ok">● ${t('in_stock')}</span>`;
    $('#pmBox').innerHTML = `
      <button class="tool-btn pm-x" data-pm-close aria-label="Close">✕</button>
      <div class="pm-media">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : `<span class="p-emoji">${CAT_ICON[c]}</span>`}</div>
      <div class="pm-info">
        <span class="p-tag pm-tag">${CAT_ICON[c]} ${t('cat_' + c)}</span>
        <h3 id="pmTitle" dir="auto">${esc(p.name)}</h3>
        <div class="pm-price"><span class="price">${money(p.priceUsd)}</span>${stock}</div>
        <div class="pm-desc ${desc ? '' : 'empty'}" dir="auto">${esc(desc || t('no_desc'))}</div>
        ${st === 'out' ? '' : `
        <div class="pm-actions">
          <span class="qty pm-qty"><button data-pm-q="-1" aria-label="-">−</button><span>${pmQty}</span><button data-pm-q="1" aria-label="+">+</button></span>
          <button class="btn btn-primary pm-add" data-pm-add>+ ${t('add_list')} · <bdi dir="ltr">${total}</bdi></button>
        </div>`}
        <a class="btn btn-wa wide" target="_blank" rel="noopener" href="${waUrl(st === 'out' ? t('wa_hello') + ' ' + p.name : t('wa_one', { q: pmQty, p: p.name, t: total }))}">
          <svg width="18" height="18"><use href="#i-wa"/></svg><span>${st === 'out' ? t('cta_wa') : t('order_now')}</span></a>
      </div>`;
  }

  function renderAll() { if (document.body.classList.contains('pm-open')) renderProductModal(); renderProducts(); renderSports(); renderCoaches(); renderSchedule(); renderHero(); renderDiet(); updateCartBadge(); }

  // ── Data (Firestore, read-only, live) ─────────────
  function initData() {
    if (typeof firebase === 'undefined' || typeof FIREBASE_CONFIG === 'undefined') { showNote('offline_note'); return; }
    // A separately named app keeps this site's offline cache apart from the admin app's
    const app = firebase.initializeApp(FIREBASE_CONFIG, 'venus-public-site');
    const db = app.firestore();
    // Offline cache → returning visitors see the catalog instantly, even on a weak line
    db.enablePersistence({ synchronizeTabs: true }).catch(() => {});

    const watch = (col, key, map) => db.collection(col).onSnapshot({ includeMetadataChanges: true }, snap => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      if (!snap.metadata.fromCache || list.length || loaded[key]) {
        map(list); loaded[key] = true; renderAll();
      }
      if (key === 'products') showNote(snap.metadata.fromCache && list.length ? 'offline_note' : null);
    }, err => {
      console.warn(col, err && err.code);
      loaded[key] = true; renderAll();
      if (key === 'products') showNote(err && err.code === 'permission-denied' ? 'denied_note' : 'offline_note');
    });

    watch('products', 'products', l => {
      products = l.filter(p => p.online !== false); // "Online" unticked in the admin app → not shown to customers
      Object.keys(cart).forEach(id => { if (!products.find(p => p.id === id)) delete cart[id]; });
      updateCartBadge();
    });
    watch('sports', 'sports', l => { sports = l.sort((a, b) => (a.name || '').localeCompare(b.name || '')); });
    watch('public_coaches', 'coaches', l => { coaches = l; });

    // Contact info from the admin app (Settings → Gym Info) — overrides site-config.js when filled
    db.collection('public_site').doc('info').onSnapshot(d => {
      const g = d.exists ? d.data() : {};
      if (String(g.whatsapp || '').replace(/\D/g, '')) CFG.whatsapp = g.whatsapp;
      if (String(g.phone || '').trim()) CFG.phone = g.phone;
      if (String(g.address || '').trim()) CFG.address = g.address;
      fillContact(); updateWaLinks(); renderAll();
    }, err => console.warn('public_site', err && err.code));

    // On a very slow line, replace skeletons with a friendly message after a while
    setTimeout(() => { ['products', 'sports'].forEach(k => { if (!loaded[k]) { loaded[k] = true; } }); renderAll(); }, 15000);
  }
  function showNote(key) { const n = $('#dataNote'); n.hidden = !key; if (key) n.textContent = t(key); }

  // ── UI wiring ─────────────────────────────────────
  function bind() {
    $('#q').addEventListener('input', e => { q = e.target.value; renderProducts(); });
    $('#sort').addEventListener('change', e => { sort = e.target.value; renderProducts(); });
    $('#cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; renderProducts(); });
    $('#products').addEventListener('click', e => {
      const b = e.target.closest('[data-add]'); if (b) { addToCart(b.dataset.add); return; }
      const o = e.target.closest('[data-open]'); if (o) openProduct(o.dataset.open);
    });
    $('#products').addEventListener('keydown', e => { const o = e.target.closest('[data-open]'); if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openProduct(o.dataset.open); } });
    $('#pm').addEventListener('click', e => {
      if (e.target.id === 'pm' || e.target.closest('[data-pm-close]')) closeProduct();
      const d = e.target.closest('[data-pm-q]'); if (d) { pmQty = Math.max(1, Math.min(99, pmQty + Number(d.dataset.pmQ))); renderProductModal(); }
      if (e.target.closest('[data-pm-add]')) { for (let k = 0; k < pmQty; k++) addToCart(pmId, k < pmQty - 1); closeProduct(); }
    });
    $('#cartBody').addEventListener('click', e => { const b = e.target.closest('[data-qty]'); if (b) changeQty(b.dataset.qty, Number(b.dataset.d)); });
    $('#days').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; day = b.dataset.day; renderSchedule(); });
    $('#goalTabs').addEventListener('click', e => { const b = e.target.closest('[data-goal]'); if (!b) return; goal = b.dataset.goal; renderDiet(); });
    $$('[data-theme-pick]').forEach(b => b.addEventListener('click', () => { setTheme(b.dataset.themePick); $('#themeMenu').classList.remove('open'); }));
    document.addEventListener('click', e => {
      if (!e.target.closest('.theme-wrap')) $('#themeMenu').classList.remove('open');
      if (e.target.closest('.nav a')) document.body.classList.remove('menu-open');
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeProduct(); $('#themeMenu').classList.remove('open'); document.body.classList.remove('menu-open'); } });

    // header background on scroll
    const hdr = $('#hdr');
    const onScroll = () => hdr.classList.toggle('solid', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // reveal on scroll
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12 });
    $$('.reveal').forEach(el => io.observe(el));

    // active nav link
    const links = $$('.nav a');
    const so = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    ['shop', 'programs', 'coaches', 'schedule', 'diet', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) so.observe(s); });

    $('#yr').textContent = new Date().getFullYear();
  }

  function init() {
    lang = read(LS.lang, 'en') === 'ar' ? 'ar' : 'en';
    try { cart = JSON.parse(read(LS.cart, '{}')) || {}; } catch (_) { cart = {}; }
    setTheme(read(LS.theme, CFG.defaultTheme || 'gold'));
    bind();
    applyLang();
    initData();
  }

  document.addEventListener('DOMContentLoaded', init);
  return { toggleLang, toggleThemeMenu, toggleMenu, openCart, closeCart, clearCart };
})();
