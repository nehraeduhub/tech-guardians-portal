/* Cyber Fouji Samachar — reader hub: Issues, Careers, Learn, Experts, Stay Safe, Write for us.
   Uses window.TGN (exported by news.js). No inline scripts: everything is attached here (strict CSP). */
(function () {
  'use strict';
  const N = window.TGN; if (!N) return;
  const { S, esc, safeUrl, getJSON, shortDate, longDate } = N;
  const $ = (id) => document.getElementById(id);
  const hi = () => S.lang === 'hi';
  const P = (h, e) => (hi() ? h : e);
  const link = (o, label) => (safeUrl(o.link) ? '<a class="hb-go" href="' + esc(safeUrl(o.link)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(label || P('खोलें', 'Open')) + ' ↗</a>' : '');
  const seeds = (kinds) => (window.TG_LEARN || []).filter((x) => kinds.indexOf(x.kind) !== -1);
  const KIND = { job: ['💼', 'Job', 'नौकरी'], internship: ['🧑‍🎓', 'Internship', 'इंटर्नशिप'], career: ['🚀', 'Career', 'करियर'], course: ['🎓', 'Course', 'कोर्स'], cert: ['📜', 'Certification', 'सर्टिफिकेशन'], ctf: ['🏁', 'CTF', 'CTF'], workshop: ['🛠️', 'Workshop', 'वर्कशॉप'], conference: ['🎤', 'Conference', 'कॉन्फ्रेंस'], webinar: ['💻', 'Webinar', 'वेबिनार'], scholarship: ['🏅', 'Scholarship', 'छात्रवृत्ति'] };
  const kName = (k) => (KIND[k] ? (hi() ? KIND[k][2] : KIND[k][1]) : k);
  const kIco = (k) => (KIND[k] ? KIND[k][0] : '📌');
  const dueTxt = (o) => (o.date ? (o.dateType === 'on' ? P('तारीख: ', 'On ') : P('अंतिम तिथि: ', 'Apply by ')) + shortDate(o.date) : '');
  const card = (o, mark) => '<article class="hb-card' + (o.featured ? ' feat' : '') + '"><div class="hb-k">' + kIco(o.kind) + ' ' + esc(kName(o.kind)) + (o.featured ? ' · ⭐' : '') + (mark ? ' · <i>' + esc(mark) + '</i>' : '') + '</div><h3>' + esc(o.title) + '</h3><div class="hb-m">' + esc([o.org, o.place, dueTxt(o), o.cost].filter(Boolean).join(' · ')) + '</div>' + (o.note ? '<p>' + esc(o.note) + '</p>' : '') + link(o) + '</article>';
  const head = (t, sub) => '<div class="hb-hero"><img src="/img/cyber-fouji-bsf.png" alt="Cyber Fouji"/><div><h2>' + esc(t) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>';
  const comm = () => N.comm();
  const put = (id, html) => { const el = $('v-' + id); if (el) el.innerHTML = html; };

  /* ---------- Issues ---------- */
  function addDays(d, k) { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + k); return x.toISOString().slice(0, 10); }
  function issues() {
    const at = S.publishAt || '5:30 AM IST'; const today = S.today || (S.dates[0] && S.dates[0].date) || '';
    const have = new Set(S.dates.map((d) => d.date)); const up = [];
    if (today) { if (!have.has(today)) up.push(today); for (let i = 1; i <= 6; i++) up.push(addDays(today, i)); }
    put('archive', head(P('अंक — सभी पिछले और आने वाले अंक', 'Issues — all past and upcoming editions'), P('हर दिन एक नया अंक छपता है — सुबह ', 'A new issue is published every day at ') + '<b>' + esc(at) + '</b>' + P('। दिन भर की ताज़ा ख़बरें “Live Wire” में।', '. News during the day appears in the Live Wire tab.')) +
      '<h3 class="hb-h">' + P('आने वाले अंक', 'Upcoming issues') + '</h3><div class="hb-up">' + up.map((d, i) => '<div class="hb-upc' + (d === today && !have.has(d) ? ' now' : '') + '"><b>' + esc(shortDate(d)) + '</b><span>' + (d === today && !have.has(d) ? P('आज का अंक तैयार हो रहा है', 'Today’s issue is being prepared') : P('प्रकाशन: ', 'Publishes ') + esc(at)) + '</span></div>').join('') + '</div>' +
      '<h3 class="hb-h">' + P('पिछले अंक', 'Past issues') + ' <small>(' + S.dates.length + ')</small></h3>' +
      (S.dates.length ? '<div class="hb-iss">' + S.dates.map((d) => '<div class="hb-is"><div class="hb-isc">' + (d.lead && (d.lead.image || d.lead.url) ? N.imgTag(d.lead, '') : '📰') + '</div><div class="hb-isb"><div class="hb-isv">Vol. 1 · No. ' + esc(d.no) + '</div><b>' + esc(shortDate(d.date)) + '</b><p>' + esc(d.lead ? d.lead.headline : '') + '</p><div class="hb-row"><button type="button" class="hb-btn" data-edition="' + esc(d.date) + '">' + P('पढ़ें', 'Read') + '</button><button type="button" class="hb-btn alt" data-dlissue="' + esc(d.date) + '">⬇ PDF</button></div></div></div>').join('') + '</div>' : '<div class="empty">' + P('पहला अंक जल्द ही आएगा।', 'The first issue will appear soon.') + '</div>'));
  }

  /* ---------- Careers ---------- */
  const JOB_KINDS = ['job', 'internship', 'career'];
  const C = { f: 'all' };
  const sectorTag = (o) => (o.sector === 'govt' ? '🏛️ ' + P('सरकारी', 'Government') : o.sector === 'pvt' ? '🏢 ' + P('प्राइवेट', 'Private') : '');
  const jobCard = (o, mark) => '<article class="hb-card' + (o.featured ? ' feat' : '') + '"><div class="hb-k">' + kIco(o.kind) + ' ' + esc(kName(o.kind)) + (sectorTag(o) ? ' · ' + sectorTag(o) : '') + (mark ? ' · <i>' + esc(mark) + '</i>' : '') + '</div><h3>' + esc(o.title) + '</h3><div class="hb-m">' + esc(o.org || '') + '</div>' +
    (o.place ? '<div class="hb-loc">📍 ' + esc(o.place) + '</div>' : '') + (o.date ? '<div class="hb-loc">⏳ ' + esc(dueTxt(o)) + '</div>' : '') + (o.cost ? '<div class="hb-m">' + esc(o.cost) + '</div>' : '') + (o.note ? '<p>' + esc(o.note) + '</p>' : '') + (safeUrl(o.link) ? '<a class="hb-btn" href="' + esc(safeUrl(o.link)) + '" target="_blank" rel="noopener noreferrer nofollow">' + P('आवेदन करें', 'Apply') + ' ↗</a>' : '') + '</article>';
  function careers() {
    const wa = (S.site && S.site.whatsapp) || '#'; const f = C.f;
    const ok = (o) => f === 'all' || (f === 'govt' && o.sector === 'govt') || (f === 'pvt' && o.sector === 'pvt') || (f === 'internship' && o.kind === 'internship') || (f === 'career' && o.kind === 'career');
    const mine = (comm().opps || []).filter((o) => JOB_KINDS.indexOf(o.kind) !== -1).filter(ok); const sd = seeds(JOB_KINDS).filter(ok);
    const chips = [['all', P('सभी', 'All')], ['govt', '🏛️ ' + P('सरकारी', 'Government')], ['pvt', '🏢 ' + P('प्राइवेट', 'Private')], ['internship', '🧑‍🎓 ' + P('इंटर्नशिप', 'Internships')], ['career', '🚀 ' + P('करियर', 'Careers')]];
    put('careers', head(P('करियर — सरकारी और प्राइवेट नौकरी, इंटर्नशिप', 'Careers — government & private jobs, internships'), P('साइबर सिक्योरिटी, डिजिटल फोरेंसिक और जुड़े क्षेत्रों में अवसर: जगह (location) और आवेदन लिंक के साथ।', 'Opportunities in Cyber Security, Digital Forensics and related fields — with location and the link to apply.')) +
      '<div class="hb-warn">⚠️ ' + P('<b>सावधान:</b> असली संस्था नौकरी के लिए पैसे नहीं माँगती। आवेदन हमेशा आधिकारिक वेबसाइट पर ही करें। रिक्तियाँ और अंतिम तिथि बदलती रहती हैं — आवेदन से पहले आधिकारिक नोटिस ज़रूर पढ़ें।', '<b>Be careful:</b> a real employer never asks for money to give you a job. Apply only on the official website. Vacancies and last dates change — read the official notice before you apply.') + '</div>' +
      '<div class="hb-chips">' + chips.map((c) => '<button type="button" class="hb-chip" aria-pressed="' + (f === c[0]) + '" data-cf="' + c[0] + '">' + esc(c[1]) + '</button>').join('') + '</div>' +
      '<h3 class="hb-h">' + P('ताज़ा रिक्तियाँ (हमारी टीम द्वारा जाँची गई)', 'Latest openings (checked by our desk)') + '</h3>' +
      (mine.length ? '<div class="hb-grid">' + mine.map((o) => jobCard(o)).join('') + '</div>' : '<div class="empty">' + P('इस श्रेणी में अभी कोई नई रिक्ति दर्ज नहीं है। नीचे आधिकारिक भर्ती पोर्टल देखें।', 'No new opening listed in this category yet. Use the official recruitment portals below.') + '</div>') +
      '<h3 class="hb-h">' + P('भारत की खुली रिक्तियाँ — पद अनुसार, लाइव', 'Open vacancies in India — post-wise, live') + ' <small>(' + (N.jobs ? N.jobs().length : 0) + ')</small></h3>' +
      ((N.jobs && N.jobs().length) ? '<p class="muted">' + P('सिर्फ़ भारत के पद। निजी नौकरियाँ Adzuna India आदि से और सरकारी भर्ती सूचनाएँ सार्वजनिक फ़ीड से हर कुछ घंटों में अपने-आप आती हैं। आवेदन से पहले आधिकारिक नोटिस ज़रूर पढ़ें।', 'India-only posts. Private jobs come from Adzuna India and other boards, government notices from public feeds, refreshed every few hours. Read the official notice before you apply.') + '</p><div class="hb-grid">' + N.jobs().filter((j) => C.f === 'all' || (C.f === 'govt' && j.sector === 'govt') || (C.f === 'pvt' && j.sector !== 'govt') || C.f === 'internship' || C.f === 'career').map((j) => jobCard({ kind: 'job', sector: j.sector || 'pvt', title: j.title, org: j.company, place: j.location, cost: [j.type, j.posted ? P('पोस्ट: ', 'Posted ') + shortDate(j.posted) : ''].filter(Boolean).join(' · '), note: P('स्रोत: ', 'via ') + j.via, link: j.link })).join('') + '</div>' : '<div class="empty">' + P('अभी जॉब बोर्ड से सूची उपलब्ध नहीं है।', 'The job-board list is not available right now.') + '</div>') +
      '<h3 class="hb-h">' + P('आधिकारिक भर्ती पोर्टल — जहाँ रिक्तियाँ मिलती हैं', 'Official recruitment portals — where the live vacancies are') + '</h3><div class="hb-grid">' + sd.map((o) => jobCard(o)).join('') + '</div>' +
      '<div class="hb-cta"><b>' + P('आपकी संस्था में ओपनिंग है?', 'Hiring at your organisation?') + '</b> ' + P('पद, जगह और आवेदन लिंक भेजें — हम जाँच कर छापेंगे (नौकरी/इंटर्नशिप की लिस्टिंग निःशुल्क)।', 'Send the post, location and apply link — we verify and publish it (job and internship listings are free).') + ' <a class="hb-btn" href="' + esc(wa) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>');
  }

  /* ---------- Learn & events ---------- */
  const LK = ['course', 'cert', 'ctf', 'workshop', 'conference', 'webinar'];
  const L = { kind: 'all', q: '' };
  function learn() {
    const mine = (comm().opps || []).filter((o) => LK.indexOf(o.kind) !== -1); const all = mine.map((o) => ({ o, mine: true })).concat(seeds(LK).map((o) => ({ o, mine: false })));
    const q = L.q.toLowerCase(); const list = all.filter((x) => (L.kind === 'all' || x.o.kind === L.kind) && (!q || (x.o.title + ' ' + x.o.org + ' ' + (x.o.note || '')).toLowerCase().indexOf(q) !== -1));
    put('learn', head(P('सीखें और इवेंट — कोर्स, CTF, वर्कशॉप, कॉन्फ्रेंस, वेबिनार', 'Learn & Events — courses, CTFs, workshops, conferences, webinars'), P('मुफ़्त और कम खर्च वाले सीखने के अवसर। तारीख और ऑफ़र बदलते रहते हैं — आधिकारिक साइट पर जाँचें।', 'Free and low-cost ways to learn. Dates and offers change — always check the official site.')) +
      '<div class="hb-chips" role="tablist"><button type="button" class="hb-chip" aria-pressed="' + (L.kind === 'all') + '" data-lk="all">' + P('सभी', 'All') + '</button>' + LK.map((k) => '<button type="button" class="hb-chip" aria-pressed="' + (L.kind === k) + '" data-lk="' + k + '">' + kIco(k) + ' ' + esc(kName(k)) + '</button>').join('') + '</div>' +
      '<input id="lq" class="hb-q" type="search" value="' + esc(L.q) + '" placeholder="' + P('खोजें…', 'Search…') + '" aria-label="Search"/>' +
      (list.length ? '<div class="hb-grid">' + list.map((x) => card(x.o, x.mine ? P('नया', 'new') : '')).join('') + '</div>' : '<div class="empty">' + P('कुछ नहीं मिला।', 'Nothing matches.') + '</div>'));
    const q2 = $('lq'); if (q2 && L.focus) { q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length); }
  }

  /* ---------- Experts ---------- */
  function experts() {
    const list = comm().interviews || [];
    const one = (iv) => {
      const A = (x, y) => (hi() && y ? y : x);
      return '<article class="hb-iv"><div class="hb-ivh">' + (iv.photo ? '<img src="' + esc(iv.photo) + '" alt="" data-hide-on-error="1"/>' : '<span class="hb-ava">🎙️</span>') + '<div><h3>' + esc(iv.name) + '</h3><div class="hb-m">' + esc([iv.role, iv.org].filter(Boolean).join(' · ')) + ' · ' + esc(shortDate(iv.date)) + '</div></div></div>' +
        '<h4>' + esc(A(iv.topic, iv.topicHi)) + '</h4><p>' + esc(A(iv.intro, iv.introHi)) + '</p>' + (iv.qa || []).map((x) => '<div class="hb-qa"><b>Q. ' + esc(x.q) + '</b><p>' + esc(x.a) + '</p></div>').join('') + link(iv, P('पूरा साक्षात्कार', 'Full interview')) + '</article>';
    };
    put('experts', head(P('विशेषज्ञों से बातचीत', 'Expert interviews'), P('साइबर सिक्योरिटी और डिजिटल फोरेंसिक में काम करने वाले पेशेवरों के अनुभव और सलाह।', 'Insights and guidance from professionals working in Cyber Security and Digital Forensics.')) +
      (list.length ? list.map(one).join('') : '<div class="hb-cta"><b>' + P('जल्द आ रहा है', 'Coming soon') + '</b> — ' + P('हम हर अंक के लिए विशेषज्ञों से बातचीत जुटा रहे हैं। अगर आप इस क्षेत्र में काम करते हैं और अपना अनुभव साझा करना चाहते हैं, तो “Write for us” पेज से संपर्क करें।', 'we are lining up interviews with experts for every issue. If you work in this field and would like to share your experience, get in touch through the “Write for us” page.') + '</div>') +
      '<div class="hb-cta">' + P('इंटरव्यू देना चाहते हैं?', 'Want to be interviewed?') + ' <button type="button" class="hb-btn" data-view-go="write">' + P('हमसे जुड़ें', 'Get in touch') + '</button></div>');
  }

  /* ---------- Stay safe ---------- */
  let SAFE = null, safeBusy = false;
  const CHECK = [
    ['दो-चरण सत्यापन (2FA) हर ज़रूरी खाते पर चालू करें।', 'Turn on two-factor authentication (2FA) on every important account.'],
    ['OTP, PIN, CVV या पासवर्ड किसी को न बताएं — बैंक भी नहीं माँगता।', 'Never share an OTP, PIN, CVV or password — not even with “the bank”.'],
    ['अनजान लिंक और APK फ़ाइलें न खोलें; ऐप सिर्फ़ Play Store / App Store से लें।', 'Don’t open unknown links or APK files; install apps only from the official stores.'],
    ['“डिजिटल अरेस्ट” असली नहीं होता — पुलिस या CBI वीडियो कॉल पर गिरफ़्तारी नहीं करती।', '“Digital arrest” is not real — no agency arrests anyone over a video call.'],
    ['हर खाते का अलग और लंबा पासवर्ड रखें; पासवर्ड मैनेजर इस्तेमाल करें।', 'Use a long, different password for every account; use a password manager.'],
    ['फ़ोन और ऐप समय पर अपडेट करें, और ज़रूरी फ़ाइलों का बैकअप रखें।', 'Keep your phone and apps updated and back up important files.'],
    ['फ्रॉड होने पर तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर शिकायत करें — पहला घंटा सबसे ज़रूरी है।', 'If you are defrauded, call 1930 or report on cybercrime.gov.in at once — the first hour matters most.'],
    ['सार्वजनिक Wi-Fi पर बैंकिंग न करें; अनजान QR को स्कैन करके पैसे न भेजें।', 'Avoid banking on public Wi-Fi; never scan a QR code to “receive” money.'],
  ];
  function loadSafe() {
    if (SAFE || safeBusy) return; safeBusy = true;
    const dates = S.dates.slice(0, 5).map((d) => d.date);
    Promise.all(dates.map((d) => getJSON('/api/edition.php?date=' + encodeURIComponent(d)).then((r) => r.edition).catch(() => null))).then((eds) => {
      const out = []; eds.forEach((e) => { if (e) (e.stories || []).forEach((s) => { if (!s.hidden) out.push(s); }); });
      SAFE = out; safeBusy = false; if (S.view === 'safe') safe();
    });
  }
  const sCard = (s, tag) => { const t = N.T(s); const first = N.paras(t.body)[0] || t.standfirst || ''; return '<article class="hb-card"><div class="hb-k">' + esc(tag) + (s.severity ? ' · ' + esc(s.severity) : '') + '</div><h3>' + esc(t.headline) + '</h3><p>' + esc(N.words(first, 48)) + '</p>' + (t.action ? '<p class="hb-do"><b>' + P('क्या करें: ', 'What to do: ') + '</b>' + esc(N.words(t.action, 30)) + '</p>' : '') + '<div class="hb-m">' + esc(s.source) + ' · ' + esc(shortDate(String(s.date || '').slice(0, 10) || '')) + '</div>' + (safeUrl(s.url) ? '<a class="hb-go" href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + P('स्रोत', 'Source') + ' ↗</a>' : '') + '</article>'; };
  function safe() {
    if (!SAFE) loadSafe();
    const all = SAFE || (S.ed ? S.ed.stories : []);
    const cases = all.filter((s) => s.section === 'crime').slice(0, 6);
    const threats = all.filter((s) => (s.section === 'alert' || s.section === 'breach') && /critical|high/i.test(s.severity || '')).slice(0, 6);
    const tips = (window.TG_TIPS || []).concat((window.TG_BANK && window.TG_BANK.tips) || []).filter((t) => t && (t.en || t.hi)); const day = Math.floor(Date.now() / 864e5);
    const tp = []; for (let i = 0; i < Math.min(6, tips.length); i++) tp.push(tips[(day + i) % tips.length]);
    put('safe', head(P('सुरक्षित रहें — असली केस, ताज़ा ख़तरे और आसान उपाय', 'Stay Safe — real cases, recent threats & simple fixes'), P('आम लोगों के लिए आसान भाषा में।', 'In plain words for everyone.')) +
      '<div class="hb-help">🚨 <b>1930</b> ' + P('राष्ट्रीय साइबर हेल्पलाइन', 'National Cyber Helpline') + ' · cybercrime.gov.in · ' + P('फ्रॉड के पहले घंटे में शिकायत करें', 'report within the first hour') + '</div>' +
      '<h3 class="hb-h">📰 ' + P('असली साइबर अपराध के केस', 'Real cybercrime cases') + '</h3>' + (cases.length ? '<div class="hb-grid">' + cases.map((s) => sCard(s, P('केस', 'Case'))).join('') + '</div>' : '<div class="empty">' + (SAFE ? P('हाल के अंकों में कोई केस नहीं।', 'No cases in recent issues.') : P('लोड हो रहा है…', 'Loading…')) + '</div>') +
      '<h3 class="hb-h">⚠️ ' + P('ताज़ा साइबर ख़तरे', 'Recent cyber threats') + '</h3>' + (threats.length ? '<div class="hb-grid">' + threats.map((s) => sCard(s, P('ख़तरा', 'Threat'))).join('') + '</div>' : '<div class="empty">' + (SAFE ? P('हाल के अंकों में कोई गंभीर अलर्ट नहीं।', 'No high-severity alerts in recent issues.') : P('लोड हो रहा है…', 'Loading…')) + '</div>') +
      '<h3 class="hb-h">💡 ' + P('सुरक्षा टिप्स', 'Safety tips') + '</h3><div class="hb-grid">' + tp.map((t) => '<article class="hb-card tip"><p>' + esc(hi() && t.hi ? t.hi : (t.en || t.hi)) + '</p></article>').join('') + '</div>' +
      '<h3 class="hb-h">✅ ' + P('आसान बचाव की सूची', 'Simple prevention checklist') + '</h3><ul class="hb-chk">' + CHECK.map((c) => '<li>' + esc(hi() ? c[0] : c[1]) + '</li>').join('') + '</ul>');
  }

  /* ---------- Write for us ---------- */
  function write() {
    const vo = comm().voices || [];
    put('write', head(P('हमारे लिए लिखें — छात्रों और युवा शोधकर्ताओं के लिए', 'Write for us — students & young researchers'), P('साइबर सिक्योरिटी, डिजिटल फोरेंसिक और जुड़े विषयों पर अपने लेख, रिसर्च अपडेट और प्रैक्टिकल राइट-अप भेजें।', 'Send your articles, research updates and practical write-ups on Cyber Security, Digital Forensics and related topics.')) +
      '<div class="hb-two"><div><ul class="hb-chk plain"><li>' + P('आपका अपना काम होना चाहिए (कॉपी-पेस्ट नहीं)।', 'It must be your own work — no copy-paste.') + '</li><li>' + P('300+ अक्षर; स्रोत/लिंक जोड़ें।', 'At least 300 characters; add sources and links.') + '</li><li>' + P('CTF write-up, फोरेंसिक केस (बिना निजी जानकारी), टूल रिव्यू, रिसर्च नोट — सब चलेगा।', 'CTF write-ups, forensic case notes (no private data), tool reviews, research notes — all welcome.') + '</li><li>' + P('कोई अवैध हैकिंग गाइड नहीं; सिर्फ़ अनुमति वाले सिस्टम पर।', 'No guides for illegal hacking — only systems you are authorised to test.') + '</li><li>' + P('संपादक जाँच कर चुनिंदा लेख आपके नाम और संस्था के साथ छापेंगे। आपका ईमेल कभी नहीं छपेगा।', 'Our editor reviews every piece; selected ones are published with your name and institution. Your email is never shown.') + '</li></ul></div>' +
      '<form id="wf" class="hb-form" novalidate><div class="hb-fg"><label>' + P('नाम *', 'Name *') + '<input name="name" required maxlength="80" autocomplete="name"/></label><label>' + P('संस्था / कॉलेज', 'Institution / college') + '<input name="org" maxlength="120"/></label><label>Email *<input name="email" type="email" required maxlength="120" autocomplete="email"/></label><label>' + P('प्रकार', 'Type') + '<select name="kind"><option value="article">' + P('लेख', 'Article') + '</option><option value="research">' + P('रिसर्च अपडेट', 'Research update') + '</option><option value="writeup">' + P('प्रैक्टिकल राइट-अप / CTF', 'Practical write-up / CTF') + '</option><option value="tool">' + P('टूल', 'Tool') + '</option></select></label></div>' +
      '<label>' + P('शीर्षक *', 'Title *') + '<input name="title" required maxlength="140"/></label><label>' + P('आपका लेख * (कम से कम 300 अक्षर)', 'Your text * (at least 300 characters)') + '<textarea name="body" rows="10" required maxlength="6000"></textarea></label>' +
      '<label>' + P('लिंक (अधिकतम 3, https://)', 'Links (up to 3, https://)') + '<input name="l1" type="url" placeholder="https://"/><input name="l2" type="url" placeholder="https://"/><input name="l3" type="url" placeholder="https://"/></label>' +
      '<div class="hb-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"/></label></div>' +
      '<label class="hb-ck"><input type="checkbox" name="consent"/> ' + P('मैं पुष्टि करता/करती हूँ कि यह मेरा अपना काम है और मैं इसे संपादन के बाद छापने की अनुमति देता/देती हूँ।', 'I confirm this is my own work and allow it to be published after editing.') + '</label>' +
      '<button class="hb-btn" type="submit">' + P('भेजें', 'Submit') + '</button><p id="wmsg" class="hb-msg" role="status"></p></form></div>' +
      '<h3 class="hb-h">🎓 ' + P('छात्र आवाज़ें', 'Student voices') + '</h3>' + (vo.length ? '<div class="hb-grid">' + vo.map((x) => '<article class="hb-card"><div class="hb-k">' + esc(x.kind || 'article') + '</div><h3>' + esc(x.title) + '</h3><div class="hb-m">' + esc(x.name) + (x.org ? ' · ' + esc(x.org) : '') + (x.date ? ' · ' + esc(shortDate(x.date)) : '') + '</div><p class="hb-full">' + esc(x.body) + '</p>' + (x.links || []).map((u) => '<a class="hb-go" href="' + esc(safeUrl(u)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(u.replace(/^https?:\/\//, '').slice(0, 40)) + ' ↗</a>').join(' ') + '</article>').join('') + '</div>' : '<div class="empty">' + P('पहला लेख आपका हो सकता है!', 'The first article could be yours!') + '</div>'));
  }

  document.addEventListener('submit', (e) => {
    const f = e.target; if (!f || f.id !== 'wf') return; e.preventDefault();
    const m = $('wmsg'); const fd = new FormData(f); const g = (k) => String(fd.get(k) || '').trim(); const btn = f.querySelector('button[type=submit]');
    const body = { name: g('name'), org: g('org'), email: g('email'), kind: g('kind'), title: g('title'), body: g('body'), links: [g('l1'), g('l2'), g('l3')].filter(Boolean), consent: fd.get('consent') === 'on', website: g('website') };
    if (body.body.length < 300) { m.textContent = P('कृपया कम से कम 300 अक्षर लिखें।', 'Please write at least 300 characters.'); m.className = 'hb-msg bad'; return; }
    btn.disabled = true; m.className = 'hb-msg'; m.textContent = '…';
    fetch('/api/submit.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json().catch(() => ({}))).then((d) => {
      if (d && d.ok) { f.reset(); m.className = 'hb-msg ok'; m.textContent = P('धन्यवाद! आपका लेख संपादक को मिल गया। जाँच के बाद छपेगा।', 'Thank you! Your piece has reached the editor. It will be published after review.'); }
      else { m.className = 'hb-msg bad'; m.textContent = (d && d.error) || P('भेजा नहीं जा सका। कृपया दोबारा कोशिश करें।', 'Could not send. Please try again.'); }
    }).catch(() => { m.className = 'hb-msg bad'; m.textContent = P('नेटवर्क की समस्या। दोबारा कोशिश करें।', 'Network problem. Please try again.'); }).then(() => { btn.disabled = false; });
  });
  document.addEventListener('click', (e) => {
    const cf = e.target.closest('[data-cf]'); if (cf) { C.f = cf.dataset.cf; careers(); return; }
    const c = e.target.closest('[data-lk]'); if (c) { L.kind = c.dataset.lk; L.focus = false; learn(); return; }
    const d = e.target.closest('[data-dlissue]'); if (d) { e.preventDefault(); if (d.disabled) return; const t = d.textContent; d.disabled = true; d.textContent = '…'; Promise.resolve(N.downloadIssue(d.dataset.dlissue)).then(() => { d.disabled = false; d.textContent = t; }); }
  });
  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'lq') { L.q = e.target.value; L.focus = true; learn(); } });

  N.views.archive = issues; N.views.careers = careers; N.views.learn = learn; N.views.experts = experts; N.views.safe = safe; N.views.write = write;
  if (S.view && N.views[S.view]) N.views[S.view]();
})();
