/* ЖАҢА ҚАДАМ - App */
(() => {
  'use strict';

  // ---------- Utilities ----------
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch { return fallback; }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  };
  const todayISO = () => {
    const d = new Date();
    const off = d.getTimezoneOffset();
    const local = new Date(d.getTime() - off * 60000);
    return local.toISOString().slice(0, 10);
  };
  const fmtDate = (iso) => {
    if (!iso) return '';
    const [y,m,d] = iso.split('-');
    return `${d}.${m}.${y}`;
  };
  const dayNameShort = (date) => ['Жс','Дс','Сс','Ср','Бс','Жм','Сб'][date.getDay()];
  const uid = () => 'id_' + Math.random().toString(36).slice(2, 10);
  const escapeHtml = (str = '') => String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

  // ---------- Settings ----------
  const settings = store.get('jk_settings', { sound: false, reduceMotion: false });
  const saveSettings = () => store.set('jk_settings', settings);
  function applySettings() {
    document.body.classList.toggle('reduce-motion', !!settings.reduceMotion);
    const soundBtn = $('#soundToggle');
    const soundBtn2 = $('#soundToggle2');
    const motion = $('#motionToggle');
    if (soundBtn) {
      soundBtn.classList.toggle('on', settings.sound);
      soundBtn.setAttribute('aria-pressed', String(settings.sound));
      $('#soundToggleIcon').textContent = settings.sound ? '🔊' : '🔇';
      $('#soundToggleText').textContent = settings.sound ? 'Дыбыс қосулы' : 'Дыбыс өшірулі';
    }
    if (soundBtn2) soundBtn2.checked = !!settings.sound;
    if (motion) motion.checked = !!settings.reduceMotion;
  }

  function speak(text) {
    if (!settings.sound) return;
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'kk-KZ'; // may fallback; still useful
    u.rate = 0.9;
    // try to pick a Kazakh/Russian voice fallback if available
    const voices = window.speechSynthesis.getVoices();
    const pick = voices.find(v => /kk|kazakh/i.test(v.lang)) || voices.find(v => /ru/i.test(v.lang)) || null;
    if (pick) u.voice = pick;
    window.speechSynthesis.speak(u);
  }

  // ---------- Navigation ----------
  const pages = $$('.page');
  const navLinks = $$('.nav-link[data-route]');
  const routeButtons = $$('[data-route]');

  function showPage(route, opts = {}) {
    pages.forEach(p => p.classList.toggle('active', p.id === `page-${route}`));
    navLinks.forEach(l => l.classList.toggle('active', l.dataset.route === route));
    // close mobile menu
    $('#mainNav').classList.remove('open');
    $('#menuToggle').setAttribute('aria-expanded', 'false');
    // close fab panel
    closeFab();
    if (!opts.noScroll) window.scrollTo({ top: 0, behavior: settings.reduceMotion ? 'auto' : 'smooth' });
    if (opts.updateHash !== false) location.hash = '#' + route;
    // page-specific refreshes
    if (route === 'daily') { renderDaily(); renderWeekChart(); }
    if (route === 'home') refreshHomeProgress();
  }

  routeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const route = btn.dataset.route;
      if (route) showPage(route);
    });
  });

  window.addEventListener('hashchange', () => {
    const route = (location.hash || '#home').replace('#','');
    const exists = $(`#page-${route}`);
    showPage(exists ? route : 'home', { updateHash: false, noScroll: true });
  });

  // mobile menu
  $('#menuToggle').addEventListener('click', () => {
    const nav = $('#mainNav');
    const open = nav.classList.toggle('open');
    $('#menuToggle').setAttribute('aria-expanded', String(open));
  });

  // ---------- FAB ----------
  const fab = $('#aiylaFab');
  const fabPanel = $('#aiylaFabPanel');
  function openFab() { fabPanel.classList.add('open'); fab.setAttribute('aria-expanded', 'true'); fabPanel.setAttribute('aria-hidden','false'); }
  function closeFab() { fabPanel.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); fabPanel.setAttribute('aria-hidden','true'); }
  fab.addEventListener('click', () => fabPanel.classList.contains('open') ? closeFab() : openFab());
  $('#aiylaFabClose').addEventListener('click', closeFab);
  document.addEventListener('click', (e) => {
    if (!$('#aiylaFabWrap').contains(e.target)) closeFab();
  });

  const motivationQuotes = [
    'Сіз жалғыз емессіз.',
    'Әр баланың даму қарқыны әртүрлі.',
    'Сіз жасап жүрген әрбір кішкентай әрекет маңызды.',
    'Өзіңізге де қамқор болуды ұмытпаңыз.',
    'Бүгінгі кішкентай қадам — ертеңгі үлкен жетістік.',
    'Сіз балаңызға ең керекті адамсыз.',
    'Мінсіз ата-ана жоқ, бірақ қамқор ата-ана бар — ол сіз.'
  ];
  function randomQuote() { return motivationQuotes[Math.floor(Math.random() * motivationQuotes.length)]; }
  $('#fabMotivate').addEventListener('click', () => {
    const q = randomQuote();
    $('#fabMotivateText').textContent = q;
    speak(q);
  });
  $('#nextQuoteBtn').addEventListener('click', () => {
    const q = randomQuote();
    $('#motivationQuote').textContent = '«' + q.replace(/[«»]/g,'') + '»';
    speak(q);
  });

  // hero greet
  $('#aiylaGreetBtn').addEventListener('click', () => {
    const text = 'Сәлеметсіз бе! Мен Аяла боламын. Балаңыздың дамуына бірге қолдау көрсетейік!';
    $('#aiylaHeroText').textContent = '«' + text + '»';
    speak(text);
    const btn = $('#aiylaGreetBtn');
    btn.textContent = 'Рахмет, Аяла! 💚';
    setTimeout(() => { btn.textContent = 'Аяламен амандасу'; }, 2500);
  });
  // ---------- Section 2: Understand ----------
  const understandData = {
    intellect: {
      title: 'Зияттық даму ерекшелігі',
      lead: 'Зияттық даму ерекшелігі бар бала жаңа ақпаратты баяуырақ меңгеруі мүмкін, бірақ дұрыс қолдау мен қайталау арқылы көптеген дағдыларды игере алады.',
      blocks: [
        { h: 'Жеке ерекшеліктері', list: ['Жаңа білімді меңгеру қарқыны баяуырақ болады.', 'Назарды ұзақ ұстап тұру қиындауы мүмкін.', 'Қарапайым нұсқаулықты жақсы түсінеді, күрделі нұсқау қиын болады.', 'Дағдыны меңгеру үшін көп қайталау керек.'] },
        { h: 'Қандай қолдау керек', list: ['Қысқа, нақты және бір қадамды тапсырма.', 'Көрнекілік: сурет, зат, карточка.', 'Күн тәртібінің тұрақтылығы.', 'Сәтті қадамды бірден мақтау.'] },
        { h: 'Ата-ананың рөлі', list: ['Сабырлы қарым-қатынас пен тұрақты қолдау.', 'Баланы басқа балалармен салыстырмау.', 'Кішкентай жетістікті байқау және мақтау.', 'Күнделікті дағдыны бірге қайталау.'] },
        { h: 'Үйде көмектесу жолдары', list: ['Күнделікті істерді бір ретпен үйретіңіз (киіну, жуыну).', '«Алдымен — сосын» құрылымын қолданыңыз.', 'Ойын арқылы санау, түстерді, заттарды үйретіңіз.', 'Тапсырманы 2–3 бөлікке бөліңіз.'] },
        { h: 'Маманның кеңесі', full: true, text: 'Арнайы педагог пен дефектолог баланың күшті жағын анықтап, жеке даму жоспарын құрады. Үйде де сол жоспардың шағын қадамдарын қайталау тиімді. Егер бала тапсырманы орындай алмаса, оны жеңілдету — дұрыс шешім.' }
      ]
    },
    autism: {
      title: 'Аутизм спектрінің ерекшелігі',
      lead: 'Аутизм спектрі бар баланың қарым-қатынас, мінез-құлық және сезімдік қабылдау ерекшеліктері болуы мүмкін. Түсінікті құрылым және болжамды орта балаға қауіпсіздік сезімін береді.',
      blocks: [
        { h: 'Жеке ерекшеліктері', list: ['Көзге қарау, қарым-қатынас жасау ерекшеленуі мүмкін.', 'Бір іс-әрекетті қайталау, белгілі тәртіпке сүйену.', 'Дыбысқа, жарыққа, жанасуға сезімталдық.', 'Сөзді түсіну немесе қолдануда қиындық болуы мүмкін.'] },
        { h: 'Қандай қолдау керек', list: ['Күн тәртібінің нақтылығы мен тұрақтылығы.', 'Алдын ала ескерту (жаңа жағдайға дайындық).', 'Визуалды кесте, карточка, суретті нұсқаулық.', 'Сенсорлық артық жүктемені азайту.'] },
        { h: 'Ата-ананың рөлі', list: ['Баланың сигналын байқап, себепті түсінуге тырысу.', 'Тыныш, қысқа сөйлем қолдану.', 'Баланың қызығушылығы арқылы байланыс орнату.', 'Өзгерісті біртіндеп енгізу.'] },
        { h: 'Үйде көмектесу жолдары', list: ['Күнді суретті кестемен көрсетіңіз.', 'Өзгеріс алдында: «5 минуттан кейін ...» деп ескертіңіз.', 'Баламен қатар отырып, оның ойынын қайталаңыз.', 'Тыныш бұрыш дайындаңыз (жастық, сүйікті зат).'] },
        { h: 'Маманның кеңесі', full: true, text: 'Педагог-психолог пен арнайы педагог мінез-құлықтың себебін анықтауға, баламен қарым-қатынас орнатуға көмектеседі. Ерте қолдау көрсету баланың дағдыларын дамытуға үлкен ықпал етеді. Ата-ананың сабырлы қатысуы — ең күшті ресурс.' }
      ]
    },
    speech: {
      title: 'Сөйлеу тілінің бұзылысы',
      lead: 'Сөйлеу тілінің бұзылысы дыбысты айтуға, сөздік қорға немесе сөйлем құрауға әсер етуі мүмкін. Күнделікті жылы сөйлесу және арнай жаттығу сөйлеудің дамуына көмектеседі.',
      blocks: [
        { h: 'Жеке ерекшеліктері', list: ['Кейбір дыбыстарды дұрыс айтпау.', 'Сөз қорының аздығы немесе сөйлем құру қиындығы.', 'Өз ойын айтуда қиналу.', 'Басқаның сөзін түсінуде қиындық болуы мүмкін.'] },
        { h: 'Қандай қолдау керек', list: ['Артикуляциялық және тыныс алу жаттығулары.', 'Күнделікті сөйлеу тәжірибесі (ойын, сурет).', 'Жай, қысқа сөйлем үлгісі.', 'Маманның түзету сабағын үйде қолдау.'] },
        { h: 'Ата-ананың рөлі', list: ['Баланы түзетіп қорқытпай, дұрыс үлгіні қайталап беру.', 'Баланы тыңдап, асықтырмау.', 'Күнделікті заттарды атап сөйлесу.', 'Жетістігін мақтап, сөйлеуге ынталандыру.'] },
        { h: 'Үйде көмектесу жолдары', list: ['Айна алдында артикуляциялық жаттығу жасаңыз.', 'Сурет бойынша 2–3 сөзбен әңгімелеңіз.', 'Ым мен сөзді бірге қолданыңыз.', '«Бұл не?», «Кім?» сияқты қарапайым сұрақ қойыңыз.'] },
        { h: 'Маманның кеңесі', full: true, text: 'Логопед баланың сөйлеу ерекшелігін бағалап, жеке жаттығу жоспарын береді. Үйде күнделікті 5–10 минуттық жаттығу — сабақтағы жұмысты бекітудің ең тиімді жолы. Баланы мазақ етуден қорғау да маңызды.' }
      ]
    },
    hearing: {
      title: 'Есту қабілетінің ерекшелігі',
      lead: 'Есту ерекшелігі бар балаға ақпаратты көру және ым арқылы беру, назарын аудару және қарым-қатынасқа қосымша тәсілдер көмектеседі.',
      blocks: [
        { h: 'Жеке ерекшеліктері', list: ['Дауысты немесе сөйлеуді естуде қиындық.', 'Сөйлеудің кешігіп дамуы мүмкін.', 'Атын атағанда бірден жауап бермеуі.', 'Бет әлпетіне, ымға көбірек сүйену.'] },
        { h: 'Қандай қолдау керек', list: ['Көрнекі қолдау: сурет, карточка, ым.', 'Бетке қарап, анық сөйлеу.', 'Шуды азайту, тыныш орта.', 'Қажет болса есту аппаратын тұрақты қолдану.'] },
        { h: 'Ата-ананың рөлі', list: ['Баланың назарын алып барып сөйлеу.', 'Қысқа сөйлем және ым қолдану.', 'Үйде қауіпсіздік белгісін үйрету (қол бұлғау, көз байланыс).', 'Маман ұсынымын орындау.'] },
        { h: 'Үйде көмектесу жолдары', list: ['Сөйлер алдында баланың көзін қаратыңыз.', 'Затты көрсетіп, атын қайталаңыз.', 'Күнделікті ымдарды қолданыңыз (бер, кел, тамақ, су).', 'Суретті кітаптарды бірге қарап, көрсетіп әңгімелеңіз.'] },
        { h: 'Маманның кеңесі', full: true, text: 'Сурдопедагог және оториноларинголог маманымен жұмыс маңызды. Есту құралдарын тексеріп тұру, үйде көрнекі қарым-қатынас тәсілдерін тұрақты қолдану баланың дамуын жақсы қолдайды.' }
      ]
    },
    vision: {
      title: 'Көру қабілетінің ерекшелігі',
      lead: 'Көру ерекшелігі бар балаға қоршаған ортаны қауіпсіз ету, заттарды тактильді және дыбыстық түрде таныстыру, нақты сөзбен сипаттау көмектеседі.',
      blocks: [
        { h: 'Жеке ерекшеліктері', list: ['Заттарды көру, ажыратуда қиындық.', 'Кеңістікте бағдарлауда қиналу.', 'Ұсақ детальды байқамау.', 'Жарыққа немесе контрастқа тәуелділік.'] },
        { h: 'Қандай қолдау керек', list: ['Жарық жеткілікті, бірақ көзді ауыртпайтын орта.', 'Үлкен, контрастты суреттер мен қаріптер.', 'Заттардың тұрақты орны.', 'Қауіпсіз, ашық кеңістік.'] },
        { h: 'Ата-ананың рөлі', list: ['Затты сөзбен сипаттау («оң жақта орындық тұр»).', 'Баланың өздігінен қозғалуына қауіпсіз мүмкіндік беру.', 'Үй заттарының орнын тұрақты сақтау.', 'Көзге жүктемені реттеу, үзіліс жасау.'] },
        { h: 'Үйде көмектесу жолдары', list: ['Ойыншықтарды контрастты жәшіктерге салыңыз.', 'Тактильді ойындар: әртүрлі фактураны сипау, тану.', 'Қауіпті бұрыштарды жұмсартып, жолды бос ұстаңыз.', 'Үлкен пішінді пазл, қою түсті карточка қолданыңыз.'] },
        { h: 'Маманның кеңесі', full: true, text: 'Тифлопедагог баланың көру мүмкіндігіне сай оқыту тәсілдерін ұсынады. Офтальмолог бақылауында болу маңызды. Үйде қарапайым, бірақ тұрақты бейімдеу шаралары баланың өзіне сенімділігін арттырады.' }
      ]
    },
    motor: {
      title: 'Тірек-қимыл аппаратының бұзылысы',
      lead: 'Қозғалыс ерекшелігі бар балаға қауіпсіз орта, жаттығуды дозалап орындау және өздігінен әрекет етуге қолайлы жағдай жасау қажет.',
      blocks: [
        { h: 'Жеке ерекшеліктері', list: ['Қимыл координациясы мен тепе-теңдікте қиындық.', 'Ұсақ моторика әрекеттерін орындау қиындығы.', 'Ұзақ отыру немесе қозғалу кезінде шаршау.', 'Кейбір тұрмыстық әрекеттерге көмек қажет болуы.'] },
        { h: 'Қандай қолдау керек', list: ['Қауіпсіз, кедергісіз кеңістік.', 'Ыңғайлы жиһаз және ұстағыштар.', 'Қысқа, бірақ жиі жаттығу.', 'Арнайы құралдарды қажетіне қарай бейімдеу.'] },
        { h: 'Ата-ананың рөлі', list: ['Баланы асықтырмай, уақыт беру.', 'Өздігінен жасауға мүмкіндік беру, қажет жерде ғана көмектесу.', 'Жаттығуды ойын түрінде ұсыну.', 'Шаршау белгісін байқап, үзіліс жасау.'] },
        { h: 'Үйде көмектесу жолдары', list: ['Допты домалату, үлкен заттарды ұстау-жинау.', 'Саусақ гимнастикасын күнделікті 3–5 минут жасау.', 'Киім киюге ыңғайлы, жеңіл киім таңдау.', 'Қол жуғанда, тамақтанғанда тұрақты бір реттілік қолдану.'] },
        { h: 'Маманның кеңесі', full: true, text: 'Реабилитолог және физиотерапевт жаттығуларды баланың жағдайына қарай бейімдейді. Ең басты ереже — ауыртпалықсыз, көңіл күйді бұзбай, аз-аздан және тұрақты орындау. Ауру немесе қатты шаршау болса, жаттығуды тоқтатыңыз.' }
      ]
    },
    complex: {
      title: 'Күрделі даму ерекшелігі',
      lead: 'Күрделі даму ерекшелігі бар балада бірнеше саланың қиындығы қатар кездесуі мүмкін. Мұндай жағдайда ата-ана мен мамандардың бірлескен, тұрақты қолдауы өте маңызды.',
      blocks: [
        { h: 'Жеке ерекшеліктері', list: ['Бірнеше даму саласында қиындықтың болуы.', 'Қарым-қатынас пен түсінуде қосымша қолдау қажет.', 'Дағдыны меңгеру уақыты ұзағырақ.', 'Күнделікті тіршілікте ересек көмегі көбірек керек.'] },
        { h: 'Қандай қолдау керек', list: ['Жеке бейімделген қарапайым мақсаттар.', 'Бірнеше маманның үйлескен жұмысы.', 'Көрнекі, тактильді және қайталауға негізделген оқыту.', 'Балаға қауіпсіз, тыныш әрі болжамды орта.'] },
        { h: 'Ата-ананың рөлі', list: ['Баланың кішкентай жетістігін байқап отыру.', 'Мамандармен байланыста болу.', 'Күнделікті үй жағдайында дағдыны қайталау.', 'Өзінің де эмоционалдық күйіне көңіл бөлу.'] },
        { h: 'Үйде көмектесу жолдары', list: ['Бір әрекетті бірнеше күн бойы қайталаңыз.', 'Баланы уәждеу үшін сүйікті зат/ойынды қолданыңыз.', 'Сөйлеуді ым, сурет, затпен сүйемелдеңіз.', 'Күн тәртібін тұрақты ұстаңыз.'] },
        { h: 'Маманның кеңесі', full: true, text: 'Күрделі жағдайларда арнайы педагог, логопед, психолог және реабилитолог бірге жұмыс істегені тиімді. Ата-анаға арналған нақты, қысқа үй тапсырмасы ең жақсы нәтиже береді. Сіз балаңыз үшін көп нәрсе жасап жатырсыз — өзіңізді де қолдауды ұмытпаңыз.' }
      ]
    }
  };

  let activeUnderstand = 'intellect';
  function renderUnderstand(key) {
    if (key !== undefined) activeUnderstand = key;
    const root = $('#understandAccordion');
    if (!root) return;

    root.innerHTML = Object.entries(understandData).map(([id, d]) => {
      const open = id === activeUnderstand;
      const blocksHtml = d.blocks.map(b => `
        <div class="info-block ${b.full ? 'full' : ''}">
          <h4>${b.full ? '🩺' : '•'} ${escapeHtml(b.h)}</h4>
          ${b.list ? `<ul>${b.list.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : `<p>${escapeHtml(b.text)}</p>`}
        </div>
      `).join('');

      return `
        <div class="understand-item ${open ? 'open' : ''}" data-understand-item="${id}">
          <button class="understand-head" data-understand="${id}" aria-expanded="${open ? 'true' : 'false'}">
            <span class="understand-name">${escapeHtml(d.title)}</span>
            <span class="understand-chevron" aria-hidden="true">${open ? '−' : '+'}</span>
          </button>
          <div class="understand-body" ${open ? '' : 'hidden'}>
            <div class="understand-body-inner">
              <p class="info-lead">${escapeHtml(d.lead)}</p>
              <div class="info-grid">${blocksHtml}</div>
            </div>
          </div>
        </div>`;
    }).join('');

    $$('.understand-head[data-understand]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.understand;
        activeUnderstand = activeUnderstand === id ? null : id;
        renderUnderstand();
        if (activeUnderstand) {
          const el = root.querySelector(`[data-understand-item="${activeUnderstand}"]`);
          if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });
    });
  }
  // ---------- Section 3: Home exercises ----------
  const exercises = [
    { id:'ex1', cat:'fine', catLabel:'Ұсақ моторика', level:'Жеңіл', levelClass:'easy', icon:'🫘', title:'Моншақ тізу', goal:'Саусақ қимылын және көз-қол үйлесімін дамыту.', tools:'Жіп/бау, ірі моншақтар немесе макарон.', steps:['Моншақты үстелге қойыңыз.','Жіпті балаға ұстатыңыз.','Бірінші моншақты бірге өткізіңіз.','Қалғанын бала өзі тізсін, қажет болса көмектесіңіз.'] },
    { id:'ex2', cat:'fine', catLabel:'Ұсақ моторика', level:'Жеңіл', levelClass:'easy', icon:'🧻', title:'Қағаз жырту', goal:'Саусақ бұлшықетін күшейту, сезімталдықты дамыту.', tools:'Түрлі-түсті қағаз, ыдыс.', steps:['Қағазды жолаққа қиып дайындаңыз.','Баладан ұсақ бөліктерге жыртуын сұраңыз.','Жыртылған қағазды ыдысқа жинаңыз.','Кейін олармен коллаж жасауға болады.'] },
    { id:'ex3', cat:'gross', catLabel:'Ірі моторика', level:'Жеңіл', levelClass:'easy', icon:'⚽', title:'Допты домалату', goal:'Үлкен бұлшықетті, координацияны дамыту.', tools:'Жұмсақ доп.', steps:['Еденге қарама-қарсы отырыңыз.','Допты балаға қарай домалатыңыз.','Бала тоқтатып, қайта домалатсын.','Баяу бастап, кейін арақашықтықты үлкейтіңіз.'] },
    { id:'ex4', cat:'cognitive', catLabel:'Таным', level:'Жеңіл', levelClass:'easy', icon:'🧺', title:'Заттарды топтастыру', goal:'Ұқсастықты байқау, ойлау қабілетін дамыту.', tools:'Ойыншықтар, қасықтар, түймелер немесе үй заттары.', steps:['Заттарды араластырып қойыңыз.','Екі себет/ыдыс дайындаңыз.','Бірінші затты бірге салып көрсетіңіз.','Балаға қалғанын өзіне топтауды ұсыныңыз.'] },
    { id:'ex5', cat:'sensory', catLabel:'Сенсорика', level:'Орташа', levelClass:'medium', icon:'✋', title:'Сезу қапшығы', goal:'Тактильді қабылдауды және сипаттауды дамыту.', tools:'Мата қапшық, ішінде таныс заттар.', steps:['Қапшыққа 3–5 зат салыңыз (доп, қасық, ойыншық).','Бала қолын салып, бір затты ұстасын.','«Бұл не?» деп сұраңыз.','Затты шығарып, дұрыс-бұрысын бірге көріңіз.'] },
    { id:'ex6', cat:'attention', catLabel:'Зейін/есте сақтау', level:'Орташа', levelClass:'medium', icon:'🃏', title:'Жұпты тап', goal:'Көру есте сақтауын және зейінді дамыту.', tools:'4–6 жұп карточка (өзіміз де жасаймыз).', steps:['Карточкаларды теріс қаратып қойыңыз.','Бала екі карточка ашады.','Егер бірдей болса — жұпты алып қояды.','Бірдей болмаса — қайта жабады және еске сақтайды.'] },
    { id:'ex7', cat:'fine', catLabel:'Ұсақ моторика', level:'Орташа', levelClass:'medium', icon:'📎', title:'Қыстырғыш ойыны', goal:'Саусақ күшін және ұстауды дамыту.', tools:'Киім қыстырғыштары, қалың картон.', steps:['Картонды шеңбер/күн тәрізді қиыңыз.','Қыстырғышты шетіне қыстыруды көрсетіңіз.','Бала қыстырғыштарды өзі қыстырсын.','Соңында «күн сәулесін» бірге санаңыз.'] },
    { id:'ex8', cat:'cognitive', catLabel:'Таным', level:'Орташа', levelClass:'medium', icon:'🧩', title:'Қарапайым пазл', goal:'Кеңістіктік ойлау және табандылық.', tools:'2–4 бөліктен тұратын пазл немесе кесілген сурет.', steps:['Алдымен тұтас суретті көрсетіңіз.','Бөліктерді 2–3 данаға бөліңіз.','Бір бөлікті дұрыс қоюды бірге жасаңыз.','Баланы толық құрауға ынталандырыңыз.'] },
    { id:'ex9', cat:'attention', catLabel:'Зейін/есте сақтау', level:'Күрделі', levelClass:'hard', icon:'🔍', title:'Не жетіспейді?', goal:'Зейінді және есте сақтауды дамыту.', tools:'3–4 таныс зат.', steps:['3 затты үстелге қойып, атаңыз.','Бала көзін жұмсын.','Бір затты жасырыңыз.','«Не жоқ?» деп сұраңыз.'] }
  ];

  let activeDevFilter = 'all';
  function renderExercises() {
    const list = activeDevFilter === 'all' ? exercises : exercises.filter(e => e.cat === activeDevFilter);
    const doneMap = store.get('jk_ex_done', {});
    $('#exerciseGrid').innerHTML = list.map(ex => {
      const done = !!doneMap[ex.id];
      return `
      <article class="exercise-card" data-cat="${ex.cat}">
        <div class="ex-top">
          <div class="ex-icon">${ex.icon}</div>
          <div class="ex-meta">
            <span class="tag tag-cat">${ex.catLabel}</span>
            <span class="tag tag-level ${ex.levelClass}">${ex.level}</span>
          </div>
        </div>
        <h4>${ex.title}</h4>
        <p class="ex-goal"><strong>Мақсаты:</strong> ${ex.goal}</p>
        <div class="ex-tools"><strong>Қажетті құралдар:</strong> ${ex.tools}</div>
        <ol class="ex-steps">
          ${ex.steps.map((s,i)=>`<li data-step="${i+1}">${escapeHtml(s)}</li>`).join('')}
        </ol>
        <div class="ex-footer">
          <button class="done-btn ${done ? 'is-done' : ''}" data-exdone="${ex.id}">
            ${done ? '✓ Орындалды' : 'Орындадым'}
          </button>
          <span class="done-badge ${done ? 'show' : ''}">${done ? 'Жарайсың!' : ''}</span>
        </div>
      </article>`;
    }).join('');

    $$('.done-btn[data-exdone]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.exdone;
        const map = store.get('jk_ex_done', {});
        map[id] = !map[id];
        store.set('jk_ex_done', map);
        renderExercises();
        if (map[id]) { addStarForAction('exercise'); burstPraise(); }
      });
    });
  }

  $$('.filter-chip[data-filter]').forEach(chip => {
    chip.addEventListener('click', () => {
      $$('.filter-chip[data-filter]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeDevFilter = chip.dataset.filter;
      renderExercises();
    });
  });

  // ---------- Interactive games ----------
  // Colors
  const colors = [
    { name: 'қызыл', value: '#E86A6A' },
    { name: 'көк', value: '#6AAFE8' },
    { name: 'сары', value: '#F2D16B' },
    { name: 'жасыл', value: '#7BC9A6' }
  ];
  let targetColor = colors[0];
  function renderColors() {
    const wrap = $('#colorOptions');
    wrap.innerHTML = colors.map(c => `<button class="color-btn" data-color="${c.name}" style="background:${c.value}" aria-label="${c.name}"></button>`).join('');
    targetColor = colors[Math.floor(Math.random()*colors.length)];
    $('#colorInstruction').innerHTML = `Таңдаңыз: <strong style="color:${targetColor.value}">${targetColor.name}</strong> түс`;
    $('#colorFeedback').textContent = '';
    $$('.color-btn', wrap).forEach(btn => btn.addEventListener('click', () => {
      const ok = btn.dataset.color === targetColor.name;
      const fb = $('#colorFeedback');
      if (ok) { fb.textContent = 'Жарайсың! Дұрыс таптың! ⭐'; fb.className = 'play-feedback'; btn.classList.add('correct'); addStarForAction('game'); setTimeout(renderColors, 1200); }
      else { fb.textContent = 'Қайталап көрейік! Дұрыс түсті таңда. 🙂'; fb.className = 'play-feedback oops'; }
    }));
  }

  // Shapes
  const shapeItems = [
    { label: 'доп', answer: 'circle' },
    { label: 'терезе', answer: 'square' },
    { label: 'үйдің шатыры', answer: 'triangle' }
  ];
  let shapeIdx = 0;
  function renderShapes() {
    const item = shapeItems[shapeIdx % shapeItems.length];
    $('#shapePrompt').textContent = item.label;
    $('#shapeFeedback').textContent = '';
    const opts = [
      { key:'circle', svg:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#A9D7F3"/></svg>' },
      { key:'square', svg:'<svg viewBox="0 0 40 40"><rect x="8" y="8" width="24" height="24" rx="4" fill="#F7C98E"/></svg>' },
      { key:'triangle', svg:'<svg viewBox="0 0 40 40"><polygon points="20,6 34,32 6,32" fill="#F4B7B2"/></svg>' }
    ];
    const wrap = $('#shapeOptions');
    wrap.innerHTML = opts.map(o => `<button class="shape-btn" data-shape="${o.key}" aria-label="${o.key}">${o.svg}</button>`).join('');
    $$('.shape-btn', wrap).forEach(btn => btn.addEventListener('click', () => {
      const ok = btn.dataset.shape === item.answer;
      const fb = $('#shapeFeedback');
      if (ok) { fb.textContent = 'Керемет! Дұрыс сәйкестендірдің!'; fb.className='play-feedback'; shapeIdx++; addStarForAction('game'); setTimeout(renderShapes, 1200); }
      else { fb.textContent = 'Жақын! Тағы байқап көр.'; fb.className='play-feedback oops'; }
    }));
  }

  // Sorting
  const sortItems = [
    { name:'алма', emoji:'🍎', basket:'fruits' },
    { name:'банан', emoji:'🍌', basket:'fruits' },
    { name:'мысық', emoji:'🐱', basket:'animals' },
    { name:'ит', emoji:'🐶', basket:'animals' },
    { name:'алмұрт', emoji:'🍐', basket:'fruits' },
    { name:'қоян', emoji:'🐰', basket:'animals' }
  ];
  let sortIdx = 0;
  function renderSort() {
    const item = sortItems[sortIdx % sortItems.length];
    $('#sortItemName').textContent = item.name;
    $('#sortItemEmoji').textContent = item.emoji;
    $('#sortFeedback').textContent = '';
  }
  $$('.basket[data-basket]').forEach(btn => btn.addEventListener('click', () => {
    const item = sortItems[sortIdx % sortItems.length];
    const ok = btn.dataset.basket === item.basket;
    const fb = $('#sortFeedback');
    if (ok) { fb.textContent = 'Дұрыс! Тамаша!'; fb.className='play-feedback'; sortIdx++; addStarForAction('game'); setTimeout(renderSort, 900); }
    else { fb.textContent = 'Басқа топқа байқап көр.'; fb.className='play-feedback oops'; }
  }));

  // Size
  const sizeQuestions = [
    { prompt:'Қайсысы үлкен? Басып көрсетіңіз', big:'🐘', small:'🐭', answer:'big' },
    { prompt:'Қайсысы кішкентай? Басып көрсетіңіз', big:'🚌', small:'🚗', answer:'small' },
    { prompt:'Қайсысы үлкен? Басып көрсетіңіз', big:'🏠', small:'🐜', answer:'big' }
  ];
  let sizeIdx = 0;
  function renderSize() {
    const q = sizeQuestions[sizeIdx % sizeQuestions.length];
    $('#sizeInstruction').textContent = q.prompt;
    const wrap = $('#sizeOptions');
    wrap.innerHTML = `
      <button class="size-btn" data-size="big" aria-label="Үлкен нұсқа">${q.big}</button>
      <button class="size-btn" data-size="small" aria-label="Кішкентай нұсқа">${q.small}</button>
    `;
    $('#sizeFeedback').textContent = '';
    $$('.size-btn', wrap).forEach(btn => btn.addEventListener('click', () => {
      const ok = btn.dataset.size === q.answer;
      const fb = $('#sizeFeedback');
      if (ok) { fb.textContent = 'Дұрыс! Жарайсың!'; fb.className='play-feedback'; sizeIdx++; addStarForAction('game'); setTimeout(renderSize, 900); }
      else { fb.textContent = 'Тағы бір рет қарап көр.'; fb.className='play-feedback oops'; }
    }));
  }

  // Matching
  function renderMatch() {
    const base = ['🐶','🐱','🐰','🦊'];
    const tiles = [...base, ...base].sort(() => Math.random() - 0.5).map((emoji, i) => ({ id:i, emoji, matched:false }));
    const grid = $('#matchGrid');
    let selected = [];
    let locked = false;
    function draw() {
      grid.innerHTML = tiles.map(t => `<button class="match-tile ${t.matched ? 'matched':''}" data-id="${t.id}" ${t.matched ? 'disabled':''}>${t.matched || selected.includes(t.id) ? t.emoji : '❔'}</button>`).join('');
      $$('.match-tile', grid).forEach(btn => btn.addEventListener('click', () => {
        if (locked) return;
        const id = Number(btn.dataset.id);
        const tile = tiles.find(x => x.id === id);
        if (!tile || tile.matched || selected.includes(id)) return;
        selected.push(id);
        draw();
        $$('.match-tile', grid).forEach(b => { if (selected.includes(Number(b.dataset.id))) b.classList.add('selected'); });
        if (selected.length === 2) {
          locked = true;
          const [a,b] = selected.map(sid => tiles.find(x=>x.id===sid));
          const fb = $('#matchFeedback');
          if (a.emoji === b.emoji) {
            a.matched = b.matched = true;
            fb.textContent = 'Жұп табылды! Керемет!'; fb.className='play-feedback';
            selected = []; locked = false; draw();
            addStarForAction('game');
            if (tiles.every(t=>t.matched)) { fb.textContent = 'Барлық жұп табылды! Сен өте байқампазсың! 🌟'; }
          } else {
            fb.textContent = 'Бірдей емес, тағы көрейік.'; fb.className='play-feedback oops';
            setTimeout(() => { selected = []; locked = false; fb.textContent=''; draw(); }, 800);
          }
        }
      }));
    }
    $('#matchFeedback').textContent = '';
    draw();
  }

  // Difference / missing item
  function renderDiff() {
    const all = ['🍎','🍌','🍇','🍓'];
    const missing = all[Math.floor(Math.random()*all.length)];
    const rowB = all.filter(x => x !== missing);
    $('#diffRowA').innerHTML = all.map(x => `<span>${x}</span>`).join('');
    $('#diffRowB').innerHTML = rowB.map(x => `<span>${x}</span>`).join('') + `<span class="missing">?</span>`;
    const picks = [...all].sort(() => Math.random()-0.5);
    $('#diffOptions').innerHTML = picks.map(x => `<button class="diff-pick" data-pick="${x}" aria-label="таңдау ${x}">${x}</button>`).join('');
    $('#diffFeedback').textContent = '';
    $$('.diff-pick', $('#diffOptions')).forEach(btn => btn.addEventListener('click', () => {
      const ok = btn.dataset.pick === missing;
      const fb = $('#diffFeedback');
      if (ok) { fb.textContent = 'Дұрыс! Сол зат жетіспейді.'; fb.className='play-feedback'; addStarForAction('game'); setTimeout(renderDiff, 1200); }
      else { fb.textContent = 'Қайта салыстырып көр.'; fb.className='play-feedback oops'; }
    }));
  }
  // ---------- Section 4: Articulation ----------
  const articItems = [
    {
      id:'smile', title:'Күлімсіреу', desc:'Ерін жымияды. Айнаға қарап күлімсіреуді үйренеміз.',
      tip:'5 рет қайтала. «Күлімсіре!» деңіз.', sound:'Күлімсіре! Аузыңды кең ашпай жыми.',
      svg: () => `
      <svg viewBox="0 0 160 160" class="artic-anim">
        <circle cx="80" cy="80" r="58" fill="#FBE3D2"/>
        <circle cx="62" cy="68" r="5" fill="#3D2A25"/><circle cx="98" cy="68" r="5" fill="#3D2A25"/>
        <circle cx="64" cy="66" r="1.8" fill="#fff"/><circle cx="100" cy="66" r="1.8" fill="#fff"/>
        <circle cx="52" cy="86" r="7" fill="#F2A9A5" opacity=".55"/><circle cx="108" cy="86" r="7" fill="#F2A9A5" opacity=".55"/>
        <path class="mouth-shape" d="M58 98 Q80 118 102 98" fill="none" stroke="#C96B6B" stroke-width="4" stroke-linecap="round"/>
        <path d="M50 55 Q60 48 70 52" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M90 52 Q100 48 110 55" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id:'elephant', title:'Пілдің тұмсығы', desc:'Ерінді алға созамыз. «Түтікше» жасаймыз.',
      tip:'5 рет. Ерінді алға созып, ұстап тұр.', sound:'Ерінді түтікше сияқты алға соз.',
      svg: () => `
      <svg viewBox="0 0 160 160" class="artic-anim">
        <circle cx="80" cy="80" r="58" fill="#FBE3D2"/>
        <circle cx="62" cy="68" r="5" fill="#3D2A25"/><circle cx="98" cy="68" r="5" fill="#3D2A25"/>
        <circle cx="64" cy="66" r="1.8" fill="#fff"/><circle cx="100" cy="66" r="1.8" fill="#fff"/>
        <circle cx="52" cy="86" r="7" fill="#F2A9A5" opacity=".55"/><circle cx="108" cy="86" r="7" fill="#F2A9A5" opacity=".55"/>
        <ellipse class="mouth-shape" cx="80" cy="104" rx="10" ry="13" fill="#D88989"/>
        <ellipse cx="80" cy="104" rx="5" ry="7" fill="#B86A6A"/>
        <path d="M50 55 Q60 48 70 52" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M90 52 Q100 48 110 55" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id:'clock', title:'Сағат', desc:'Тілді оңға-солға қозғаймыз. Ауыз ашық, ерін тыныш.',
      tip:'Оңға 5 рет, солға 5 рет.', sound:'Тілді оңға, сосын солға жылжыт. Сағат сияқты.',
      svg: () => `
      <svg viewBox="0 0 160 160" class="artic-anim">
        <circle cx="80" cy="80" r="58" fill="#FBE3D2"/>
        <circle cx="62" cy="65" r="5" fill="#3D2A25"/><circle cx="98" cy="65" r="5" fill="#3D2A25"/>
        <circle cx="64" cy="63" r="1.8" fill="#fff"/><circle cx="100" cy="63" r="1.8" fill="#fff"/>
        <circle cx="52" cy="84" r="7" fill="#F2A9A5" opacity=".55"/><circle cx="108" cy="84" r="7" fill="#F2A9A5" opacity=".55"/>
        <path d="M58 96 Q80 124 102 96 Q80 106 58 96 Z" fill="#C96B6B"/>
        <ellipse class="tongue-shape" cx="80" cy="105" rx="14" ry="8" fill="#F09A9A"/>
        <path d="M80 99 L80 112" stroke="#E08888" stroke-width="1.5"/>
        <path d="M50 52 Q60 45 70 49" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M90 49 Q100 45 110 52" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <text x="28" y="108" font-size="16" fill="#A9D7F3">←</text>
        <text x="120" y="108" font-size="16" fill="#A9D7F3">→</text>
      </svg>`
    },
    {
      id:'horse', title:'Ат шауып келеді', desc:'Тілмен «д-д-д» дыбысын шығарамыз. Тіл таңдайға тиеді.',
      tip:'Баяу бастап, сосын жылдамдатыңыз.', sound:'Тіліңді таңдайға қойып, ат сияқты дүбірлет.',
      svg: () => `
      <svg viewBox="0 0 160 160" class="artic-anim">
        <circle cx="80" cy="80" r="58" fill="#FBE3D2"/>
        <circle cx="62" cy="65" r="5" fill="#3D2A25"/><circle cx="98" cy="65" r="5" fill="#3D2A25"/>
        <circle cx="64" cy="63" r="1.8" fill="#fff"/><circle cx="100" cy="63" r="1.8" fill="#fff"/>
        <circle cx="52" cy="84" r="7" fill="#F2A9A5" opacity=".55"/><circle cx="108" cy="84" r="7" fill="#F2A9A5" opacity=".55"/>
        <path d="M58 96 Q80 124 102 96 Q80 106 58 96 Z" fill="#C96B6B"/>
        <ellipse class="tongue-shape" cx="80" cy="100" rx="12" ry="6" fill="#F09A9A"/>
        <path d="M50 52 Q60 45 70 49" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M90 49 Q100 45 110 52" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <text x="112" y="52" font-size="14" fill="#F7C98E">♪</text>
        <text x="122" y="42" font-size="10" fill="#F7C98E">♪</text>
      </svg>`
    },
    {
      id:'jam', title:'Дәмді тосап', desc:'Тілмен жоғарғы ерінді жоғары қарай жалап көреміз.',
      tip:'Ауыз сәл ашық, тіл ерінге жетсін.', sound:'Тіліңмен жоғарғы ерінді жала. Дәмді тосап!',
      svg: () => `
      <svg viewBox="0 0 160 160" class="artic-anim">
        <circle cx="80" cy="80" r="58" fill="#FBE3D2"/>
        <circle cx="62" cy="68" r="5" fill="#3D2A25"/><circle cx="98" cy="68" r="5" fill="#3D2A25"/>
        <circle cx="64" cy="66" r="1.8" fill="#fff"/><circle cx="100" cy="66" r="1.8" fill="#fff"/>
        <path d="M58 96 Q80 108 102 96" fill="none" stroke="#C96B6B" stroke-width="3" stroke-linecap="round"/>
        <path class="tongue-shape" d="M74 96 Q80 78 86 96" fill="#F09A9A" stroke="#E08888" stroke-width="1"/>
        <path d="M80 82 L80 92" stroke="#E08888" stroke-width="1"/>
        <circle cx="52" cy="86" r="7" fill="#F2A9A5" opacity=".55"/><circle cx="108" cy="86" r="7" fill="#F2A9A5" opacity=".55"/>
        <path d="M50 55 Q60 48 70 52" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M90 52 Q100 48 110 55" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="118" cy="90" r="4" fill="#F4A7A3" opacity=".8"/>
      </svg>`
    },
    {
      id:'puffer', title:'Балапан', desc:'Екі ұртты үрлеп толтырамыз, сосын ауаны босатамыз.',
      tip:'5 рет үрле. Ұртты кезек толтыруға да болады.', sound:'Ұрттарыңды толтыр, балапан сияқты үрле.',
      svg: () => `
      <svg viewBox="0 0 160 160" class="artic-anim">
        <ellipse class="cheek-move" cx="52" cy="88" rx="14" ry="12" fill="#F2BEB8" opacity=".5"/>
        <ellipse class="cheek-move" cx="108" cy="88" rx="14" ry="12" fill="#F2BEB8" opacity=".5"/>
        <circle cx="80" cy="80" r="52" fill="#FBE3D2"/>
        <circle cx="62" cy="68" r="5" fill="#3D2A25"/><circle cx="98" cy="68" r="5" fill="#3D2A25"/>
        <circle cx="64" cy="66" r="1.8" fill="#fff"/><circle cx="100" cy="66" r="1.8" fill="#fff"/>
        <path d="M68 100 Q80 108 92 100 Q80 104 68 100 Z" fill="#D88989"/>
        <path d="M50 55 Q60 48 70 52" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M90 52 Q100 48 110 55" fill="none" stroke="#5A3E36" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="52" cy="86" r="7" fill="#F2A9A5" opacity=".6"/><circle cx="108" cy="86" r="7" fill="#F2A9A5" opacity=".6"/>
      </svg>`
    }
  ];

  function renderArtic() {
    const counts = store.get('jk_artic_counts', {});
    $('#articGrid').innerHTML = articItems.map(item => `
      <article class="artic-card">
        <div class="artic-visual" id="artic-vis-${item.id}">${item.svg()}</div>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
        <div class="artic-controls">
          <button class="play-sound-btn" data-artic-play="${item.id}">▶ Көрсету / қайталау</button>
          <span class="artic-count" id="artic-count-${item.id}">${counts[item.id] || 0} рет</span>
        </div>
        <p style="margin-top:10px;font-size:0.78rem;color:#8A8A86;">${item.tip}</p>
      </article>
    `).join('');

    $$('.play-sound-btn[data-artic-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.articPlay;
        const item = articItems.find(x => x.id === id);
        const vis = $(`#artic-vis-${id}`);
        vis.classList.remove('playing');
        // restart animation
        void vis.offsetWidth;
        vis.classList.add('playing');
        btn.classList.add('playing');
        btn.textContent = '● Қайталаңыз';
        // count
        const counts = store.get('jk_artic_counts', {});
        counts[id] = (counts[id] || 0) + 1;
        store.set('jk_artic_counts', counts);
        $(`#artic-count-${id}`).textContent = `${counts[id]} рет`;
        // speak
        speak(item.sound);
        addStarForAction('artic');
        setTimeout(() => { vis.classList.remove('playing'); btn.classList.remove('playing'); btn.textContent = '▶ Көрсету / қайталау'; }, 2600);
      });
    });
  }

  // Words
  const words = {
    'алма': { emoji:'🍎', tip:'«Бұл — алма. Алма қызыл. Алма дәмді» деп қайталаңыз.' },
    'доп': { emoji:'⚽', tip:'«Бұл — доп. Доп домалайды. Допты лақтыр» деп қайталаңыз.' },
    'мысық': { emoji:'🐱', tip:'«Бұл — мысық. Мысық мияу дейді» деп қайталаңыз.' },
    'су': { emoji:'💧', tip:'«Бұл — су. Су таза. Су ішеміз» деп қайталаңыз.' },
    'ана': { emoji:'🤱', tip:'«Бұл — ана. Ана жақсы көреді» деп жылы дауыспен айтыңыз.' },
    'үй': { emoji:'🏠', tip:'«Бұл — үй. Біз үйде тұрамыз» деп қайталаңыз.' }
  };
  $$('.word-chip[data-word]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.word-chip[data-word]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const w = btn.dataset.word;
      const d = words[w];
      $('#wordPracticeBig').textContent = d.emoji;
      $('#wordPracticeWord').textContent = w;
      $('#wordPracticeTip').textContent = d.tip;
      speak(w);
    });
  });
  // ---------- Section 5: Life skills ----------
  const skillsData = {
    wash: {
      title:'Қол жууды үйренеміз', icon:'🧼',
      desc:'Таза қол — денсаулық кепілі. Бұл дағдыны күніне бірнеше рет қайталау арқылы бекітіңіз.',
      tip:'Ең қиын қадамды бірге жасаңыз, қалғанын бала өзі істесін. Сабынды жағу қызықты болуы үшін хош иісті сабын таңдаңыз.',
      steps: [
        { n:1, icon:'👕', text:'Жеңімізді түріп аламыз' },
        { n:2, icon:'🚰', text:'Суды ашамыз' },
        { n:3, icon:'💧', text:'Қолымызды сулаймыз' },
        { n:4, icon:'🧼', text:'Сабын жағамыз' },
        { n:5, icon:'🤲', text:'Қолды жақсы ысқылаймыз' },
        { n:6, icon:'🚿', text:'Таза сумен шайямыз' },
        { n:7, icon:'🧻', text:'Сүлгімен сүртеміз' }
      ]
    },
    teeth: {
      title:'Тіс тазалауды үйренеміз', icon:'🪥',
      desc:'Таңертең және кешке тіс тазалау — маңызды әдет. Бастапқыда ата-ана көмектеседі.',
      tip:'2 минуттық құмырсқа немесе өлең қосып қою — уақытты қызықты етеді. Баланың тіс щеткасы жұмсақ болуы керек.',
      steps: [
        { n:1, icon:'🪥', text:'Тіс щетканы аламыз' },
        { n:2, icon:'🦷', text:'Аздап паста жағамыз' },
        { n:3, icon:'😁', text:'Алдыңғы тістерді тазалаймыз' },
        { n:4, icon:'↔️', text:'Бүйір тістерді тазалаймыз' },
        { n:5, icon:'👅', text:'Тілді де ақырын тазалаймыз' },
        { n:6, icon:'🥛', text:'Ауызды сумен шайямыз' }
      ]
    },
    dress: {
      title:'Өздігінен киінуді үйренеміз', icon:'👕',
      desc:'Киіну дағдысы — тәуелсіздіктің маңызды қадамы. Жеңіл киімнен бастаңыз.',
      tip:'Алдымен резеңкелі шалбар, кең футболка сияқты оңай киім беріңіз. Артқы-алдыңғы жағын белгілеу үшін ішіне белгі салыңыз.',
      steps: [
        { n:1, icon:'🩲', text:'Іш киімді киеміз' },
        { n:2, icon:'👕', text:'Футболка/көйлек киеміз' },
        { n:3, icon:'👖', text:'Шалбар/белдемше киеміз' },
        { n:4, icon:'🧦', text:'Шұлық киеміз' },
        { n:5, icon:'👟', text:'Аяқ киім киеміз' }
      ]
    },
    eat: {
      title:'Тамақтану мәдениеті', icon:'🍽️',
      desc:'Үстел басында өзін ұстау дағдылары біртіндеп қалыптасады. Үлгі көрсету — ең жақсы тәсіл.',
      tip:'Баланы асықтырмаңыз. Қасықты дұрыс ұстау үшін қалың сапты қасықтан бастаңыз.',
      steps: [
        { n:1, icon:'🧼', text:'Тамақ алдында қол жуамыз' },
        { n:2, icon:'🪑', text:'Үстелге дұрыс отырамыз' },
        { n:3, icon:'🥄', text:'Қасық/шанышқыны ұстаймыз' },
        { n:4, icon:'😋', text:'Ақырын, асықпай тамақтанамыз' },
        { n:5, icon:'🧻', text:'Ауызды сүртеміз' },
        { n:6, icon:'🍽️', text:'Ыдысты орнына қоямыз' }
      ]
    },
    toys: {
      title:'Ойыншықтарды жинау', icon:'🧸',
      desc:'Жинау дағдысы тәртіп пен жауапкершілікті қалыптастырады. Оны ойынға айналдырыңыз.',
      tip:'«Қай жәшікке саламыз?» деп сұрап, сұрыптауды бірге жасаңыз. Ән қосу немесе таймер қою қызықты етеді.',
      steps: [
        { n:1, icon:'📣', text:'«Жинаймыз» деп хабарлаймыз' },
        { n:2, icon:'🧺', text:'Жәшік/себетті дайындаймыз' },
        { n:3, icon:'🧸', text:'Ойыншықтарды бір-бірлеп саламыз' },
        { n:4, icon:'📚', text:'Кітаптарды орнына қоямыз' },
        { n:5, icon:'✨', text:'«Таза болды!» деп мақтаймыз' }
      ]
    },
    toilet: {
      title:'Дәретхана дағдысы', icon:'🚻',
      desc:'Бұл дағды сабыр мен тұрақтылықты талап етеді. Балаға қысым көрсетпеңіз.',
      tip:'Тұрақты уақыт белгілеңіз (таңертең, ұйқы алдында). Сәтсіздік болса да сабыр сақтаңыз, ұрыспаңыз.',
      steps: [
        { n:1, icon:'🚶', text:'Дәретханаға барамыз' },
        { n:2, icon:'👖', text:'Киімді түсіреміз' },
        { n:3, icon:'🚽', text:'Дәретхананы қолданамыз' },
        { n:4, icon:'🧻', text:'Тазаланамыз' },
        { n:5, icon:'👖', text:'Киімді киеміз' },
        { n:6, icon:'🧼', text:'Қолымызды жуамыз' }
      ]
    },
    routine: {
      title:'Күн тәртібі', icon:'📅',
      desc:'Тұрақты күн тәртібі балаға қауіпсіздік сезімін береді және мінез-құлықты реттейді.',
      tip:'Күн тәртібін суретпен қабырғаға іліп қойыңыз. Бала келесі қадамды көріп, дайындала алады.',
      steps: [
        { n:1, icon:'🌅', text:'Ояну, жуыну' },
        { n:2, icon:'🥣', text:'Таңғы ас' },
        { n:3, icon:'🎲', text:'Ойын / сабақ' },
        { n:4, icon:'🍲', text:'Түскі ас' },
        { n:5, icon:'🚶', text:'Серуен / демалыс' },
        { n:6, icon:'🌙', text:'Кешкі рәсім, ұйқы' }
      ]
    },
    safety: {
      title:'Қауіпсіздік ережелері', icon:'🛡️',
      desc:'Қарапайым қауіпсіздік ережелерін балаға қайталап, нақты мысалмен үйрету керек.',
      tip:'Ережені ұзақ түсіндірмей, қысқа және нақты айтыңыз. «Ыстық — ұстамаймыз» сияқты.',
      steps: [
        { n:1, icon:'🔥', text:'Пешке, ыстық затқа жақындамаймыз' },
        { n:2, icon:'🔌', text:'Розеткаға тимейміз' },
        { n:3, icon:'🚪', text:'Бейтаныспен шықпаймыз' },
        { n:4, icon:'🚗', text:'Жолды үлкенмен_crossing' , text2:'Жолдан үлкенмен өтеміз' },
        { n:5, icon:'🧴', text:'Тұрмыстық химияны ұстамаймыз' }
      ]
    }
  };
  // fix routine safety step 4 typo in data
  skillsData.safety.steps[3] = { n:4, icon:'🚦', text:'Жолдан үлкенмен өтеміз' };

  function renderSkill(key) {
    const d = skillsData[key];
    if (!d) return;
    $('#skillDetail').innerHTML = `
      <h3>${d.icon} ${d.title}</h3>
      <p class="skill-desc">${d.desc}</p>
      <div class="steps-grid">
        ${d.steps.map(s => `
          <div class="step-card">
            <div class="step-num">${s.n}</div>
            <div class="step-ill">${s.icon}</div>
            <p>${escapeHtml(s.text)}</p>
          </div>
        `).join('')}
      </div>
      <div class="skill-tip"><strong>Ата-анаға кеңес:</strong> ${d.tip}</div>
    `;
    $$('.skill-tab[data-skill]').forEach(b => b.classList.toggle('active', b.dataset.skill === key));
  }

  $$('.skill-tab[data-skill]').forEach(btn => btn.addEventListener('click', () => renderSkill(btn.dataset.skill)));
  // ---------- Section 6: Emotions ----------
  const emotions = [
    { id:'joy', face:'😊', name:'Қуаныш', color:'#F7E7A8',
      desc:'Балаға жағымды жағдай болғанда пайда болады. Қуаныш — байланысты нығайтатын эмоция.',
      signs:['Күлімсіреді, көздері жарқырайды.','Белсенді қозғалады, ойынға тартылады.','Күлкілі дыбыс шығарады, қызығушылық танытады.'],
      help:['Қуанышына бірге қуаныңыз, күлкісін қолдаңыз.','«Сен қатты қуанып тұрсың!» деп эмоцияны атаңыз.','Жағымды сәтті бірге атап өтіңіз.'] },
    { id:'sad', face:'😢', name:'Реніш', color:'#C9DBF2',
      desc:'Жоғалту, сәтсіздік немесе шаршау кезінде пайда болатын табиғи эмоция.',
      signs:['Көңілсіз, қабағы түюлі болуы мүмкін.','Жылауы немесе withdrawal (өзін оқшаулау).','Ойынға қызықпауы, баяу қозғалыс.'],
      help:['Жаныңызда болыңыз, сезімін мойындаңыз.','«Сен ренжіп тұрсың, бұл қалыпты» деңіз.','Құшақтауды ұсыныңыз, бірақ мәжбүрлемеңіз.'] },
    { id:'anger', face:'😠', name:'Ашулану', color:'#F2C4C4',
      desc:'Бала қалағаны болмағанда немесе шектелгенде ашулануы мүмкін. Бұл — эмоцияны реттеуді үйренудің бөлігі.',
      signs:['Айқайлау, зат лақтыру немесе тепкілеу.','Қатты дауыс, кернеулі дене.','Талап ету, тыңдамау.'],
      help:['Өзіңізді сабырлы ұстаңыз, дауыстамай сөйлеңіз.','Қауіпсіздікті қамтамасыз етіңіз.','«Ашуланғаныңды көріп тұрмын» деп атаңыз, тынышталған соң сөйлесіңіз.'] },
    { id:'fear', face:'😨', name:'Қорқыныш', color:'#D9D2EE',
      desc:'Жаңа, түсініксіз немесе қатты жағдайларда пайда болады. Баланың қауіпсіздікке деген қажеттігі.',
      signs:['Жасырынады, сізге жабысады.','Жылау, дірілдеу, қашу.','Таныс емес жағдайда қатып қалу.'],
      help:['«Мен қасыңдамын, сен қауіпсізсің» деңіз.','Қорқытатын нәрсені алыстатыңыз немесе біртіндеп таныстырыңыз.','Баяу тыныс алуды бірге жасаңыз.'] },
    { id:'anxiety', face:'😟', name:'Мазасыздық', color:'#F6E3C2',
      desc:'Белгісіздік немесе өзгеріс алдында пайда болатын эмоция. Балаға болжамдылық қажет.',
      signs:['Алаңдайды, бір сұрақты қайталай береді.','Жаңа жерге немесе адамға барудан бас тартады.','Іш ауру, ұйқы бұзылуы байқалуы мүмкін.'],
      help:['Не болатынын алдын ала айтып, суретпен көрсетіңіз.','Кішкентай қадаммен таныстырыңыз.','Тыныштандыратын рәсім жасаңыз (тыныс алу, сүйікті ойыншық).'] },
    { id:'tired', face:'😴', name:'Шаршау', color:'#DCEBE5',
      desc:'Физикалық немесе эмоционалдық жүктеме көп болғанда пайда болады. Демалыс қажет.',
      signs:['Еріншектік, көзін уқалау, есуасу.','Көңіл-күйдің тез өзгеруі.','Тапсырмадан бас тарту, ашуланғыштық.'],
      help:['Үзіліс жасаңыз, қысқа демалыс беріңіз.','Су ішкізіңіз, тыныш әрекетке ауыстырыңыз.','Күн тәртібінде демалыс уақытын қалдырыңыз.'] }
  ];

  let activeEmotion = 'joy';
  function renderEmotions() {
    $('#emotionGrid').innerHTML = emotions.map(e => `
      <button class="emotion-card ${e.id === activeEmotion ? 'active' : ''}" data-emotion="${e.id}" aria-label="${e.name}">
        <div class="emotion-face">${e.face}</div>
        <h4>${e.name}</h4>
      </button>
    `).join('');
    $$('.emotion-card[data-emotion]').forEach(btn => btn.addEventListener('click', () => {
      activeEmotion = btn.dataset.emotion;
      renderEmotions();
    }));

    const e = emotions.find(x => x.id === activeEmotion);
    $('#emotionDetail').innerHTML = `
      <h3><span>${e.face}</span> ${e.name}</h3>
      <p class="emo-desc">${e.desc}</p>
      <div class="emo-block">
        <h4>Қалай байқалады?</h4>
        <ul>${e.signs.map(s=>`<li>${s}</li>`).join('')}</ul>
      </div>
      <div class="emo-block emo-parent">
        <h4>🤲 Ата-ана қалай көмектесе алады?</h4>
        <ul>${e.help.map(s=>`<li>${s}</li>`).join('')}</ul>
      </div>
    `;
  }
  // ---------- Section 7: Support / Specialists ----------
  const specialists = [    { id:'logoped', icon:'🗣️', name:'Логопед', role:'Сөйлеу және тіл дағдыларын түзету',

      desc:'Логопед дыбыстың дұрыс айтылуын, сөздік қорды, байланыстырып сөйлеуді және тыныс алуды дамытады.',

      advice:['Артикуляциялық жаттығуды күнделікті 5–10 минут жасау.','Баланы түземей, дұрыс үлгіні жай қайталау.','Баламен көп сөйлесу, сурет бойынша әңгімелеу.','Сөйлеуге ынталандыратын ойын қолдану.'],

      questions:['Қай дыбыстан бастау керек?','Бала сөйлеуден бас тартса ше?','Үйде күнде қанша минут жаттығу жеткілікті?'] },

    { id:'psych', icon:'🧠', name:'Педагог-психолог', role:'Эмоция, мінез-құлық және бейімделу',

      desc:'Психолог баланың эмоциясын реттеуге, қорқынышпен жұмыс істеуге, әлеуметтік дағдыларды қалыптастыруға көмектеседі. Ата-анаға да қолдау көрсетеді.',

      advice:['Баланың эмоциясын атауға және қабылдауға үйрету.','Тыныштану дағдыларын ойын арқылы меңгерту.','Мінез-құлық себебін түсінуге көмектесу.','Ата-ананың күйзелісін азайту жолдарын ұсыну.'],

      questions:['Бала истерика жасағанда қалай әрекет ету керек?','Баланың қорқынышын қалай жеңілдетеміз?','Өзімді қалай қолдауға болады?'] },

    { id:'defect', icon:'📘', name:'Дефектолог', role:'Даму ерекшеліктеріне кешенді қолдау',

      desc:'Дефектолог баланың танымдық, қозғалыс және оқу дағдыларын кешенді бағалап, түзету жоспарын құрады.',

      advice:['Дағдыны ұсақ қадамға бөліп үйрету.','Көрнекі және практикалық тапсырма қолдану.','Баланың шаршауын ескеріп, қарқынды реттеу.','Ата-анамен бірлескен жоспар құру.'],

      questions:['Баланың қай саласы күшті?','Дағдыны қалай бекітеміз?','Қай ойын дамуға пайдалы?'] },

    { id:'rehab', icon:'💪', name:'Реабилитолог', role:'Қозғалыс және күнделікті қызмет',

      desc:'Реабилитолог қозғалыс дағдыларын, дене үйлесімін және күнделікті әрекеттерді орындауды жақсартуға көмектеседі.',

      advice:['Жаттығуды жеңілден бастап, біртіндеп күрделендіру.','Күн сайын қысқа, бірақ тұрақты орындау.','Ауырсыну немесе шаршау болса — тоқтату.','Үй жағдайына бейімделген жаттығу ұсыну.'],

      questions:['Қандай жаттығуды күнде жасауға болады?','Қозғалыс кезінде шаршаса ше?','Арнайы құрал керек пе?'] }

  ];



  let activeSpecialist = null;
  function renderSpecialists() {
    const root = $('#specialistAccordion');
    root.innerHTML = specialists.map(s => {
      const open = s.id === activeSpecialist;
      return `
      <div class="spec-item ${open ? 'open' : ''}" data-spec-item="${s.id}">
        <button class="spec-head" data-spec="${s.id}" aria-expanded="${open ? 'true' : 'false'}">
          <span class="spec-left">
            <span class="spec-icon">${s.icon}</span>
            <span class="spec-meta">
              <span class="spec-name">${s.name}</span>
              <span class="spec-role">${s.role}</span>
            </span>
          </span>
          <span class="spec-chevron" aria-hidden="true">${open ? '−' : '+'}</span>
        </button>
        <div class="spec-body" ${open ? '' : 'hidden'}>
          <div class="spec-body-inner">
            <p class="sp-desc">${s.desc}</p>
            <h4 class="spec-advice-title">Ата-анаға кеңес:</h4>
            <ul class="checklist">${s.advice.map(a=>`<li><span class="ck">✓</span><span>${a}</span></li>`).join('')}</ul>
          </div>
        </div>
      </div>`;
    }).join('');

    $$('.spec-head[data-spec]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.dataset.spec;
      activeSpecialist = (activeSpecialist === id) ? null : id;
      renderSpecialists();
      if (activeSpecialist) {
        const el = root.querySelector(`[data-spec-item="${activeSpecialist}"]`);
        if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }));
  }

  // ---------- Section 8: Library ----------

  const materials = [

    { id:'m1', type:'cards', typeLabel:'Карточкалар', icon:'🎨', title:'Түстер карточкалары', desc:'Негізгі 6 түсті тануға арналған басып шығарылатын карточкалар.',

      build: () => `

        <h4>Түстер карточкалары</h4>

        <p class="p-sub">Карточканы қиып, балаға көрсетіңіз. «Бұл қай түс?» деп сұраңыз.</p>

        <div class="p-cards">

          ${[['Қызыл','#E86A6A','🍎'],['Көк','#6AAFE8','💧'],['Сары','#F2D16B','☀️'],['Жасыл','#7BC9A6','🌿'],['Қызғылт сары','#F2B07A','🍊'],['Күлгін','#B59AE6','🍇']].map(([name,col,em])=>`

            <div class="p-card" style="border-color:${col}55;background:${col}12">

              <div class="p-emoji">${em}</div>

              <div class="p-label" style="color:${col}">${name}</div>

              <div class="p-note">Затты тауып көр</div>

            </div>`).join('')}

        </div>`

    },

    { id:'m2', type:'plan', typeLabel:'Күн тәртібі', icon:'📅', title:'Баланың күн тәртібі үлгісі', desc:'Күнді болжамды әрі тыныш ұйымдастыруға арналған үлгі кесте.',

      build: () => `

        <h4>Баланың күн тәртібі (үлгі)</h4>

        <p class="p-sub">Уақытты балаңыздың қажеттілігіне қарай бейімдеңіз.</p>

        <table>

          <tr><th>Уақыт</th><th>Іс-әрекет</th><th>Ескерту</th></tr>

          <tr><td>07:30</td><td>Ояну, жуыну</td><td>Баяу, асықтырмай</td></tr>

          <tr><td>08:00</td><td>Таңғы ас</td><td>Өзіне өзі көмектесуге мүмкіндік</td></tr>

          <tr><td>09:00</td><td>Дамыту ойыны/жаттығу</td><td>10–15 минут, үзіліспен</td></tr>

          <tr><td>10:00</td><td>Еркін ойын/демалыс</td><td>Баланың таңдауына ерік</td></tr>

          <tr><td>12:00</td><td>Түскі ас</td><td>Тыныш орта</td></tr>

          <tr><td>13:00</td><td>Тынығу/күндізгі ұйқы</td><td>Шу аз</td></tr>

          <tr><td>15:00</td><td>Серуен/қозғалыс</td><td>Ауа райына сай</td></tr>

          <tr><td>16:00</td><td>Шығармашылық/қарым-қатынас</td><td>Сурет, музыка, әңгіме</td></tr>

          <tr><td>18:00</td><td>Кешкі ас</td><td>Отбасымен бірге</td></tr>

          <tr><td>20:00</td><td>Жуыну, тыныш ойын</td><td>Экранды азайту</td></tr>

          <tr><td>21:00</td><td>Ұйқы</td><td>Тұрақты уақыт</td></tr>

        </table>`

    },

    { id:'m3', type:'guide', typeLabel:'Нұсқаулық', icon:'🧼', title:'Қол жуу қадамдары', desc:'Жуыну бөлмесіне іліп қоюға арналған суретті қадамдық нұсқаулық.',

      build: () => `

        <h4>Қол жуу қадамдары</h4>

        <p class="p-sub">Нұсқаулықты жуынатын жерге іліп қойыңыз.</p>

        <div class="p-steps">

          ${[['1','👕','Жеңді түр'],['2','🚰','Суды аш'],['3','💧','Қолды сулa'],['4','🧼','Сабын жақ'],['5','🤲','Ысқыла'],['6','🚿','Шай'],['7','🧻','Сүрт']].map(([n,ic,tx])=>`

            <div class="p-step"><div class="p-step-num">${n}</div><div class="p-step-icon">${ic}</div><p>${tx}</p></div>`).join('')}

        </div>`

    },

    { id:'m4', type:'cards', typeLabel:'Карточкалар', icon:'😊', title:'Эмоция карточкалары', desc:'Баламен эмоцияны атауға және көрсетуге арналған карточкалар.',

      build: () => `

        <h4>Эмоция карточкалары</h4>

        <p class="p-sub">Карточканы көрсетіп: «Бұл қандай эмоция?» деп сұраңыз.</p>

        <div class="p-cards">

          ${[['😊','Қуаныш','Күліп тұрмын'],['😢','Реніш','Көңілім жоқ'],['😠','Ашулану','Ашуланып тұрмын'],['😨','Қорқыныш','Қорқып тұрмын'],['😟','Мазасыздық','Алаңдаймын'],['😴','Шаршау','Демалғым келеді']].map(([em,name,note])=>`

            <div class="p-card"><div class="p-emoji">${em}</div><div class="p-label">${name}</div><div class="p-note">${note}</div></div>`).join('')}

        </div>`

    },

    { id:'m5', type:'guide', typeLabel:'Нұсқаулық', icon:'✋', title:'Ұсақ моторика тапсырмалары', desc:'Үйде оңай орындауға болатын 8 жаттығудың тізімі.',

      build: () => `

        <h4>Ұсақ моторика тапсырмалары</h4>

        <p class="p-sub">Әр жаттығуды 3–5 минут орындаңыз.</p>

        <ul class="p-check">

          <li>Моншақ немесе макарон тізу</li>

          <li>Қағазды ұсақтап жырту</li>

          <li>Ермексаздан шар жасау</li>

          <li>Қыстырғышты картонға қыстыру</li>

          <li>Түймелерді сұрыптау (үлкен/кіші)</li>

          <li>Саусақ бояуымен сурет салу</li>

          <li>Бұршақ/тары жинау (қадағалаумен)</li>

          <li>Қарапайым пазл құрастыру</li>

        </ul>`

    },

    { id:'m6', type:'checklist', typeLabel:'Чек-парақ', icon:'✅', title:'Ата-анаға күнделікті чек-парақ', desc:'Баламен күнделікті пайдалы әрекеттерді белгілеуге арналған парақ.',

      build: () => `

        <h4>Ата-анаға күнделікті чек-парақ</h4>

        <p class="p-sub">Күні: _____._____.__________</p>

        <ul class="p-check">

          <li>Баламмен 10 минут жеке уақыт өткіздім</li>

          <li>Баламды бүгін мақтадым</li>

          <li>Кемінде 1 дамыту жаттығуын жасадық</li>

          <li>Күн тәртібін ұстандық</li>

          <li>Баламның эмоциясын тыңдадым</li>

          <li>Өзіме де қысқа демалыс жасадым</li>

          <li>Бүгінгі кішкентай жетістікті байқадым</li>

        </ul>

        <p class="p-sub" style="margin-top:16px;">Бүгінгі жетістік: ________________________________________</p>`

    },

    { id:'m7', type:'guide', typeLabel:'Нұсқаулық', icon:'🌬️', title:'Артикуляциялық жаттығулар жоспары', desc:'Апта бойына орындауға арналған қысқа жоспар.',

      build: () => `

        <h4>Артикуляциялық жаттығулар жоспары</h4>

        <p class="p-sub">Күн сайын 5–7 минут. Айна алдында орындаңыз.</p>

        <table>

          <tr><th>Күн</th><th>Жаттығу</th><th>Қайталау</th></tr>

          <tr><td>Дүйсенбі</td><td>Күлімсіреу + Пілдің тұмсығы</td><td>5 реттен</td></tr>

          <tr><td>Сейсенбі</td><td>Сағат (тіл оңға/солға)</td><td>5 реттен</td></tr>

          <tr><td>Сәрсенбі</td><td>Ат шауып келеді</td><td>10 секунд x 3</td></tr>

          <tr><td>Бейсенбі</td><td>Дәмді тосап</td><td>5 рет</td></tr>

          <tr><td>Жұма</td><td>Балапан (ұртты үрлеу)</td><td>5 рет</td></tr>

          <tr><td>Сенбі</td><td>Барлығын қайталау</td><td>2–3 реттен</td></tr>

          <tr><td>Жексенбі</td><td>Демалыс / жеңіл қайталау</td><td>еркін</td></tr>

        </table>`

    },

    { id:'m8', type:'cards', typeLabel:'Карточкалар', icon:'🧸', title:'Күнделікті әрекеттер карточкалары', desc:'Күнделікті дағдыларды визуалды ретпен үйретуге арналған карточкалар.',

      build: () => `

        <h4>Күнделікті әрекеттер карточкалары</h4>

        <p class="p-sub">Карточкаларды ретімен қойып, әрекетті бірге орындаңыз.</p>

        <div class="p-cards">

          ${[['🌅','Ояну','Беті-қолын жуу'],['🥣','Таңғы ас','Қасықты қолдану'],['🪥','Тіс тазалау','Таңертең/кешке'],['🧸','Ойын','Ойыншықты жинау'],['🍲','Түскі ас','Үстел мәдениеті'],['🌙','Ұйқы','Тыныш дайындық']].map(([em,name,note])=>`

            <div class="p-card"><div class="p-emoji">${em}</div><div class="p-label">${name}</div><div class="p-note">${note}</div></div>`).join('')}

        </div>`

    }

  ];



  let activeLibFilter = 'all';

  let activeMaterialId = null;



  function renderLibrary() {

    const list = activeLibFilter === 'all' ? materials : materials.filter(m => m.type === activeLibFilter);

    $('#libraryGrid').innerHTML = list.map(m => `

      <article class="lib-card">

        <div class="lib-icon">${m.icon}</div>

        <div class="lib-type">${m.typeLabel}</div>

        <h4>${m.title}</h4>

        <p>${m.desc}</p>

        <div class="lib-actions">

          <button class="lib-btn" data-preview="${m.id}">Қарау</button>

          <button class="lib-btn primary" data-download="${m.id}">Жүктеу</button>

        </div>

      </article>

    `).join('');



    $$('.lib-btn[data-preview]').forEach(btn => btn.addEventListener('click', () => openPreview(btn.dataset.preview)));

    $$('.lib-btn[data-download]').forEach(btn => btn.addEventListener('click', () => downloadMaterial(btn.dataset.download)));

  }



  function openPreview(id) {

    const m = materials.find(x => x.id === id);

    if (!m) return;

    activeMaterialId = id;

    $('#previewTitle').textContent = m.title;

    $('#previewPaper').innerHTML = m.build();

    $('#previewDownloadBtn').disabled = false;

    $('#previewDownloadBtn').onclick = () => downloadMaterial(id);

    // scroll preview into view on small screens

    if (window.innerWidth < 900) $('#materialPreview').scrollIntoView({ behavior: settings.reduceMotion ? 'auto' : 'smooth', block: 'start' });

  }



  function downloadMaterial(id) {

    const m = materials.find(x => x.id === id);

    if (!m) return;

    const html = `<!DOCTYPE html>

<html lang="kk"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>${escapeHtml(m.title)} — Жаңа қадам</title>

<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&family=Baloo+2:wght@700;800&display=swap" rel="stylesheet">

<style>

body{font-family:'Nunito',sans-serif;margin:0;padding:24px;color:#2F3A3A;background:#fff;}

.wrap{max-width:900px;margin:0 auto;}

.brand{font-family:'Baloo 2',sans-serif;color:#4C9E80;font-size:28px;font-weight:800;margin-bottom:4px}

.sub{color:#7A8787;margin-bottom:24px;font-size:14px}

h4{font-family:'Baloo 2',sans-serif;font-size:28px;margin:0 0 6px;color:#2F3C3C}

.p-sub{color:#7A8787;margin:0 0 18px}

table{width:100%;border-collapse:collapse;font-size:14px} th,td{border:1px solid #E0DAD4;padding:10px 12px;text-align:left;vertical-align:top} th{background:#F7F3EE}

.p-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}

.p-card{border:2px dashed #DDD5CC;border-radius:14px;padding:18px;text-align:center;min-height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}

.p-emoji{font-size:36px}.p-label{font-weight:800;font-size:16px;color:#344040}.p-note{font-size:12px;color:#7A8787}

.p-check{list-style:none;padding:0}.p-check li{padding:10px 0 10px 32px;position:relative;border-bottom:1px dashed #EBE5DF}

.p-check li::before{content:'☐';position:absolute;left:0;color:#9AA8A2;font-size:18px}

.p-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}

.p-step{border:1px solid #EBE5DF;border-radius:12px;padding:14px;text-align:center}

.p-step-num{display:inline-block;width:26px;height:26px;background:#6BB89A;color:#fff;border-radius:50%;font-size:12px;font-weight:800;line-height:26px;margin-bottom:8px}

.p-step-icon{font-size:30px;margin-bottom:6px}.p-step p{font-size:13px;color:#5C6A6A;margin:0;font-weight:700}

.footer{margin-top:28px;padding-top:14px;border-top:1px solid #EAE3DC;font-size:12px;color:#8A8A86;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}

@media print{body{padding:10px}}

@media (max-width:700px){.p-cards{grid-template-columns:repeat(2,1fr)}.p-steps{grid-template-columns:repeat(2,1fr)}}

</style></head><body><div class="wrap">

<div class="brand">ЖАҢА ҚАДАМ</div>

<div class="sub">«Әр кішкентай қадам – үлкен жетістік!»</div>

${m.build()}

<div class="footer"><span>janakadam.kz (офлайн материал)</span><span>Ата-анаға арналған қолдау</span></div>

</div></body></html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `${m.id}-${translit(m.title)}.html`;

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

  }



  function translit(str) {

    const map = {'а':'a','ә':'a','б':'b','в':'v','г':'g','ғ':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'i','к':'k','қ':'k','л':'l','м':'m','н':'n','ң':'n','о':'o','ө':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ұ':'u','ү':'u','ф':'f','х':'h','һ':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ы':'y','і':'i','э':'e','ю':'yu','я':'ya',' ':'-','ь':'','ъ':''};

    return str.toLowerCase().split('').map(c => map[c] !== undefined ? map[c] : (/[a-z0-9-]/.test(c) ? c : '')).join('').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,40) || 'material';

  }



  $$('.filter-chip[data-libfilter]').forEach(chip => {

    chip.addEventListener('click', () => {

      $$('.filter-chip[data-libfilter]').forEach(c => c.classList.remove('active'));

      chip.classList.add('active');

      activeLibFilter = chip.dataset.libfilter;

      renderLibrary();

    });

  });

  // ---------- Section 9: Daily tasks + Diary ----------

  const dailyPlan = [

    { id:'d1', time:'5 минут', title:'Саусақ гимнастикасы', desc:'«Балапан», «Кулачок-алақан» немесе саусақ санау жаттығуын бірге жасаңыз.' },

    { id:'d2', time:'5 минут', title:'Түстерді ажырату ойыны', desc:'Үйдегі 2–3 затты алып, түсін атаңыз. Бала қайталап көрсетуі мүмкін.' },

    { id:'d3', time:'Күн ішінде', title:'Бір тұрмыстық дағдыны қайталау', desc:'Қол жуу, ойыншық жинау немесе өзін-өзі күту қадамының бірін бірге орындаңыз.' }

  ];



  function getDailyState() {

    const key = 'jk_daily_' + todayISO();

    return store.get(key, { done: {} });

  }

  function setDailyState(state) {

    const key = 'jk_daily_' + todayISO();

    store.set(key, state);

  }

  function getStarTotalForDate(iso) {

    const s = store.get('jk_daily_' + iso, null);

    if (!s || !s.done) return 0;

    return Object.values(s.done).filter(Boolean).length;

  }



  function renderDaily() {

    const state = getDailyState();

    const d = new Date();

    const weekdays = ['Жексенбі','Дүйсенбі','Сейсенбі','Сәрсенбі','Бейсенбі','Жұма','Сенбі'];

    const months = ['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];

    $('#todayDateLabel').textContent = `${weekdays[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;



    $('#dailyTaskList').innerHTML = dailyPlan.map(t => {

      const done = !!state.done[t.id];

      return `

      <div class="daily-task ${done ? 'completed' : ''}" data-task="${t.id}">

        <button class="task-check" data-task-toggle="${t.id}" aria-label="${t.title} орындау" aria-pressed="${done}">

          ${done ? '✓' : ''}

        </button>

        <div class="task-body">

          <div class="task-meta">${t.time}</div>

          <h4>${t.title}</h4>

          <p>${t.desc}</p>

        </div>

        <div class="task-reward">⭐</div>

      </div>`;

    }).join('');



    $$('.task-check[data-task-toggle]').forEach(btn => btn.addEventListener('click', () => {

      const id = btn.dataset.taskToggle;

      const st = getDailyState();

      st.done[id] = !st.done[id];

      setDailyState(st);

      renderDaily();

      renderWeekChart();

      refreshHomeProgress();

      if (st.done[id]) speak('Жарайсың! Жұлдызша алдың!');

    }));



    const count = Object.values(state.done).filter(Boolean).length;

    $('#todayStars').textContent = String(count);

    const cel = $('#dailyCelebration');

    if (count === 0) { cel.className = 'daily-celebration'; cel.textContent = ''; }

    else if (count < 3) { cel.className = 'daily-celebration show'; cel.textContent = `Жақсы бастама! Бүгін ${count} жұлдызша жинадыңыз. Жалғастырайық!`; }

    else { cel.className = 'daily-celebration show'; cel.textContent = 'Керемет! Бүгінгі 3 қадам толық орындалды! Сіз бен балаңызға рақмет! 🌟🌟🌟'; }

  }



  function refreshHomeProgress() {

    const c = getStarTotalForDate(todayISO());

    $('#homeProgressValue').textContent = `${c}/3`;

  }



  function renderWeekChart() {

    const wrap = $('#weekChart');

    const days = [];

    for (let i = 6; i >= 0; i--) {

      const d = new Date();

      d.setDate(d.getDate() - i);

      const iso = d.toISOString().slice(0,10); // local approximation ok for chart

      // better local iso

      const off = d.getTimezoneOffset();

      const local = new Date(d.getTime() - off*60000);

      const localIso = local.toISOString().slice(0,10);

      days.push({ date: local, iso: localIso, val: getStarTotalForDate(localIso) });

    }

    // fix: recompute using localIso for today key consistency

    // actually our todayISO uses local; so we should match.

    // rebuild with same method

    const days2 = [];

    for (let i = 6; i >= 0; i--) {

      const d = new Date();

      d.setDate(d.getDate() - i);

      const off = d.getTimezoneOffset();

      const local = new Date(d.getTime() - off*60000);

      const iso = local.toISOString().slice(0,10);

      days2.push({ date: d, iso, val: getStarTotalForDate(iso) });

    }

    const today = todayISO();

    wrap.innerHTML = days2.map(day => {

      const h = (day.val / 3) * 100;

      const isToday = day.iso === today;

      return `

        <div class="week-col ${isToday ? 'today' : ''}">

          <div class="week-val">${day.val > 0 ? day.val + '⭐' : ''}</div>

          <div class="week-bars" aria-label="${fmtDate(day.iso)}: ${day.val} жұлдызша">

            <div class="week-bar ${day.val === 0 ? 'empty' : ''}" style="height:${h}%"></div>

          </div>

          <div class="week-day">${dayNameShort(day.date)}</div>

        </div>`;

    }).join('');



    const sum = days2.reduce((a,b)=>a+b.val,0);

    $('#weekSummary').textContent = `Соңғы 7 күнде жиналды: ${sum} жұлдызша. ${sum >= 15 ? 'Керемет тұрақтылық!' : sum >= 7 ? 'Жақсы қарқын, жалғастырыңыз!' : 'Кішкентай қадамнан бастаңыз — бәрі де есептеледі.'}`;

  }



  // star for actions (gamification, lightweight)

  function addStarForAction(kind) {

    // add a "bonus" star record (not part of 3 daily tasks, but a positive feedback)

    // We keep it simple: show a small visual praise and count toward today's total in storage (separate)

    const key = 'jk_bonus_' + todayISO();

    const bonus = store.get(key, { count: 0 });

    // don't over-count; limit small bonus

    if (bonus.count < 10) {

      bonus.count += 1;

      store.set(key, bonus);

    }

  }



  function burstPraise() {

    // small accessible feedback in hero pill

    refreshHomeProgress();

  }

  // ---------- Diary ----------

  function getDiary() { return store.get('jk_diary', []); }

  function setDiary(list) { store.set('jk_diary', list); }



  function renderDiary() {

    const list = getDiary().sort((a,b) => (b.date || '').localeCompare(a.date || ''));

    const wrap = $('#diaryList');

    if (!list.length) {

      wrap.innerHTML = `<div class="diary-empty">Әзірге жазба жоқ. Алғашқы кішкентай жетістікті жазып көріңіз.</div>`;

      return;

    }

    wrap.innerHTML = list.map(item => `

      <div class="diary-item">

        <div class="diary-item-top">

          <h5>${escapeHtml(item.title)}</h5>

          <button class="diary-del" data-del-diary="${item.id}" aria-label="Жазбаны өшіру" title="Өшіру">×</button>

        </div>

        <div class="diary-meta">

          <span class="diary-badge date">${fmtDate(item.date)}</span>

          <span class="diary-badge">${escapeHtml(item.area || '')}</span>

        </div>

        ${item.note ? `<p>${escapeHtml(item.note)}</p>` : ''}

      </div>

    `).join('');



    $$('.diary-del[data-del-diary]').forEach(btn => btn.addEventListener('click', () => {

      const id = btn.dataset.delDiary;

      if (!confirm('Бұл жазбаны өшіру керек пе?')) return;

      setDiary(getDiary().filter(x => x.id !== id));

      renderDiary();

    }));

  }



  $('#diaryForm').addEventListener('submit', (e) => {

    e.preventDefault();

    const title = $('#diaryTitle').value.trim();

    if (!title) return;

    const entry = {

      id: uid(),

      date: $('#diaryDate').value || todayISO(),

      title,

      area: $('#diaryArea').value,

      note: $('#diaryNote').value.trim()

    };

    const list = getDiary();

    list.push(entry);

    setDiary(list);

    $('#diaryForm').reset();

    $('#diaryDate').value = todayISO();

    renderDiary();

    speak('Жетістік сақталды!');

    // small inline confirmation

    const btn = $('#diaryForm button[type="submit"]');

    const old = btn.textContent;

    btn.textContent = 'Сақталды ✓';

    btn.disabled = true;

    setTimeout(() => { btn.textContent = old; btn.disabled = false; }, 1400);

  });



  $('#clearDiaryBtn').addEventListener('click', () => {

    if (!getDiary().length) return;

    if (!confirm('Барлық жетістік жазбасын өшіру керек пе?')) return;

    setDiary([]);

    renderDiary();

  });



  // ---------- Chat / Aiyala ----------

  const aiylaAnswers = {

    refuse: {

      q: 'Балам тапсырманы орындаудан бас тартса не істеймін?',

      a: 'Бұл жиі кездеседі. Тапсырманы кішірейтіңіз (2–3 минут), таңдау беріңіз («қызыл ма, көк пе?»), және жеңіл сәттен бастаңыз. Орындалған бөлігін бірден мақтаңыз. Мәжбүрлемеңіз — жайлы орта маңызды. 😊'

    },

    organize: {

      q: 'Үйде сабақты қалай ұйымдастырамын?',

      a: 'Күніне 10–15 минуттан бастаңыз. Бір уақытта бір ғана мақсат қойыңыз. Тыныш орын таңдаңыз, бала сергек кезде жасаңыз. Сабақты сәтті аяқтаңыз — балада «мен істей алдым» сезімі қалсын.'

    },

    newskill: {

      q: 'Бала жаңа дағдыларды қалай меңгереді?',

      a: 'Қайталау арқылы. Дағдыны ұсақ қадамға бөліңіз, алдымен бірге орындаңыз, кейін көмекті азайтыңыз. Көрнекілік (сурет, карточка) өте пайдалы. Қате — үйрену бөлігі, сабыр сақтаңыз.'

    },

    independence: {

      q: 'Баланың өздігінен әрекет етуін қалай қолдаймын?',

      a: 'Кішкентай таңдау беріңіз, уақыт беріңіз, асықтырмаңыз. Бала орнына бәрін істеп бермеңіз — күтіп көру де маңызды. Талпынысын мақтаңыз, нәтижесі мінсіз болмаса да.'

    },

    communication: {

      q: 'Баламен қарым-қатынасты қалай жақсартамын?',

      a: 'Күніне 10–15 минут тек балаға арналған уақыт бөліңіз. Оның қызығушылығына қосылыңыз. Эмоциясын атаңыз: «Сен қуанып тұрсың». Көп сұрақ емес, жылы назар маңызды.'

    },

    tired: {

      q: 'Шаршадым, не істеймін?',

      a: 'Өзіңізге қамқор болу — маңызды. 10 минут демалыс, тыныс алу, жақын адаммен сөйлесу көмектеседі. Сіз жалғыз емессіз. Кішкентай қадам да — үлкен еңбек. 💛'

    }

  };



  function addChatMessage(text, who='aiyla') {

    const wrap = $('#chatMessages');

    const div = document.createElement('div');

    div.className = `msg msg-${who}`;

    div.innerHTML = `<div class="msg-bubble">${escapeHtml(text)}</div>`;

    wrap.appendChild(div);

    wrap.scrollTop = wrap.scrollHeight;

  }



  function handleAsk(key) {

    const item = aiylaAnswers[key];

    if (!item) return;

    addChatMessage(item.q, 'user');

    setTimeout(() => {

      addChatMessage(item.a, 'aiyla');

      speak(item.a);

    }, 250);

  }



  $$('.quick-btn[data-ask]').forEach(btn => btn.addEventListener('click', () => handleAsk(btn.dataset.ask)));



  // Sound toggles

  $('#soundToggle').addEventListener('click', () => { settings.sound = !settings.sound; saveSettings(); applySettings(); if (settings.sound) speak('Дыбыс қосылды.'); });

  $('#soundToggle2').addEventListener('change', (e) => { settings.sound = e.target.checked; saveSettings(); applySettings(); if (settings.sound) speak('Дыбыс қосылды.'); });

  $('#motionToggle').addEventListener('change', (e) => { settings.reduceMotion = e.target.checked; saveSettings(); applySettings(); });



  // ---------- Init ----------

  function init() {

    applySettings();

    renderUnderstand('intellect');

    renderExercises();

    renderColors();

    renderShapes();

    renderSort();

    renderSize();

    renderMatch();

    renderDiff();

    renderArtic();

    renderSkill('wash');

    renderEmotions();

    renderSpecialists();

    renderLibrary();

    renderDaily();

    renderDiary();

    renderWeekChart();

    refreshHomeProgress();



    // default date

    $('#diaryDate').value = todayISO();



    // open preview of first material

    openPreview(materials[0].id);



    // route from hash

    const route = (location.hash || '#home').replace('#','');

    const exists = $(`#page-${route}`);

    showPage(exists ? route : 'home', { updateHash: false, noScroll: true });



    // make nav close on outside click

    document.addEventListener('click', (e) => {

      const nav = $('#mainNav');

      const toggle = $('#menuToggle');

      if (!nav.contains(e.target) && !toggle.contains(e.target)) {

        nav.classList.remove('open');

        toggle.setAttribute('aria-expanded', 'false');

      }

    });

  }



  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);

  else init();



})();

