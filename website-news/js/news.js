/* Cyber Fouji Samachar - front end (no inline scripts, strict CSP). */
(function () {
  'use strict';
  const C = window.TG_NEWS || {};
  let TITLE = 'Cyber Fouji Samachar';
  const SEC_ORDER = ['crime', 'breach', 'security', 'ai', 'alert', 'quantum', 'privacy', 'india'];
  const SEC_COLOR = { crime: '#ff6b6b', breach: '#ff9f43', security: '#00d4ff', ai: '#c084fc', alert: '#fbbf24', quantum: '#34d399', privacy: '#60a5fa', india: '#f472b6' };
  const SECN = {
    en: { crime: 'Cyber Crime & Fraud', breach: 'Ransomware & Data Breaches', security: 'Cyber Security', ai: 'AI & Security', alert: 'Alerts & Vulnerabilities', quantum: 'Quantum Security', privacy: 'Privacy & Policy', india: 'India Cyber Watch' },
    hi: { crime: 'साइबर अपराध और धोखाधड़ी', breach: 'रैनसमवेयर और डेटा लीक', security: 'साइबर सुरक्षा', ai: 'एआई और सुरक्षा', alert: 'अलर्ट और कमज़ोरियां', quantum: 'क्वांटम सुरक्षा', privacy: 'प्राइवेसी और नीति', india: 'भारत साइबर वॉच' },
    hl: { crime: 'Cyber Apradh aur Fraud', breach: 'Ransomware aur Data Leak', security: 'Cyber Security', ai: 'AI aur Security', alert: 'Alerts aur Vulnerabilities', quantum: 'Quantum Security', privacy: 'Privacy aur Niti', india: 'India Cyber Watch' },
  };
  const SUBTITLE = 'Digital News & Security Journal';
  const UI = {
    en: { why: 'Why it matters', act: 'What you can do', read: 'Read full story', orig: 'Read the original report', src: 'Source', top: 'Top story', ai: 'AI-WRITTEN', all: 'All', search: 'Search today’s stories…', inside: 'Inside this edition', page: 'Page', front: 'Front page', tip: 'Cyber tip of the day',
      aiNote: (s) => 'Written by the Cyber Fouji AI desk from the report published by ' + s + '. AI can make mistakes — please check the original report before you act.', summ: (s) => 'Summary of the report published by ' + s + '.', none: 'No stories match.',
      dHead: 'Support Cyber Fouji Samachar', dMsg: 'Your donation helps us improve this website, write better cyber safety news and keep it free for everyone. Scan the QR code with any UPI app.', dScan: 'Scan with Google Pay, PhonePe, Paytm or any UPI app', dCopy: 'Copy', dOpen: 'Pay with a UPI app', dThanks: 'Thank you for supporting cyber safety! 🙏', dAmt: 'Choose an amount',
      viral: 'Viral', trending: 'Trending', covered: (n) => 'Covered by ' + n + ' outlets', hnLine: (p, c) => 'Hacker News: ' + p + ' points, ' + c + ' comments', rdLine: (p) => 'Reddit: ' + p + ' upvotes', trendLine: (q) => 'Trending search: ' + q, rankNote: 'Stories are ordered by popularity: how many outlets report them, how much people discuss them (Hacker News, Reddit), what is trending in Google searches, how fresh and how severe they are. Exact view counts of other websites are not public, so these signals are used instead.',
      also: 'Also in this edition', concl: 'Conclusion', dlT: 'Today’s Newspaper', dlS: (n, d) => d + ' · ' + n + ' pages · one story per page · free PDF', dlB: 'Download Newspaper (PDF)', dlP: 'Read as e-paper', dlH: 'Download Newspaper', topH: 'Top Cyber News of the day', colH: 'Headline', colW: 'When',  learn: 'Learn Cyber Security', learnTxt: 'Courses, CTF labs, forensic tools and PDF handbooks — learn cyber security on the full Tech Guardians website:', deskBy: 'By Cyber Fouji Desk', free: 'Free digital edition', headlines: 'Top headlines',
      desk: 'Cyber safety desk', help: 'Citizen’s helpline', helpIntro: 'If you lose money to online fraud, act in the first hour:', steps: ['Call <b>1930</b> (National Cyber Crime Helpline).', 'Report at <b>cybercrime.gov.in</b>.', 'Tell your bank and block the card / UPI.', 'Keep screenshots, numbers and transaction IDs. Do not delete chats.', 'Never share OTP, PIN or passwords — nobody genuine asks.'],
      ahead: 'Stay a step ahead', aheadTxt: 'Pause before you click. Verify before you pay. Report before it spreads. Share this paper with one family member who is not tech-savvy.', about: 'About this edition', gloss: 'Glossary — words in the news' },
    hi: { why: 'यह क्यों मायने रखता है', act: 'आप क्या करें', read: 'पूरी खबर पढ़ें', orig: 'मूल रिपोर्ट पढ़ें', src: 'स्रोत', top: 'मुख्य खबर', ai: 'एआई-लिखित', all: 'सभी', search: 'आज की खबरें खोजें…', inside: 'इस अंक में', page: 'पृष्ठ', front: 'पहला पन्ना', tip: 'आज की साइबर सलाह',
      aiNote: (s) => s + ' की रिपोर्ट के आधार पर साइबर फौजी एआई डेस्क ने लिखा। एआई से गलती हो सकती है — कोई कदम उठाने से पहले मूल रिपोर्ट ज़रूर देखें।', summ: (s) => s + ' द्वारा प्रकाशित रिपोर्ट का सार।', none: 'कोई खबर नहीं मिली।',
      dHead: 'साइबर फौजी टाइम्स को सहयोग दें', dMsg: 'आपका दान इस वेबसाइट को बेहतर बनाने, बेहतर साइबर सुरक्षा समाचार लिखने और इसे सबके लिए मुफ़्त रखने में मदद करता है। किसी भी UPI ऐप से QR कोड स्कैन करें।', dScan: 'Google Pay, PhonePe, Paytm या किसी भी UPI ऐप से स्कैन करें', dCopy: 'कॉपी', dOpen: 'UPI ऐप से भुगतान करें', dThanks: 'साइबर सुरक्षा का साथ देने के लिए धन्यवाद! 🙏', dAmt: 'राशि चुनें',
      viral: 'वायरल', trending: 'ट्रेंडिंग', covered: (n) => n + ' समाचार स्रोतों ने छापा', hnLine: (p, c) => 'Hacker News: ' + p + ' पॉइंट, ' + c + ' कमेंट', rdLine: (p) => 'Reddit: ' + p + ' अपवोट', trendLine: (q) => 'ट्रेंडिंग सर्च: ' + q, rankNote: 'खबरें लोकप्रियता के क्रम में हैं: कितने स्रोतों ने छापा, लोग कितनी चर्चा कर रहे हैं (Hacker News, Reddit), Google में क्या ट्रेंड कर रहा है, खबर कितनी ताज़ा और गंभीर है। दूसरी वेबसाइटों के व्यूज़ के सटीक आंकड़े सार्वजनिक नहीं होते, इसलिए इन संकेतों का उपयोग किया गया है।',
      also: 'इसी अंक में भी', concl: 'निष्कर्ष', dlT: 'आज का अखबार', dlS: (n, d) => d + ' · ' + n + ' पेज · हर पेज पर एक खबर · मुफ़्त PDF', dlB: 'अखबार डाउनलोड करें (PDF)', dlP: 'ई-पेपर में पढ़ें', dlH: 'अखबार डाउनलोड', topH: 'आज की मुख्य साइबर खबरें', colH: 'शीर्षक', colW: 'कब',  learn: 'साइबर सुरक्षा सीखें', learnTxt: 'कोर्स, CTF लैब, फॉरेंसिक टूल्स और PDF हैंडबुक — पूरी टेक गार्डियन्स वेबसाइट पर साइबर सुरक्षा सीखें:', deskBy: 'साइबर फौजी डेस्क', free: 'मुफ़्त डिजिटल अंक', headlines: 'मुख्य सुर्खियां',
      desk: 'साइबर सुरक्षा डेस्क', help: 'नागरिक हेल्पलाइन', helpIntro: 'ऑनलाइन ठगी में पैसा गया तो पहले घंटे में ये करें:', steps: ['<b>1930</b> (राष्ट्रीय साइबर क्राइम हेल्पलाइन) पर कॉल करें।', '<b>cybercrime.gov.in</b> पर रिपोर्ट करें।', 'बैंक को बताएं और कार्ड / UPI ब्लॉक करवाएं।', 'स्क्रीनशॉट, नंबर और ट्रांज़ैक्शन ID संभालकर रखें। चैट डिलीट न करें।', 'OTP, PIN या पासवर्ड किसी को न बताएं — असली व्यक्ति कभी नहीं मांगता।'],
      ahead: 'एक कदम आगे रहें', aheadTxt: 'क्लिक से पहले रुकें। पैसे देने से पहले जांचें। फैलने से पहले रिपोर्ट करें। इस अखबार को परिवार के किसी एक सदस्य के साथ शेयर करें।', about: 'इस अंक के बारे में', gloss: 'शब्दावली — खबरों के शब्द' },
    hl: { why: 'Yeh kyun zaroori hai', act: 'Aap kya karein', read: 'Poori khabar padhein', orig: 'Original report padhein', src: 'Source', top: 'Mukhya khabar', ai: 'AI-LIKHI', all: 'Sab', search: 'Aaj ki khabrein khojein…', inside: 'Is ank mein', page: 'Page', front: 'Pehla page', tip: 'Aaj ki cyber salah',
      aiNote: (s) => s + ' ki report ke aadhar par Cyber Fouji AI desk ne likhi. AI se galti ho sakti hai — koi kadam uthane se pehle original report zaroor dekhein.', summ: (s) => s + ' dwara chhapi report ka saar.', none: 'Koi khabar nahi mili.',
      dHead: 'Cyber Fouji Samachar ko support karein', dMsg: 'Aapka donation is website ko behtar banane, behtar cyber safety khabrein likhne aur ise sabke liye free rakhne mein madad karta hai. Kisi bhi UPI app se QR code scan karein.', dScan: 'Google Pay, PhonePe, Paytm ya kisi bhi UPI app se scan karein', dCopy: 'Copy', dOpen: 'UPI app se payment karein', dThanks: 'Cyber safety ka saath dene ke liye dhanyavaad! 🙏', dAmt: 'Amount chunein',
      viral: 'Viral', trending: 'Trending', covered: (n) => n + ' outlets ne chhapi', hnLine: (p, c) => 'Hacker News: ' + p + ' points, ' + c + ' comments', rdLine: (p) => 'Reddit: ' + p + ' upvotes', trendLine: (q) => 'Trending search: ' + q, rankNote: 'Khabrein popularity ke order mein hain: kitne outlets ne chhapi, log kitni charcha kar rahe hain (Hacker News, Reddit), Google par kya trend kar raha hai, khabar kitni taazi aur serious hai. Doosri websites ke views ke exact aankde public nahi hote, isliye in signals ka use hua hai.',
      also: 'Is ank mein yeh bhi', concl: 'Nishkarsh', dlT: 'Aaj ka akhbaar', dlS: (n, d) => d + ' · ' + n + ' page · har page par ek khabar · free PDF', dlB: 'Akhbaar download karein (PDF)', dlP: 'E-paper mein padhein', dlH: 'Akhbaar download', topH: 'Aaj ki mukhya cyber khabrein', colH: 'Headline', colW: 'Kab',  learn: 'Cyber Security seekhein', learnTxt: 'Course, CTF lab, forensic tools aur PDF handbook — poori Tech Guardians website par cyber security seekhein:', deskBy: 'Cyber Fouji Desk', free: 'Free digital ank', headlines: 'Mukhya surkhiyan',
      desk: 'Cyber safety desk', help: 'Nagrik helpline', helpIntro: 'Online fraud mein paisa gaya to pehle ghante mein yeh karein:', steps: ['<b>1930</b> (National Cyber Crime Helpline) par call karein.', '<b>cybercrime.gov.in</b> par report karein.', 'Bank ko batayein aur card / UPI block karwayein.', 'Screenshot, number aur transaction ID sambhal kar rakhein. Chat delete na karein.', 'OTP, PIN ya password kisi ko na batayein — asli insaan kabhi nahi maangta.'],
      ahead: 'Ek kadam aage rahein', aheadTxt: 'Click se pehle ruk jayein. Paisa dene se pehle verify karein. Phailne se pehle report karein. Is akhbaar ko apne parivar ke ek sadasya ke saath share karein.', about: 'Is ank ke baare mein', gloss: 'Shabdavali — khabron ke shabd' },
  };
  const GLOSS = {
    en: [['Phishing', 'A fake message or website that tricks you into giving passwords, OTPs or card details.'], ['Ransomware', 'Malware that locks your files and demands money to unlock them.'], ['Deepfake', 'AI-made fake voice, photo or video of a real person.'], ['Prompt injection', 'Hidden instructions that make an AI tool do something its owner did not intend.'], ['Zero-day', 'A security hole that attackers use before a fix exists.'], ['Post-quantum', 'New encryption designed to stay safe even against future quantum computers.'], ['SIM swap', 'A criminal moves your number to their SIM to steal OTPs.'], ['Digital arrest', 'A scam where fraudsters pretend to be police on video call. No such thing exists in law.']],
    hi: [['फ़िशिंग', 'नकली मैसेज या वेबसाइट जो पासवर्ड, OTP या कार्ड की जानकारी निकलवाती है।'], ['रैनसमवेयर', 'ऐसा मैलवेयर जो आपकी फ़ाइलें लॉक कर पैसे मांगता है।'], ['डीपफेक', 'एआई से बनी किसी असली व्यक्ति की नकली आवाज़, फोटो या वीडियो।'], ['प्रॉम्प्ट इंजेक्शन', 'छिपे निर्देश जिनसे एआई टूल मालिक की मर्ज़ी के खिलाफ काम करने लगता है।'], ['ज़ीरो-डे', 'सुरक्षा में ऐसी खामी जिसका हल आने से पहले ही हमलावर फायदा उठा लेते हैं।'], ['पोस्ट-क्वांटम', 'ऐसी नई एन्क्रिप्शन जो भविष्य के क्वांटम कंप्यूटर से भी सुरक्षित रहे।'], ['सिम स्वैप', 'अपराधी आपका नंबर अपने सिम पर ले जाकर OTP चुराता है।'], ['डिजिटल अरेस्ट', 'वीडियो कॉल पर पुलिस बनकर ठगी। कानून में ऐसा कुछ नहीं होता।']],
    hl: [['Phishing', 'Nakli message ya website jo password, OTP ya card details nikalwati hai.'], ['Ransomware', 'Aisa malware jo aapki files lock karke paise maangta hai.'], ['Deepfake', 'AI se bani kisi asli insaan ki nakli awaaz, photo ya video.'], ['Prompt injection', 'Chhupe instructions jinse AI tool malik ki marzi ke khilaf kaam karne lagta hai.'], ['Zero-day', 'Security ki aisi khami jiska fix aane se pehle hi hacker faayda uthate hain.'], ['Post-quantum', 'Nayi encryption jo future ke quantum computer se bhi safe rahe.'], ['SIM swap', 'Criminal aapka number apni SIM par le jaakar OTP churata hai.'], ['Digital arrest', 'Video call par police ban kar thagi. Kanoon mein aisa kuch nahi hota.']],
  };
  const $ = (id) => document.getElementById(id);
  const S = { site: null, ed: null, dates: [], today: '', aiReady: false, wire: [], desk: 'all', q: '', src: '', shown: 30, view: 'stories', lang: 'en', sec: 'all', sq: '',
    pages: [], p: 0, cur: 0, mode: 'flip', eff: 'flip', zoom: 1, polls: 0, wheelT: 0, openId: null };

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^https?:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '');
  const imgOf = (s) => { const u = s.image || s.url; if (!u) return ''; return u.charAt(0) === '/' ? u : '/api/news-img.php?u=' + encodeURIComponent(u); };
  const imgTag = (s, cls) => { const u = imgOf(s); return u ? '<img class="' + cls + '" loading="lazy" alt="" src="' + esc(u) + '" data-hide-on-error="1"/>' : ''; };
  const tsOf = (it) => { const t = Date.parse(it.date || ''); return isNaN(t) ? 0 : t; };
  const ago = (it) => { const t = tsOf(it); if (!t) return 'recent'; const m = Math.floor((Date.now() - t) / 60000); if (m < 60) return Math.max(m, 1) + ' min ago'; const h = Math.floor(m / 60); if (h < 24) return h + ' hr ago'; const d = Math.floor(h / 24); return d < 30 ? d + ' d ago' : new Date(t).toLocaleDateString('en-IN'); };
  const LOC = { en: 'en-IN', hi: 'hi-IN', hl: 'en-IN' };
  const longDate = (d) => { const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString(LOC[S.lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  const shortDate = (d) => { const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString(LOC[S.lang], { day: 'numeric', month: 'short', year: 'numeric' }); };
  const paras = (t) => String(t || '').split(/\n{2,}|\n/).map((x) => x.trim()).filter(Boolean);
  const words = (t, n) => { const w = String(t || '').split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : String(t || ''); };
  const getJSON = (url) => fetch(url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  const L = () => UI[S.lang];
  let COMM = { interviews: [], opps: [], voices: [] };
  let JOBS = [];                                             // open vacancies from public job boards (/api/jobs.php)       // from /api/community.php (interviews, jobs, events, student contributions)
  const refsOf = (s) => ((s.rank && s.rank.refs) || []).filter((r) => r && r.n && safeUrl(r.u));
  const secName = (k) => SECN[S.lang][k] || SECN.en[k] || k;
  const stories = () => (S.ed ? S.ed.stories : []);
  const byId = (id) => stories().find((s) => String(s.id) === String(id));
  /** The story text in the chosen language; missing parts fall back to English. */
  const fixArr = (v) => (Array.isArray(v) ? v.join(' ') : (String(v).trim() === 'Array' ? '' : v));
  function T(s) {
    const o = (s.tr && s.tr[S.lang]) || {};
    return { headline: o.headline || s.headline, standfirst: o.standfirst || s.standfirst || '', inshort: o.inshort || s.inshort || '', body: o.body || s.body || '', why: fixArr(o.why || s.why || ''), action: fixArr(o.action || s.action || ''), conclusion: o.conclusion || s.conclusion || '', diagram: o.diagram || s.diagram || null };
  }
  const col = (s) => SEC_COLOR[s.section] || '#00d4ff';
  function notice(html) { const n = $('notice'); if (!html) { n.hidden = true; return; } n.hidden = false; n.innerHTML = html; }

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = S.lang === 'hi' ? 'hi' : 'en';
    document.body.classList.toggle('lang-hi', S.lang === 'hi');
    document.querySelectorAll('#lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    $('sq').placeholder = L().search; if ($('hdr-dl-t')) $('hdr-dl-t').textContent = L().dlH;
    if (S.ed) { $('d-date').textContent = longDate(S.ed.date); renderAll(); }
    renderFootSecs();
    if (!$('reader').hidden && S.openId) openStory(S.openId);
    if (!$('donate').hidden) drawDonate(0);
    if (window.TGN && window.TGN.views && window.TGN.views[S.view]) window.TGN.views[S.view]();
  }
  function setLang(l) { S.lang = l; S.rl = null; applyLang(); }

  /* ---------- edition loading ---------- */
  function setEdition(ed) {
    ed = Object.assign({}, ed, { stories: (ed.stories || []).filter((s) => !s.hidden) });
    S.ed = ed; $('d-date').textContent = longDate(ed.date); $('d-vol').textContent = 'Vol. 1 · No. ' + ed.no;
    S.p = 0; S.cur = 0; renderAll(); renderAlbum();
  }
  function renderAll() { buildPages(); renderPortal(); dlBanner(); if (S.view === 'paper') renderViewer(); renderTicker(); }
  function loadLatest() {
    getJSON('/api/edition.php').then((d) => {
      S.dates = d.dates || []; S.today = d.today; S.aiReady = !!d.aiReady;
      if (d.edition) setEdition(d.edition); else { $('ep-stage').innerHTML = '<div class="empty" style="margin:20px;width:100%">Preparing the first edition… this takes a minute or two. The page fills itself.</div>'; $('portal').innerHTML = ''; }
      renderAlbum(); if (d.pending) kick(d);
    }).catch(() => { $('ep-stage').innerHTML = '<div class="empty" style="margin:20px;width:100%">The edition could not be loaded. Check your connection. The Live Wire tab still works.</div>'; });
  }
  function kick(d) {
    notice(d.edition ? '📰 Today’s edition is being written by our AI desk. You are reading the edition of <b>' + esc(shortDate(d.edition.date)) + '</b>; the new one appears automatically in a few minutes.' : '📰 Today’s first edition is being written by our AI desk — it appears here automatically in a few minutes.');
    fetch('/api/edition.php?make=1', { cache: 'no-store' }).catch(() => {}); poll();
  }
  function poll() {
    if (S.polls++ > 24) { notice(''); return; }
    setTimeout(() => {
      getJSON('/api/edition.php').then((d) => {
        S.dates = d.dates || S.dates;
        if (d.edition && (!S.ed || d.edition.date !== S.ed.date || d.edition.ai !== S.ed.ai)) setEdition(d.edition);
        if (!d.pending) { notice(''); return; }
        poll();
      }).catch(poll);
    }, 20000);
  }
  function openEdition(date, view) {
    getJSON('/api/edition.php?date=' + encodeURIComponent(date)).then((d) => {
      setEdition(d.edition);
      const latest = S.dates[0] && S.dates[0].date;
      notice(latest && latest !== d.edition.date ? '🗂️ You are reading the edition of <b>' + esc(longDate(d.edition.date)) + '</b>. <a href="#" data-latest="1"><u>Back to the latest edition</u></a>' : '');
      showView(view || 'paper'); window.scrollTo({ top: 0 });
    }).catch(() => notice('That edition could not be opened.'));
  }

  /* ---------- top stories (portal) ---------- */
  function tipOf() {
    const tips = window.TG_TIPS || []; if (!tips.length) return null;
    const d = new Date(S.ed ? S.ed.date + 'T00:00:00' : Date.now()); return tips[Math.floor(d.getTime() / 864e5) % tips.length];
  }
  const tagHtml = (s, extra) => '<div class="tags"><span class="tag">' + esc(secName(s.section)) + '</span>' + heat(s).badge + (s.severity ? '<span class="sev">' + esc(s.severity) + '</span>' : '') + (extra || '') + '</div>';
  const metaHtml = (s) => '<div class="meta"><span>' + esc(s.source) + '</span><span>·</span><span>' + esc(ago(s)) + '</span>' + (s.ai ? '<span class="badge">' + esc(L().ai) + '</span>' : '') + '</div>';
  function heat(s) {
    const r = s.rank; if (!r) return { badge: '', line: '' };
    const hn = r.hn && r.hn.p; const rd = r.reddit && r.reddit.p; const cov = r.coverage || 1;
    const viral = hn >= 100 || rd >= 300 || cov >= 6; const trend = !viral && (r.trend || cov >= 3 || hn >= 30 || rd >= 80);
    const parts = []; if (cov >= 2) parts.push(L().covered(cov)); if (hn) parts.push(L().hnLine(r.hn.p, r.hn.c)); if (rd) parts.push(L().rdLine(r.reddit.p)); if (r.trend) parts.push(L().trendLine(r.trend));
    return { badge: viral ? '<span class="heat v">🔥 ' + esc(L().viral) + '</span>' : (trend ? '<span class="heat t">📈 ' + esc(L().trending) + '</span>' : ''), line: parts.join(' · ') };
  }
  function cardHtml(s) {
    const t = T(s);
    return '<article class="pc" style="--cc:' + col(s) + '" data-open="' + s.id + '" tabindex="0" role="link">' + tagHtml(s) + '<h3>' + esc(t.headline) + '</h3><p>' + esc(t.standfirst || words(paras(t.body)[0], 30)) + '</p>' + metaHtml(s) + '<button type="button" class="btn-read" data-open="' + s.id + '">' + esc(L().read) + ' →</button></article>';
  }
  function filtered() {
    const w = S.sq.toLowerCase().split(/\s+/).filter(Boolean);
    return stories().filter((s) => (S.sec === 'all' || s.section === S.sec) && w.every((x) => { const t = T(s); return (t.headline + ' ' + t.standfirst + ' ' + t.body + ' ' + s.source + ' ' + s.headline).toLowerCase().indexOf(x) !== -1; }));
  }
  function dlBanner() {
    const el = $('dl-banner'); if (!el) return; if (!S.ed || !S.pages.length) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="dl-ban"><div class="dl-t"><span class="dl-k">📰 ' + esc(L().dlT) + '</span><b>' + esc(TITLE) + ' · ' + esc(SUBTITLE) + '</b><small>' + esc(L().dlS(S.pages.length, longDate(S.ed.date))) + '</small></div><div class="dl-b"><button type="button" class="btn-dl" data-pdf="1">⬇ ' + esc(L().dlB) + '</button><button type="button" class="btn-pp" data-view-go="paper">📖 ' + esc(L().dlP) + '</button></div></div>';
  }
  const secBlock = (k, rows) => '<section class="sec-block" style="--cc:' + SEC_COLOR[k] + '"><h2 class="sec-title"><i></i>' + esc(secName(k)) + '<small>' + rows.length + '</small></h2><div class="cards">' + rows.map(cardHtml).join('') + '</div></section>';
  function renderPortal() {
    const all = stories(); const root = $('portal');
    if (!all.length) { root.innerHTML = '<div class="empty">' + esc(L().none) + '</div>'; $('chips').innerHTML = ''; return; }
    const counts = {}; all.forEach((s) => { counts[s.section] = (counts[s.section] || 0) + 1; });
    $('chips').innerHTML = '<button type="button" class="chip" role="tab" data-sec="all" aria-selected="' + (S.sec === 'all') + '">' + esc(L().all) + ' (' + all.length + ')</button>' +
      SEC_ORDER.filter((k) => counts[k]).map((k) => '<button type="button" class="chip" role="tab" style="--cc:' + SEC_COLOR[k] + '" data-sec="' + k + '" aria-selected="' + (S.sec === k) + '"><i></i>' + esc(secName(k)) + ' (' + counts[k] + ')</button>').join('');
    const rows = filtered();
    $('rank-note').textContent = L().rankNote;
    if (!rows.length) { root.innerHTML = '<div class="empty">' + esc(L().none) + '</div>'; return; }
    let html = ''; wReset();
    if (S.sec === 'all' && !S.sq) {
      const lead = rows[0]; const lt = T(lead); const side = rows.slice(1, 7); const used = new Set([lead.id].concat(side.map((x) => x.id)));
      const tip = tipOf();
      html += '<div class="p-hero"><article class="lead-card" style="--cc:' + col(lead) + '" data-open="' + lead.id + '" tabindex="0" role="link">' + imgTag(lead, '') + '<div class="lc">' + tagHtml(lead, '<span class="tag" style="color:#fff">· ' + esc(L().top) + '</span>') + '<h2>' + esc(lt.headline) + '</h2><p>' + esc(lt.standfirst || words(paras(lt.body)[0], 34)) + '</p>' + metaHtml(lead) + '</div></article>' +
        '<aside class="side-list"><h3 class="side-h">📰 ' + esc(L().topH) + '</h3><div class="tbl-cols"><span>#</span><span>' + esc(L().colH) + '</span><span>' + esc(L().colW) + '</span></div>' + side.map((x, i) => '<article class="mini" style="--cc:' + col(x) + '" data-open="' + x.id + '" tabindex="0" role="link"><span class="no">' + String(i + 2).padStart(2, '0') + '</span><div><h4>' + esc(T(x).headline) + '</h4><span class="src">' + esc(x.source) + ' ↗</span></div><span class="when">' + esc(ago(x)) + '</span></article>').join('') +
        (tip ? '<div class="tipbar"><span class="tag">💡 ' + esc(L().tip) + '</span><p>' + esc(S.lang === 'en' ? tip.en : (tip.hi || tip.en)) + '</p></div>' : '') + '</aside></div>';
      html += '<div class="wad-row">' + webAd() + '</div>'; let blocks = 0;
      SEC_ORDER.forEach((k) => { const r = rows.filter((x) => x.section === k && !used.has(x.id)); if (r.length) { html += secBlock(k, r); blocks++; if (blocks % 2 === 0) html += '<div class="wad-row' + (blocks % 4 === 2 ? ' two' : '') + '">' + webAd() + (blocks % 4 === 2 ? webAd() : '') + '</div>'; } });
    } else html += '<div class="wad-row">' + webAd() + '</div><div class="cards">' + rows.map(cardHtml).join('') + '</div>';
    root.innerHTML = html; playVideos(root);
  }
  function renderFootSecs() {
    if (!$('foot-secs')) return;
    $('foot-secs').innerHTML = SEC_ORDER.map((k) => '<a href="#stories" data-sec="' + k + '" data-gostories="1">' + esc(secName(k)) + '</a>').join('') + '<a href="#wire" data-view="wire">Live Wire</a><a href="#archive" data-view="archive">Archive</a>';
  }
  function renderTicker() {
    if (!$('ticker')) return;
    const items = S.wire.length ? S.wire.slice(0, 14).map((w) => '<a href="' + esc(safeUrl(w.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(w.title) + '</a>').join('')
      : stories().slice(0, 10).map((s) => '<a data-open="' + s.id + '" href="#">' + esc(T(s).headline) + '</a>').join('');
    $('ticker').innerHTML = items;
  }

  /* ---------- story reader ---------- */
  /** "How it works" picture (from the AI diagram) and the list of sources / references under a story. */
  function readerExtras(s, t) {
    const hi = S.lang === 'hi'; let h = '';
    const d = t.diagram; if (d && Array.isArray(d.steps) && d.steps.length > 1) h += '<div class="rd-dia"><b>' + esc(d.title || (hi ? 'यह कैसे होता है' : 'How it works')) + '</b><ol>' + d.steps.slice(0, 6).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol></div>';
    const rf = refsOf(s).slice(); if (safeUrl(s.url) && !rf.some((r) => r.u === s.url)) rf.unshift({ n: s.source, u: s.url });
    if (rf.length) h += '<div class="rd-refs"><b>' + esc(hi ? 'स्रोत और संदर्भ' : 'Sources & references') + '</b><ul>' + rf.slice(0, 6).map((r) => '<li><a href="' + esc(safeUrl(r.u)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(r.n) + ' ↗</a></li>').join('') + '</ul></div>';
    return h;
  }
  function openStory(id) { const keep = S.lang; S.lang = S.rl || S.lang; try { openStory0(id); } finally { S.lang = keep; } }
  function openStory0(id) {
    const s = byId(id); if (!s) return; S.openId = id; const t = T(s);
    $('reader-in').style.setProperty('--cc', col(s));
    $('reader-in').innerHTML = '<button class="reader-x" type="button" data-close="1" aria-label="Close">×</button><div class="lang rl" role="group" aria-label="Language">' + [['en', 'English'], ['hi', 'हिन्दी'], ['hl', 'Hinglish']].map((l) => '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (S.lang === l[0]) + '">' + l[1] + '</button>').join('') + '</div><span class="tag" style="--cc:' + col(s) + '">' + esc(secName(s.section)) + '</span>' + (s.severity ? '<span class="sev">' + esc(s.severity) + '</span>' : '') + '<h2>' + esc(t.headline) + '</h2>' +
      (t.standfirst ? '<p class="stand">' + esc(t.standfirst) + '</p>' : '') + imgTag(s, '') + (s.imageCredit ? '<div class="reader-note">' + esc(s.imageCredit) + '</div>' : '') + '<div class="body">' + paras(t.body).map((p) => '<p>' + esc(p) + '</p>').join('') + '</div>' +
      (t.conclusion ? '<div class="box"><b>' + esc(L().concl) + '</b>' + esc(t.conclusion) + '</div>' : '') + (t.why ? '<div class="box"><b>' + esc(L().why) + '</b>' + esc(t.why) + '</div>' : '') + (t.action ? '<div class="box"><b>' + esc(L().act) + '</b>' + esc(t.action) + '</div>' : '') +
      readerExtras(s, t) + '<div class="src"><span>' + esc(L().src) + ': ' + esc(s.source) + '</span><a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(L().orig) + ' →</a></div>' +
      '<p class="reader-note">' + esc(s.ai ? L().aiNote(s.source) : L().summ(s.source)) + '</p><div class="wad-row">' + (wReset(), webAd()) + '</div>';
    $('reader').hidden = false; document.body.style.overflow = 'hidden'; $('reader').scrollTop = 0;
    const x = document.querySelector('.reader-x'); if (x) x.focus();
  }
  function closeReader() { $('reader').hidden = true; S.openId = null; S.rl = null; document.body.style.overflow = ''; }

  /* ---------- donate window ---------- */
  const DEF_QR = '/img/donate-qr.jpg';
  function upiUri(c, amt) {
    return 'upi://pay?pa=' + encodeURIComponent(c.donateUpi) + '&pn=' + encodeURIComponent(c.donatePayee || TITLE) + (amt ? '&am=' + amt : '') + '&cu=INR&tn=' + encodeURIComponent('Donation to ' + TITLE);
  }
  function qrDataUrl(text) { try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createDataURL(8, 3); } catch (e) { return ''; } }
  function drawDonate(amt) {
    const c = S.site || {}; const upi = !!c.donateUpi; const amts = (c.donateAmounts || []).filter((a) => a > 0);
    const gen = upi && typeof window.qrcode === 'function' ? qrDataUrl(upiUri(c, amt)) : '';
    const src = gen || c.donateQr || DEF_QR;
    $('donate-in').innerHTML = '<button class="reader-x" type="button" data-close="1" aria-label="Close">×</button><span class="tag">❤ ' + esc(c.donateLabel || 'Donate') + '</span><h2>' + esc(c.donateHeading || L().dHead) + '</h2><p>' + esc(c.donateMessage || L().dMsg) + '</p>' +
      (gen && amts.length ? '<div class="amts" role="group" aria-label="' + esc(L().dAmt) + '">' + amts.map((a) => '<button type="button" data-amt="' + a + '" aria-pressed="' + (amt === a) + '">₹' + a + '</button>').join('') + '<button type="button" data-amt="0" aria-pressed="' + (!amt) + '">Any</button></div>' : '') +
      '<div class="qrbox"><img src="' + esc(src) + '" alt="UPI QR code to donate"/></div><p style="margin-top:8px">' + esc(L().dScan) + '</p>' +
      (upi ? (c.donateShowUpi ? '<div class="upi"><span>UPI ID</span><code>' + esc(c.donateUpi) + '</code><button type="button" data-copy="' + esc(c.donateUpi) + '">' + esc(L().dCopy) + '</button></div>' : '') + '<a class="go" href="' + esc(upiUri(c, amt)) + '">' + esc(L().dOpen) + '</a>' : '') +
      '<p class="thanks">' + esc(L().dThanks) + '</p>';
  }
  function openDonate() { drawDonate(0); $('donate').hidden = false; document.body.style.overflow = 'hidden'; $('donate').scrollTop = 0; const x = document.querySelector('#donate .reader-x'); if (x) x.focus(); }
  function closeDonate() { $('donate').hidden = true; document.body.style.overflow = ''; }

  /* ---------- digital album: one story per newspaper page ---------- */
  const PW = 880, PH = 1549;   // broadsheet page, 12.5 x 22 inch (like Times of India), not A4
  const PAPER_MM = [317.5, 558.8];
  const learnUrl = () => (S.site && S.site.learnUrl) || 'https://techguardians.in';
  const learnHost = () => { try { return new URL(learnUrl()).host; } catch (e) { return 'techguardians.in'; } };
  const foot = (n) => { const c = S.site || {}; const name = c.creditName === undefined ? 'RJ Nehra' : c.creditName; const note = c.creditNote === undefined ? 'Designed & developed by' : c.creditNote; const ttl = c.creditTitle === undefined ? 'Master in Cyber Security' : c.creditTitle;
    return '<div class="pg-foot"><img class="pg-logo" src="/img/cyber-fouji-bsf.png" alt="Cyber Fouji — BSF Cyber Security Awareness"/><span class="pg-l">© ' + new Date().getFullYear() + ' ' + esc(brand()) + '</span>' + (name ? '<span class="pg-by"><img src="/img/rj-nehra.jpg" alt=""/>' + esc(note) + ' <b>' + esc(name) + '</b>' + (ttl ? ' — ' + esc(ttl) : '') + '</span>' : '<span></span>') + '<span class="pg-r">' + esc(L().page) + ' ' + n + '</span></div>'; };
  /** Name in the paper: English readers see the English name, Hindi and Hinglish readers see "Samachar". */
  const brand = () => TITLE;
  let QRU = ''; const qrSmall = () => (QRU || (QRU = qrDataUrl(siteBase())));
  const pg2 = (n) => (n < 10 ? '0' : '') + n;
  const wkday = (d) => { const x = new Date(d + 'T00:00:00'); return isNaN(x) ? '' : x.toLocaleDateString(LOC[S.lang], { weekday: 'long' }).toUpperCase(); };
  const topBar = (secLabel, n) => '<div class="tp-top pp-top"><div class="pp-brand">' + esc(brand()) + '</div>' + (qrSmall() ? '<img class="pp-qrs" src="' + qrSmall() + '" alt=""/>' : '') + '<div class="pp-dl">' + esc(P0('ऑल इंडिया डिजिटल', 'ALL INDIA DIGITAL')) + ' | ' + esc(S.ed ? wkday(S.ed.date) : '') + ' | ' + esc(S.ed ? longDate(S.ed.date).replace(/^[^,]*,\s*/, '').toUpperCase() : '') + '</div><span class="sp"></span><div class="pp-sec"><b>' + esc(String(secLabel || '').toUpperCase()) + '</b><i>' + pg2(n) + '</i></div></div>';
  /** Split the story text into two balanced columns by hand (safer than CSS columns when the page is turned into a PDF). */
  function twoCols(ps, drop) {
    const toks = []; ps.forEach((p, pi) => p.split(/\s+/).filter(Boolean).forEach((w, wi) => toks.push({ pi, w, first: wi === 0 })));
    if (toks.length < 2) return '<div class="tc"></div>';
    let cut = Math.round(toks.length / 2);
    for (let d = 0; d < 9; d++) { const a = cut + d, b = cut - d; if (a < toks.length && /[.!?।]$/.test(toks[a - 1].w)) { cut = a; break; } if (b > 1 && /[.!?।]$/.test(toks[b - 1].w)) { cut = b; break; } }
    const build = (list, dc) => { const out = []; let cur = null, last = -1; list.forEach((t, i) => { if (t.pi !== last) { cur = []; out.push(cur); last = t.pi; } cur.push(t.w); });
      return out.map((ws, k) => '<p>' + ((dc && k === 0 && /^[A-Za-z]/.test(ws[0])) ? '<span class="dc">' + esc(ws[0].charAt(0)) + '</span>' + esc(ws[0].slice(1) + (ws.length > 1 ? ' ' + ws.slice(1).join(' ') : '')) : esc(ws.join(' '))) + '</p>').join(''); };
    return '<div class="tc">' + build(toks.slice(0, cut), drop) + '</div><div class="tc">' + build(toks.slice(cut), false) + '</div>';
  }
  /** Safety flow shown when the story has no AI diagram (three languages). */
  const FLOW = {
    en: ['What to do now', ['Stop and do not click or reply', 'Never share OTP, PIN or password', 'Call 1930 or report at cybercrime.gov.in', 'Change passwords and warn family']],
    hi: ['अब क्या करें', ['रुकें, क्लिक या जवाब न दें', 'OTP, PIN, पासवर्ड कभी साझा न करें', '1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें', 'पासवर्ड बदलें, परिवार को बताएं']],
    hl: ['Ab kya karein', ['Rukein, click ya reply na karein', 'OTP, PIN, password kabhi share na karein', '1930 par call karein ya cybercrime.gov.in par report', 'Password badlein, ghar walon ko batayein']],
  };
  const CONC = { en: 'Stay alert, verify before you trust, and report any cyber fraud on 1930 without delay.', hi: 'सतर्क रहें, भरोसा करने से पहले जांचें और किसी भी साइबर ठगी की सूचना तुरंत 1930 पर दें।', hl: 'Alert rahein, bharosa karne se pehle verify karein aur kisi bhi cyber fraud ki report turant 1930 par karein.' };
  function diagramHtml(t) {
    const d = t.diagram && t.diagram.steps && t.diagram.steps.length >= 2 ? t.diagram : { title: FLOW[S.lang][0], steps: FLOW[S.lang][1] };
    return '<div class="tp-dia"><h5>' + esc(d.title || FLOW[S.lang][0]) + '</h5><div class="tp-flow">' + d.steps.map((x, k) => (k ? '<i class="ar">›</i>' : '') + '<div class="st"><b>' + (k + 1) + '</b><span>' + esc(x) + '</span></div>').join('') + '</div></div>';
  }
  /** One story = one full page: headline, photo, article, diagram, conclusion. fitSheet() then tunes sizes so no area stays empty. */
  function storyPage(s, n, idx, all) {
    const t = T(s); const img = imgOf(s);
    const hh = heat(s); const hl = t.headline.length; const hStyle = hl > 120 ? ' style="font-size:24px"' : hl > 90 ? ' style="font-size:27px"' : hl > 65 ? ' style="font-size:30px"' : '';
    const visual = img ? '<div class="tp-pic"><img class="tp-img" alt="" src="' + esc(img) + '" data-hide-on-error="1" data-art="' + esc(secName(s.section)) + '"/><div class="tp-cap">' + esc(L().src) + ': ' + esc(s.source) + '</div></div>' : '<div class="tp-pic"><div class="tp-ban"><img src="/img/logo-1024.png" alt=""/><span>' + esc(secName(s.section)) + '</span></div></div>';
    const concl = t.conclusion || ((t.why ? '' : '') + CONC[S.lang]);
    return '<div class="sheet pp story">' + topBar(secName(s.section), n) + '<h3 class="tp-h"' + hStyle + '>' + esc(t.headline) + '</h3>' + (t.standfirst ? '<p class="tp-sub">' + esc(t.standfirst) + '</p>' : '') +
      '<div class="tp-by"><b>' + esc(L().deskBy) + '</b><span>' + esc(L().src) + ': ' + esc(s.source) + '</span><span>' + esc(ago(s)) + '</span>' + (s.severity ? '<b>' + esc(s.severity) + '</b>' : '') + (s.ai ? '<span>' + esc(L().ai) + '</span>' : '') + '</div>' + (hh.line || hh.badge ? '<div class="tp-heat">' + hh.badge + (hh.line ? '<span>' + esc(hh.line) + '</span>' : '') + '</div>' : '') + visual +
      '<div class="tp-body">' + twoCols(paras(t.body), S.lang !== 'hi') + '</div>' + diagramHtml(t) +
      '<div class="tp-concl"><b>' + esc(L().concl) + '</b>' + esc(concl) + '</div>' +
      ((t.why || t.action) ? '<div class="tp-boxes">' + (t.why ? '<div class="tp-box"><b>' + esc(L().why) + '</b>' + esc(t.why) + '</div>' : '<div></div>') + (t.action ? '<div class="tp-box b2"><b>' + esc(L().act) + '</b>' + esc(t.action) + '</div>' : '') + '</div>' : '') +
      '<div class="tp-link">' + esc(L().orig) + ': <a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(s.source) + ' →</a></div>' + foot(n) + '</div>';
  }
  /** Make the page exactly full: grow text and photo while there is room, shrink them when it overflows. */
  function fitSheet(el) {
    if (!el || !el.classList.contains('story')) return;
    const body = el.querySelector('.tp-body'); const pic = el.querySelector('.tp-pic'); if (!body) return;
    const lim = el.clientHeight; const hi = document.body.classList.contains('lang-hi');
    let f = hi ? 13 : 13.5, ph = 150; const FMIN = hi ? 10.5 : 10.5, FMAX = hi ? 16 : 17.5, PMIN = 70, PMAX = 400;
    const apply = () => { body.style.fontSize = f + 'px'; body.style.lineHeight = hi ? '1.7' : '1.5'; if (pic) pic.style.setProperty('--ph', ph + 'px'); };
    const over = () => el.scrollHeight > lim;
    apply();
    for (let i = 0; i < 40 && over(); i++) { if (ph > PMIN) ph = Math.max(PMIN, ph - 12); else if (f > FMIN) f = Math.max(FMIN, f - 0.3); else break; apply(); }
    if (over()) { el.classList.add('tight'); f = hi ? 12.5 : 12.5; apply(); for (let i = 0; i < 30 && over() && f > 9.8; i++) { f = Math.max(9.8, f - 0.3); apply(); } }
    if (over() && pic) { pic.style.display = 'none'; }
    if (over()) { const bx = el.querySelector('.tp-boxes'); if (bx) bx.style.display = 'none'; }
    for (let i = 0; i < 60; i++) {
      const sf = f, sp = ph;
      if (f < FMAX && f <= (ph - 70) / 12 + 12.5) f = Math.min(FMAX, f + 0.2); else if (ph < PMAX) ph = Math.min(PMAX, ph + 8); else if (f < FMAX) f = Math.min(FMAX, f + 0.2); else break;
      apply(); if (over()) { f = sf; ph = sp; apply(); break; }
    }
    // Whatever little room is left is shared between the blocks, so the page reads as one full page.
    const left = lim - el.scrollHeight + (el.querySelector('.pg-foot') ? 0 : 0);
    const foot = el.querySelector('.pg-foot'); const last = el.querySelector('.tp-link');
    if (foot && last) { const gap = Math.floor(foot.getBoundingClientRect().top - last.getBoundingClientRect().bottom) / (el.getBoundingClientRect().height / el.offsetHeight || 1);
      const blocks = el.querySelectorAll('.tp-pic,.tp-body,.tp-dia,.tp-concl,.tp-boxes,.tp-link'); const add = Math.max(0, Math.floor((gap - 4) / Math.max(1, blocks.length)));
      if (add > 0 && left >= 0) blocks.forEach((b) => { b.style.marginTop = (parseFloat(getComputedStyle(b).marginTop) + add) + 'px'; }); }
  }
  /** Make every advertisement fit its box: smaller type first, then fewer lines, never cut text. */
  function fitAd(a) {
    const t = a.querySelector('.ad-t'); if (!t) return; const tag = (x) => t.querySelectorAll(x);
    a.style.setProperty('--as', 1); tag('.ad-d,.ad-ch').forEach((d) => { d.style.display = ''; });
    const em = t.querySelector('em'); const over = () => t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1 || (em && em.getBoundingClientRect().bottom > t.getBoundingClientRect().bottom + 0.5);
    for (let sc = 1; sc >= 0.66 && over(); sc -= 0.06) a.style.setProperty('--as', sc.toFixed(2));
    if (over()) { const ch = t.querySelector('.ad-ch'); if (ch) ch.style.display = 'none'; }
    if (over()) { const en = t.querySelector('.ad-d.en'); if (en) en.style.display = 'none'; }
    if (over()) { const hi = t.querySelector('.ad-d:not(.en)'); if (hi) hi.style.display = 'none'; }
  }
  function fitAll(root) {
    (root || document).querySelectorAll('.ad').forEach(fitAd); (root || document).querySelectorAll('.nt').forEach(fitNt); (root || document).querySelectorAll('.sheet.story').forEach(fitSheet); (root || document).querySelectorAll('.sheet.front,.sheet.sura').forEach(fitFixed); (root || document).querySelectorAll('.sheet.bs:not(.front) .bc').forEach(fitCell); }
  /* ---------- Front page + Suraksha page (always Hindi + English, white newspaper style) ---------- */
  const BANK = () => window.TG_BANK || { tips: [], mobile: [], scams: [], cases: [], family: [], quiz: [] };
  const dayNo = () => Math.floor(Date.parse((S.ed ? S.ed.date : '2026-01-01') + 'T00:00:00Z') / 864e5);
  const pickDay = (arr, k, stride) => (arr && arr.length ? arr[((((dayNo() * (stride || 1)) + (k || 0)) % arr.length) + arr.length) % arr.length] : null);
  /** Today's box: the AI-written one saved with the edition, else a rotating one from bank.js (never the same two days in a row). */
  const dailyOf = (kind, key, stride, k) => ((S.ed && S.ed.pack && S.ed.pack[kind]) || pickDay(BANK()[key], k || 0, stride));
  let CUSTOM = { builtin: true, ads: [] };            // your own ads from /admin/ > Ads (pictures, SVG or short videos)
  const adsList = () => (CUSTOM.ads || []).concat(CUSTOM.builtin === false ? [] : (BANK().ads || []));
  const KIND = { course: ['COURSE', 'कोर्स', '#0066ff'], pdf: ['PDF HANDBOOK', 'PDF हैंडबुक', '#7c3aed'], tool: ['TOOL', 'टूल', '#0b9a62'], ctf: ['CTF LAB', 'CTF लैब', '#d93d2b'], site: ['TECH GUARDIANS', 'टेक गार्डियन्स', '#0b4aa8'] };
  const isVideo = (u) => /\.(mp4|webm)(\?|$)/i.test(u || '');
  const adSrc = (ad) => ad.media || ('/img/ads/' + ad.img + '.jpg');
  const adLink = (ad) => (/^https:\/\//i.test(ad.path || '') ? ad.path : siteBase() + (ad.path || '/'));
  const adHost = (ad, short) => { try { const u = new URL(adLink(ad)); return u.host + (short || u.pathname === '/' ? '' : u.pathname); } catch (e) { return learnHost(); } };
  /** Picture, SVG or video of an ad. A video plays by itself, muted and looping (the PDF uses its poster picture). */
  function adMediaHtml(ad) {
    const src = adSrc(ad);
    if (isVideo(src)) return '<video class="ad-vid" src="' + esc(src) + '"' + (ad.poster ? ' poster="' + esc(ad.poster) + '"' : '') + ' autoplay muted loop playsinline preload="metadata"></video>';
    return '<img src="' + esc(src) + '" alt=""/>';
  }
  const playVideos = (root) => (root || document).querySelectorAll('video.ad-vid').forEach((v) => { v.muted = true; const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); });
  /** Deals the ads of ONE newspaper: every ad is different (the list is rotated by date, so each day starts with other ads). */
  let adQ = [], adI = 0;
  const adReset = (shift) => {
    const all = adsList(); if (!all.length) { adQ = []; adI = 0; return; }
    const kinds = ['course', 'pdf', 'tool', 'ctf', 'site'];
    let groups = kinds.map((k, gi) => { const g = all.filter((x) => x.k === k); if (!g.length) return g; const off = (dayNo() * 3 + gi * 2 + (shift || 0)) % g.length; return g.slice(off).concat(g.slice(0, off)); }).filter((g) => g.length);
    const r = dayNo() % groups.length; groups = groups.slice(r).concat(groups.slice(0, r));       // another kind leads each day
    adQ = []; for (let i = 0, more = true; more; i++) { more = false; groups.forEach((g) => { if (i < g.length) { adQ.push(g[i]); more = true; } }); }   // courses, handbooks, tools, CTF, website in turn
    adI = 0;
  };
  const adReset0 = adReset;
  const P0 = (h, e) => (S.lang === 'hi' ? h : e);
  const PADS = () => !!(S.site && S.site.paperAds);
  const PPHOTO = () => !!(S.site && S.site.paperPhoto);
  const adSlot = (cls) => { if (!PADS()) return infoSlot(cls); if (!adQ.length) return ''; const ad = adQ[adI % adQ.length]; const shape = adI % 2 === 0 ? 'c' : 's'; adI++; return adHtml(ad, cls, shape); };
  /** When advertisements are switched off, the same places carry useful public-notice boxes (helplines, alerts, tips, learning). */
  let niI = 0;
  function noticeList() {
    const hi = S.lang === 'hi'; const P = (h, e) => (hi ? h : e); const st = stories(); const out = [];
    const tip = dailyOf('tip', 'tips', 1); const qz = dailyOf('quiz', 'quiz', 4); const fam = (S.ed && S.ed.pack && S.ed.pack.family) || pickDay(BANK().family, 0, 1); const mob = dailyOf('mobile', 'mobile', 2);
    out.push({ s: 1, t: P('हेल्पलाइन निर्देशिका', 'HELPLINE DIRECTORY'), l: ['1930 — ' + P('साइबर क्राइम हेल्पलाइन', 'National Cyber Crime Helpline'), '112 — ' + P('आपातकाल', 'Emergency'), '181 — ' + P('महिला हेल्पलाइन', 'Women Helpline'), '1098 — ' + P('चाइल्डलाइन', 'Childline'), 'cybercrime.gov.in — ' + P('ऑनलाइन शिकायत', 'report online'), P('पहला घंटा सबसे अहम — तुरंत बताएं।', 'The first hour is the golden hour — report at once.')] });
    const alerts = st.filter((x) => x.section === 'alert' || x.section === 'breach' || /critical|high/i.test(x.severity || '')).slice(0, 4);
    if (alerts.length) out.push({ s: 0, t: P('साइबर अलर्ट सूचना', 'CYBER ALERT NOTICE'), l: alerts.map((x) => (x.severity ? x.severity.toUpperCase() + ' — ' : '') + T(x).headline) });
    if (tip) { const tl = BANK().tips || []; const pkn = (S.ed && S.ed.pack && S.ed.pack.notice) || null; const more = pkn ? pkn.items.map((x) => P(x[1], x[0])) : [1, 2, 3, 4].map((i) => tl[(dayNo() * 5 + i * 3) % Math.max(tl.length, 1)]).filter(Boolean).map((x) => P(x.hi, x.en)); out.push({ s: 1, t: pkn ? P(pkn.tHi, pkn.tEn).toUpperCase() : P('आज की सुरक्षा सूचना', 'PUBLIC SAFETY NOTICE'), l: Array.from(new Set(pkn ? more : [P(tip.hi, tip.en)].concat(more))) }); }
    const pkd = (S.ed && S.ed.pack && S.ed.pack.dosdonts) || null;
    const dd = pkd ? pkd.dos.slice(0, 4).map((x) => '✔ ' + P(x[1], x[0])).concat(pkd.donts.slice(0, 4).map((x) => '✘ ' + P(x[1], x[0]))) : rotN(DOS, 4, 4).map((x) => '✔ ' + P(x[1], x[0])).concat(rotN(DONTS, 4, 4).map((x) => '✘ ' + P(x[1], x[0])));
    out.push({ s: 0, t: P('क्या करें · क्या न करें', 'DO’S AND DON’TS'), l: dd });
    const gl = GLOSS[S.lang] || GLOSS.en; const g0 = (dayNo() * 2) % gl.length;
    out.push({ s: 0, t: P('शब्दकोश', 'JARGON BUSTER'), l: [0, 1, 2, 3, 4].map((i) => gl[(g0 + i) % gl.length]).map((g) => g[0] + ' — ' + g[1]) });
    out.push({ s: 0, t: P('फ्रॉड हो जाए तो', 'IF YOU ARE DEFRAUDED'), l: (L().steps || []).slice(0, 4).map((x) => String(x).replace(/<[^>]+>/g, '')) });
    if (qz) out.push({ s: 1, t: P('असली या नकली?', 'SPOT THE FAKE'), l: [P(qz.qHi, qz.qEn), P('उत्तर: ', 'Answer: ') + P(qz.aHi, qz.aEn), P('शक करें तो रुकें, जाँचें और 1930 पर बताएं।', 'If in doubt: stop, verify, and report on 1930.')] });
    if (fam) { const fl = BANK().family || []; const more = [1, 2].map((i) => fl[(dayNo() + i) % Math.max(fl.length, 1)]).filter(Boolean).map((x) => P(x.hi, x.en)); out.push({ s: 1, t: P('परिवार का कोना', 'FAMILY CORNER'), l: [P(fam.hi, fam.en)].concat(more) }); }
    if (mob) { const ml = BANK().mobile || []; const more = [1, 2].map((i) => ml[(dayNo() * 2 + i) % Math.max(ml.length, 1)]).filter(Boolean).map((x) => P(x.hi, x.en) + ' — ' + x.path); out.push({ s: 1, t: P('मोबाइल सेटिंग', 'MOBILE SETTING OF THE DAY'), l: [P(mob.hi, mob.en) + ' — ' + mob.path].concat(more) }); }
    const shorts = st.slice(0, 14).map((x) => T(x).inshort || T(x).headline).filter(Boolean).slice(0, 6);
    if (shorts.length) out.push({ s: 0, t: P('संक्षेप में', 'CYBER FOUJI IN SHORT'), l: shorts });
    const pk = (S.ed && S.ed.pack) || {};
    if (pk.explainer) out.push({ s: 0, big: 1, t: P('5 मिनट में समझें: ', '5-MINUTE EXPLAINER: ') + P(pk.explainer.tHi, pk.explainer.tEn).toUpperCase(), l: String(P(pk.explainer.hi, pk.explainer.en)).split(/(?<=[.!?।])\s+(?=[A-Zऀ-ॿ])/).reduce((a, x, i) => { if (i % 2 === 0) a.push(x); else a[a.length - 1] += ' ' + x; return a; }, []) });
    if (pk.myth) out.push({ s: 1, t: P('मिथक बनाम तथ्य', 'MYTH VS FACT'), l: [P('मिथक: ', 'MYTH: ') + P(pk.myth.mHi, pk.myth.mEn), P('तथ्य: ', 'FACT: ') + P(pk.myth.fHi, pk.myth.fEn)] });
    if (pk.checklist) out.push({ s: 0, t: P(pk.checklist.tHi, pk.checklist.tEn).toUpperCase(), l: pk.checklist.items.map((x) => '✔ ' + P(x[1], x[0])) });
    if (pk.word) out.push({ s: 1, t: P('आज का शब्द', 'WORD OF THE DAY'), l: [pk.word.term + ' — ' + P(pk.word.hi, pk.word.en)] });
    const lr = (window.TG_LEARN || []).filter((x) => x.kind === 'course' || x.kind === 'ctf'); if (lr.length) { const o = (dayNo() * 2) % lr.length; out.push({ s: 0, t: P('मुफ़्त सीखें', 'LEARN FOR FREE'), l: [0, 1, 2, 3, 4].map((i) => lr[(o + i) % lr.length]).map((x) => x.title + ' — ' + x.org) }); }
    const jb = (window.TG_LEARN || []).filter((x) => x.sector === 'govt' || x.sector === 'pvt'); if (jb.length) { const o = (dayNo() * 3) % jb.length; out.push({ s: 0, t: P('नौकरी सूचना', 'CAREERS NOTICE'), l: [P('नौकरी के लिए कभी पैसे न दें; सिर्फ़ आधिकारिक साइट पर आवेदन करें।', 'Never pay for a job; apply only on the official website.')].concat([0, 1, 2, 3].map((i) => jb[(o + i) % jb.length]).map((x) => x.org + ' — ' + P('आधिकारिक भर्ती पेज', 'official recruitment page'))) }); }
    return out;
  }
  const DOS = [['Turn on two-factor authentication (2FA) on every important account', 'हर ज़रूरी खाते पर दो-चरण सत्यापन (2FA) चालू करें'], ['Install apps only from the official Play Store / App Store', 'ऐप सिर्फ़ आधिकारिक Play Store / App Store से लें'], ['Use a long, different password for each account', 'हर खाते का अलग और लंबा पासवर्ड रखें'], ['Check the sender and the web address before you log in', 'लॉगिन से पहले भेजने वाला और वेबसाइट का पता जाँचें'], ['Keep phone and apps updated', 'फ़ोन और ऐप अपडेट रखें'], ['Take a backup of important files regularly', 'ज़रूरी फ़ाइलों का नियमित बैकअप लें'], ['Call 1930 within the first hour of a fraud', 'फ्रॉड होने पर पहले घंटे में 1930 पर कॉल करें'], ['Block and report suspicious numbers and messages', 'संदिग्ध नंबर और मैसेज को ब्लॉक व रिपोर्ट करें'], ['Verify a request for money by calling the person on a known number', 'पैसे की माँग को जाने-पहचाने नंबर पर फ़ोन करके जाँचें'], ['Lock your phone with a PIN or biometric', 'फ़ोन को PIN या बायोमेट्रिक से लॉक रखें'], ['Check your bank statement every week', 'हर हफ़्ते बैंक स्टेटमेंट देखें'], ['Use a screen lock and “Find my device”', 'स्क्रीन लॉक और “Find my device” चालू रखें']];
  const DONTS = [['Never share OTP, PIN, CVV or password with anyone', 'OTP, PIN, CVV या पासवर्ड किसी को न बताएं'], ['Do not click links from unknown senders', 'अनजान भेजने वाले के लिंक पर क्लिक न करें'], ['Do not install APK files sent on WhatsApp or SMS', 'WhatsApp या SMS में आई APK फ़ाइल इंस्टॉल न करें'], ['Do not scan a QR code to “receive” money', 'पैसे “पाने” के लिए QR कोड स्कैन न करें'], ['Do not believe “digital arrest” calls — they are always fake', '“डिजिटल अरेस्ट” की कॉल पर भरोसा न करें — ये हमेशा फ़र्ज़ी होती हैं'], ['Do not pay a fee to get a job or a prize', 'नौकरी या इनाम के लिए कोई फ़ीस न दें'], ['Do not use public Wi-Fi for banking', 'पब्लिक Wi-Fi पर बैंकिंग न करें'], ['Do not share screen or remote-access apps with strangers', 'अनजान लोगों के साथ स्क्रीन शेयर / रिमोट-एक्सेस ऐप न चलाएं'], ['Do not post Aadhaar, PAN or card photos online', 'आधार, PAN या कार्ड की फ़ोटो ऑनलाइन न डालें'], ['Do not reuse one password everywhere', 'एक ही पासवर्ड हर जगह न रखें'], ['Do not delete chats or call logs after a fraud', 'फ्रॉड के बाद चैट या कॉल लॉग न मिटाएं'], ['Do not rush — scammers create panic', 'जल्दबाज़ी न करें — ठग घबराहट पैदा करते हैं']];
  const rotN = (arr, n, step) => { const o = (dayNo() * step) % arr.length; return [...Array(n)].map((x, i) => arr[(o + i) % arr.length]); };
  let NL = null;
  function infoSlot(cls) {
    if (!NL) NL = noticeList(); const short = /strip|band/.test(cls || ''); const pool = short ? NL.filter((x) => x.s) : NL; const it = pool[niI % pool.length]; niI++;
    const extra = short ? [] : noticeExtras(it);
    return '<div class="nt ' + (cls || '') + '" data-more="' + esc(extra.join('¦')) + '"><div class="nt-h">' + esc(it.t) + '</div><div class="nt-b">' + it.l.slice(0, short ? 2 : 6).map((x) => '<p>' + esc(x) + '</p>').join('') + '</div></div>';
  }
  /** More lines for a notice box that still has room (so no box is left half empty): tips, do's, don'ts and plain-word glossary, different each day. */
  function noticeExtras(it) {
    const hi = S.lang === 'hi'; const P = (h, e) => (hi ? h : e); const tl = BANK().tips || []; const gl = GLOSS[S.lang] || GLOSS.en; const out = [];
    for (let i = 0; i < 6; i++) { const t = tl[(dayNo() * 7 + niI * 3 + i) % Math.max(tl.length, 1)]; if (t) out.push(P(t.hi, t.en)); }
    rotN(DOS, 3, 5).forEach((x) => out.push('✔ ' + P(x[1], x[0]))); rotN(DONTS, 3, 5).forEach((x) => out.push('✘ ' + P(x[1], x[0])));
    for (let i = 0; i < 3; i++) { const g = gl[(dayNo() * 3 + niI + i) % gl.length]; out.push(g[0] + ' — ' + g[1]); }
    return Array.from(new Set(out)).filter((x) => it.l.indexOf(x) === -1).map((x) => '<p>' + esc(x) + '</p>');
  }
  function fitNt(el) {
    const b = el.querySelector('.nt-b'); if (!b) return; const over = () => el.scrollHeight > el.clientHeight + 1 || b.scrollHeight > b.clientHeight + 1;
    const max = /cp/.test(el.className) ? 15.5 : /col|tall|wide/.test(el.className) ? 21 : 17; const min = /cp/.test(el.className) ? 10.5 : 12;
    if (!el._base) el._base = b.innerHTML; else b.innerHTML = el._base;
    b.style.fontSize = min + 'px';
    const more = (el.dataset.more || '').split('¦').filter(Boolean);
    for (let g = 0; g < 14 && more.length; g++) { b.insertAdjacentHTML('beforeend', more[0]); if (over()) { b.lastElementChild.remove(); break; } more.shift(); }
    let ok = over() ? 8 : min; if (over()) { for (let f = min; f >= 8 && over(); f -= 0.5) b.style.fontSize = f + 'px'; ok = parseFloat(b.style.fontSize); }
    else { for (let f = min + 0.5; f <= max; f += 0.5) { b.style.fontSize = f + 'px'; if (over()) break; ok = f; } }
    b.style.fontSize = ok + 'px';
    if (/briefs/.test(el.className)) { while (over() && b.children.length > 1) b.lastElementChild.remove(); }
  }

  const siteBase = () => (learnUrl() || 'https://techguardians.in').replace(/\/+$/, '');
  /** An advertisement for Tech Guardians (photo + Hindi and English text). cls: strip | wide | tall */
  const AD_CHIPS = { course: [['Live classes', 'Certificate', 'Hands-on labs'], ['लाइव क्लास', 'सर्टिफिकेट', 'हैंड्स-ऑन लैब']], pdf: [['Easy language', 'Step by step', 'Instant download'], ['आसान भाषा', 'स्टेप बाय स्टेप', 'तुरंत डाउनलोड']], tool: [['Easy to use', 'Practical', 'By Tech Guardians'], ['इस्तेमाल में आसान', 'काम की', 'टेक गार्डियन्स का']], ctf: [['Learn by doing', 'Real scenarios', 'Hands-on'], ['करके सीखें', 'असली हालात', 'हैंड्स-ऑन']], site: [['Courses & labs', 'Tools & handbooks', 'Awareness events'], ['कोर्स और लैब', 'टूल और हैंडबुक', 'जागरूकता इवेंट']] };
  const adChips = (k, hi) => { const c = (AD_CHIPS[k] || AD_CHIPS.site)[hi ? 1 : 0]; return '<span class="ad-ch">' + c.map((x) => '<u>✔ ' + esc(x) + '</u>').join('') + '</span>'; };
  function adHtml(ad, cls, shape) {
    if (!ad) return '';
    const hi = S.lang === 'hi'; const tx = hi ? ad.hi : ad.en; const kd = KIND[ad.k] || KIND.site; const host = adHost(ad, cls === 'half' || cls === 'col');
    return '<a class="ad ' + (cls || '') + (shape ? ' sh-' + shape : '') + '" style="--kc:' + kd[2] + '" href="' + esc(adLink(ad)) + '" target="_blank" rel="noopener noreferrer">' + adMediaHtml(ad) + '<div class="ad-t"><span class="ad-top"><span class="ad-k">' + esc(hi ? kd[1] : kd[0]) + '</span><span class="ad-tag">' + (hi ? 'विज्ञापन' : 'AD') + '</span></span><b>' + esc(tx[0]) + '</b><span class="ad-d">' + esc(tx[1]) + '</span>' + adChips(ad.k, hi) + '<em>' + esc(host) + ' →</em></div></a>';
  }
  const sentences = (t) => String(t || '').split(/(?<=[.!?।])\s+/).map((x) => x.trim()).filter(Boolean);
  const bi = (hi, en) => '<span class="hi">' + esc(hi) + '</span><span class="en">' + esc(en) + '</span>';
  const PAPER_SEC = { crime: '#d93d2b', breach: '#e8890c', security: '#0066ff', ai: '#7c3aed', alert: '#c9960c', quantum: '#0daa6e', privacy: '#2563eb', india: '#db2777' };
  const SEC_EMOJI = { crime: '🚔', breach: '🔓', security: '🛡️', ai: '🤖', alert: '🚨', quantum: '⚛️', privacy: '🔒', india: '🇮🇳' };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
  const ICONS = {
    shield: '<path d="M200 36 L276 64 V122 C276 164 242 190 200 206 C158 190 124 164 124 122 V64 Z"/><path d="M164 120 L192 148 L240 96"/>',
    lock: '<rect x="146" y="104" width="108" height="86" rx="12"/><path d="M168 104 V82 a32 32 0 0 1 64 0 V104"/><circle cx="200" cy="146" r="9"/>',
    bug: '<ellipse cx="200" cy="124" rx="38" ry="52"/><path d="M200 72 V176 M162 104 L130 88 M162 130 L126 130 M162 156 L132 176 M238 104 L270 88 M238 130 L274 130 M238 156 L268 176 M184 72 L172 52 M216 72 L228 52"/>',
    chip: '<rect x="152" y="76" width="96" height="96" rx="10"/><rect x="178" y="102" width="44" height="44"/><path d="M172 76 V56 M200 76 V56 M228 76 V56 M172 172 V192 M200 172 V192 M228 172 V192 M152 100 H132 M152 124 H132 M152 148 H132 M248 100 H268 M248 124 H268 M248 148 H268"/>',
    bell: '<path d="M200 54 C158 54 148 92 148 124 C148 150 132 160 128 172 H272 C268 160 252 150 252 124 C252 92 242 54 200 54 Z"/><path d="M184 186 a16 16 0 0 0 32 0"/>',
    atom: '<ellipse cx="200" cy="124" rx="74" ry="28"/><ellipse cx="200" cy="124" rx="74" ry="28" transform="rotate(60 200 124)"/><ellipse cx="200" cy="124" rx="74" ry="28" transform="rotate(120 200 124)"/><circle cx="200" cy="124" r="9"/>',
    eye: '<path d="M110 124 C146 76 254 76 290 124 C254 172 146 172 110 124 Z"/><circle cx="200" cy="124" r="26"/><circle cx="200" cy="124" r="9"/>',
    flag: '<path d="M156 52 V200"/><path d="M156 62 H262 L240 94 L262 126 H156"/>',
  };
  const SEC_ICON = { crime: 'lock', breach: 'bug', security: 'shield', ai: 'chip', alert: 'bell', quantum: 'atom', privacy: 'eye', india: 'flag' };
  /** Picture used when a story has no photo of its own (or the photo cannot load). */
  function artUri(sec) {
    const color = (SEC_COLOR[sec] || '#00a3d9');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b2045"/><stop offset="1" stop-color="' + color + '"/></linearGradient></defs><rect width="400" height="240" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-opacity=".92" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[SEC_ICON[sec] || 'shield']) + '</g><text x="14" y="228" font-size="13" fill="#fff" fill-opacity=".75" font-family="Arial,sans-serif" letter-spacing="3">CYBER FOUJI TIMES</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  /** Conclusion of a story: 50 to 150 words (the AI writes it; very short ones are completed with the "why it matters" and "what to do" lines). */
  function conclOf(s) {
    const t = T(s); let parts = [t.conclusion];
    const n = (x) => String(x || '').split(/\s+/).filter(Boolean).length;
    if (n(parts.join(' ')) < 50) parts = parts.concat([t.why, t.action]);
    if (n(parts.join(' ')) < 50) parts.push(CONC[S.lang]);
    return words(parts.filter(Boolean).join(' '), 260);   // the whole news is covered; long text is fitted by making the type smaller
  }
  /** Story and conclusion as ONE article (no "conclusion" heading). */
  function articleOf(s, maxWords) {
    const t = T(s); const ps = paras(t.body); const c = conclOf(s); if (c) ps.push(c);   // story + full conclusion as one article
    let left = maxWords || 9999; const out = [];
    for (const p of ps) { if (left <= 0) break; const w = p.split(/\s+/); out.push(w.length > left ? w.slice(0, left).join(' ') + '…' : p); left -= w.length; }
    return out;
  }
  function cell(s, o) {
    o = o || {}; const t = T(s); const img = imgOf(s); const mode = o.mode || 'v'; const col = PAPER_SEC[s.section] || '#0066ff';
    const k = byline(s);
    const dg = t.diagram; const dia = (!img && !o.nobody && dg && Array.isArray(dg.steps) && dg.steps.length > 1) ? '<div class="bc-dia"><b>' + esc(dg.title || P0('कैसे होता है', 'HOW IT WORKS')) + '</b><ol>' + dg.steps.slice(0, 4).map((x) => '<li>' + esc(words(x, 12)) + '</li>').join('') + '</ol></div>' : '';
    const h = '<h3 class="bc-h">' + esc(t.headline) + '</h3>';
    // a real photo only: if the story has none (or it cannot be loaded) the photo is left out and the text takes the space
    const ph = img ? '<div class="bc-ph"><img src="' + esc(img) + '" alt="" data-hide-on-error="1" data-real="1"/></div>' + (s.imageCredit ? '<div class="bc-cap">' + esc(s.imageCredit) + '</div>' : '') : '';
    const sub = (t.standfirst && !o.nobody ? '<p class="bc-sub">' + esc(t.standfirst) + '</p>' : '');
    const bd = '<div class="bc-bd">' + (o.nobody ? [conclOf(s)] : articleOf(s, o.bw || 0)).map((x) => '<p>' + esc(x) + '</p>').join('') + '</div>';
    const cls = 'bc ' + (mode === 'h' ? 'h ' : mode === 'w' ? 'w ' : '') + (o.cls || '') + (img ? '' : ' nophoto');
    const attr = ' style="--cc:' + col + ';--tint:' + rgba(col, 0.055) + '" data-open="' + s.id + '"' + (o.hmax ? ' data-hmax="' + o.hmax + '"' : '');
    const src = '';
    if (mode === 'h') return '<article class="' + cls + '"' + attr + '><div class="bc-l">' + ph + '</div><div class="bc-r">' + h + k + dia + sub + bd + src + '</div></article>';
    if (mode === 'w') return '<article class="' + cls + '"' + attr + '>' + h + k + '<div class="bc-w2"><div class="bc-l">' + ph + '</div><div class="bc-r">' + dia + sub + bd + src + '</div></div></article>';
    return '<article class="' + cls + '"' + attr + '>' + h + k + ph + dia + sub + bd + src + '</article>';
  }
  /** Tech Guardians advertisements on the website itself (separate from the newspaper's list). */
  let wAd = [], wI = 0;
  const wReset = () => { const a = adsList().slice(); if (!a.length) { wAd = []; return; } const off = (dayNo() * 5 + 7) % a.length; wAd = a.slice(off).concat(a.slice(0, off)); wI = 0; };
  function webAd() {
    if (!wAd.length) return ''; const ad = wAd[wI % wAd.length]; const shape = wI % 2 === 0 ? 'c' : 's'; wI++; const hi = S.lang === 'hi'; const tx = hi ? ad.hi : ad.en; const kd = KIND[ad.k] || KIND.site;
    return '<a class="wad sh-' + shape + '" style="--kc:' + kd[2] + '" href="' + esc(adLink(ad)) + '" target="_blank" rel="noopener noreferrer">' + adMediaHtml(ad) + '<div class="wad-t"><span class="wad-top"><span class="ad-k">' + esc(hi ? kd[1] : kd[0]) + '</span><span class="wad-tag">' + (hi ? 'विज्ञापन' : 'ADVERTISEMENT') + ' · Tech Guardians</span></span><b>' + esc(tx[0]) + '</b><p>' + esc(tx[1]) + '</p><em>' + esc(adHost(ad)) + ' →</em></div></a>';
  }
  function filler(k) { return '<article class="bc fill">' + adSlot('tall') + '</article>'; }
  /** An inside page. Five different layouts (2x2 grid with an ad strip, ad band in the middle, ad side column, big lead story on top, L-shape). The layout changes with the date and the page number, so neighbouring pages never look the same. */
  function contentPage(list, n) {
    const tpl = (dayNo() + n * 2) % 5; const alt = (dayNo() + n) % 2 === 0;
    const fillAd = (cls) => '<article class="bc fill ' + cls + '">' + adSlot('tall') + '</article>';
    const need = (arr) => { while (arr.length < 4) arr.push(null); return arr; };
    const items = need(list.slice());
    const mk = (i, o) => (items[i] ? cell(items[i], o) : fillAd(o && o.cls || ''));
    let body;
    if (tpl === 0) body = '<div class="bs-grid">' + [mk(0, { cls: 'l tp' }), mk(1, { cls: 'r tp' }), mk(2, { cls: 'l bt' }), mk(3, { cls: 'r bt' })].join('') + '</div><div class="bs-ad">' + adSlot('strip') + '</div>';
    else if (tpl === 1) body = '<div class="bs-wrap' + (alt ? ' sl' : '') + '"><div class="bs-grid">' + [mk(0, { cls: 'l tp' }), mk(1, { cls: 'r tp' }), mk(2, { cls: 'l bt' }), mk(3, { cls: 'r bt' })].join('') + '</div><aside class="bs-side">' + adSlot('col') + adSlot('col') + '</aside></div>';
    else if (tpl === 2) body = '<div class="bs-grid mid">' + mk(0, { cls: 'l tp' }) + mk(1, { cls: 'r tp' }) + '<div class="bs-band">' + adSlot('band') + '</div>' + mk(2, { cls: 'l bt' }) + mk(3, { cls: 'r bt' }) + '</div>';
    else if (tpl === 3) body = '<div class="bs-t3">' + mk(0, { mode: 'w', cls: 'a1', hmax: 400 }) + mk(1, { cls: 'a2 nbb' }) + mk(2, { cls: 'a3 nbb' }) + mk(3, { cls: 'a4 nbb nbr' }) + '</div><div class="bs-ad">' + adSlot('strip') + '</div>';
    else body = '<div class="bs-t4' + (alt ? ' mir' : '') + '">' + mk(0, { cls: 'a1', hmax: 440 }) + mk(1, { mode: 'h', cls: 'a2' }) + mk(2, { mode: 'h', cls: 'a3' }) + mk(3, { mode: 'h', cls: 'a4 nbb' }) + '</div><div class="bs-ad">' + adSlot('strip') + '</div>';
    return '<div class="sheet pp bs">' + topBar(secName(list[0].section), n) + body + foot(n) + '</div>';
  }
  /** One line under the masthead: a high / critical alert if there is one, else the scam alert of the day. */
  function flashLine(st, scam, lang) {
    const hot = st.find((x) => /critical|high/i.test(x.severity || '') && x.id !== (st[0] && st[0].id)) || st.find((x) => /critical|high/i.test(x.severity || ''));
    const P = (h, e) => (lang === 'hi' ? h : e); const tip = dailyOf('tip', 'tips', 1); let h = '';
    if (hot) h += '<div class="np-flash" data-open="' + hot.id + '"><b>🚨 ' + P('हाई अलर्ट', 'HIGH ALERT') + '</b><span>' + esc(T(hot).headline) + '</span></div>';
    if (tip) h += '<div class="np-flash aware"><b>🛡️ ' + P('आज की साइबर टिप', 'CYBER TIP OF THE DAY') + '</b><span>' + esc(lang === 'hi' ? tip.hi : tip.en) + '</span></div>';
    return h;
  }
  const byline = (s) => '<div class="bc-by"><b>' + esc(P0('साइबर फौजी न्यूज़ सर्विस', 'CYBER FOUJI NEWS SERVICE')) + '</b><span><i></i>' + esc(secName(s.section)) + (s.severity ? ' · ' + esc(s.severity) : '') + '</span></div>';
  function mastHtml(st, meta) {
    const c = S.site || {}; const lang = S.lang; const hostOf = (u) => { try { return new URL(u).host + new URL(u).pathname.replace(/\/$/, ''); } catch (e) { return ''; } };
    const links = [['🌐', learnHost()], c.instagram ? ['◎', hostOf(c.instagram)] : null, c.youtube ? ['▶', hostOf(c.youtube)] : null, ['@', 'TechGuardians']].filter(Boolean);
    const secs = ['crime', 'breach', 'security', 'ai', 'alert', 'quantum', 'privacy', 'india'].map((k) => secName(k).toUpperCase()).join('  |  ');
    return '<div class="pp-mast"><div class="pp-qr">' + (qrSmall() ? '<img src="' + qrSmall() + '" alt=""/>' : '') + '<b>' + esc(P0('स्कैन करें', 'SCAN TO')) + '<br>' + esc(P0('ऑनलाइन पढ़ें', 'READ ONLINE')) + '</b></div>' +
      '<div class="pp-title"><h2>' + esc(brand()) + '</h2>' + (lang === 'en' ? '' : '<div class="mh">साइबर फौजी समाचार</div>') + '<div class="pp-tag">' + esc(SUBTITLE.toUpperCase()) + '</div></div>' +
      '<div class="pp-links">' + links.map((x) => '<div><i>' + x[0] + '</i> ' + esc(x[1]) + '</div>').join('') + '<div class="pp-ed">VOL. 1 · NO. ' + esc(S.ed.no) + '</div></div></div>' +
      '<div class="pp-date"><span>' + esc(P0('ऑल इंडिया डिजिटल', 'ALL INDIA DIGITAL')) + ' | ' + esc(wkday(S.ed.date)) + ', ' + esc(longDate(S.ed.date).replace(/^[^,]*,\s*/, '').toUpperCase()) + ' | ' + esc(P0('पन्ने ', 'PAGES ')) + meta.total + ' | ' + esc(P0('निःशुल्क', 'FREE')) + '</span><b>' + esc(P0('रोज़ सुबह ', 'NEW ISSUE DAILY AT ')) + esc((S.site && S.site.publishAt) || '5:30 AM IST') + '</b></div>' +
      '<div class="pp-desks"><span>' + esc(P0('डेस्क: ', 'DESKS: ')) + '</span>' + esc(secs) + '</div>';
  }
  function teaserStrip(meta) {
    const it = meta.items || []; if (!it.length) return '';
    return '<div class="pp-tz">' + it.map((x) => '<div class="pp-t" data-jump="' + x.pg + '"><b>' + esc(L().page.toUpperCase()) + ' ' + (x.pg + 1) + ' / ' + esc(String(x.sec).toUpperCase()) + '</b><div class="pp-tb">' + (x.img ? '<img src="' + esc(x.img) + '" alt="" data-hide-on-error="1"/>' : '') + '<span>' + esc(x.text) + '</span></div></div>').join('') + '</div>';
  }
  /** "More news" boxes at the bottom of the front page: a small photo, the headline and a one-line summary for stories that have no room elsewhere. */
  function moreNews(st, meta) {
    const two = () => '<div class="bs-ad two">' + adSlot('half') + adSlot('half') + '</div>';
    if (PADS()) return two();
    const rest = st.slice(meta.briefFrom || 4); const pool = rest.length >= 4 ? rest : st.slice(4);
    const item = (x) => { const t = T(x); const im = imgOf(x); return '<div class="br-i" data-open="' + x.id + '">' + (im ? '<img src="' + esc(im) + '" alt="" data-hide-on-error="1"/>' : '') + '<div><b>' + esc(t.headline) + '</b><span>' + esc(words(t.inshort || t.standfirst || paras(t.body)[0] || '', 24)) + '</span></div></div>'; };
    const box = (t, list) => '<div class="nt briefs"><div class="nt-h">' + esc(t) + '</div><div class="nt-b">' + list.map(item).join('') + '</div></div>';
    if (pool.length < 2) return two();
    const half = Math.ceil(Math.min(pool.length, 6) / 2);
    return '<div class="bs-ad two">' + box(P0('और ख़बरें', 'MORE NEWS'), pool.slice(0, half)) + box(P0('संक्षेप में', 'IN BRIEF'), pool.slice(half, half * 2)) + '</div>';
  }
  function frontPage(st, meta) {
    const lead = st[0]; const t = T(lead); const lang = S.lang; const img = imgOf(lead); const second = st[4] || st[1];
    const mob = dailyOf('mobile', 'mobile', 2); const scam = dailyOf('scam', 'scams', 3);
    const LB = { en: { take: 'Key takeaways', act: 'What to do now', help: 'Report within the Golden Hour', mob: 'Mobile setting', scam: 'Scam alert', edition: 'Edition: All India Digital' },
      hi: { take: 'मुख्य बातें', act: 'तुरंत क्या करें?', help: 'पहले 1 घंटे में शिकायत करें', mob: 'आज की मोबाइल सेटिंग', scam: 'फ्रॉड अलर्ट', edition: 'संस्करण: ऑल इंडिया डिजिटल' },
      hl: { take: 'Mukhya baatein', act: 'Turant kya karein?', help: 'Pehle 1 ghante mein shikayat karein', mob: 'Mobile setting', scam: 'Fraud alert', edition: 'Edition: All India Digital' } }[lang];
    const pick = (x) => (lang === 'hi' ? x.hi : x.en);
    const art = paras(t.body).join(' ') + ' ' + conclOf(lead);
    const takeaways = (t.diagram && t.diagram.steps && t.diagram.steps.length ? t.diagram.steps.slice(0, 4) : [t.inshort, t.standfirst, t.why].filter(Boolean).slice(0, 3));
    const acts = sentences(t.action).slice(0, 3); const act = acts.length ? acts : FLOW[lang][1].slice(0, 3);
    const tz = (cls, pg, text) => '<div class="np-tz ' + cls + '" data-jump="' + pg + '"><b>' + esc(L().page) + ' ' + (pg + 1) + '</b><span class="hi">' + esc(text) + '</span></div>';
    const col = PAPER_SEC[lead.section] || '#0066ff';
    const pic = img ? '<div class="tp-pic np-pic" data-ph="330"><img class="tp-img" alt="" src="' + esc(img) + '" data-hide-on-error="1" data-real="1"/></div>' + (lead.imageCredit ? '<div class="bc-cap">' + esc(lead.imageCredit) + '</div>' : '') : '';
    return '<div class="sheet pp front bs">' +
      mastHtml(st, meta) + teaserStrip(meta) + flashLine(st, scam, lang) +
      '<div class="np-lead' + (img ? '' : ' nophoto') + '" data-open="' + lead.id + '" style="--cc:' + col + '"><h3 class="np-h1">' + esc(t.headline) + '</h3>' + byline(lead) + (t.standfirst ? '<p class="np-sub">' + esc(t.standfirst) + '</p>' : '') + pic +
      '<div class="np-cols"><div class="np-art' + (lang === 'hi' ? ' hi' : '') + '">' + esc(words(art, 420)) + '</div><div class="np-box-col">' +
      (takeaways.length ? '<div class="np-box"><b>' + esc(LB.take) + '</b><ul>' + takeaways.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '') +
      '<div class="np-box red"><b>' + esc(LB.act) + '</b><ol>' + act.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ol></div></div></div></div>' +
      '<div class="bs-row3">' + st.slice(1, 4).map((x) => cell(x, { cls: 'sm', nobody: true, hmax: 250 })).join('') + '</div>' + moreNews(st, meta) +
      '<div class="np-help">🚨 <b>1930</b> National Cyber Helpline · cybercrime.gov.in · <span>' + esc(LB.help) + '</span></div>' + foot(1) + '</div>';
  }
  /** A real case from today's own edition (crime / breach desk), shown instead of the illustrative one. */
  function realCaseOf() { return stories().find((x) => (x.section === 'crime' || x.section === 'breach') && (x.body || (x.tr && x.tr[S.lang]))) || null; }
  function realCaseHtml(s, P) {
    const t = T(s); const hi = S.lang === 'hi'; const first = paras(t.body)[0] || t.standfirst || '';
    return '<div class="sr-box alert"><b class="sr-t">📰 ' + P('असली केस', 'Real Case') + ' <i>(' + esc(s.source) + ')</i></b><h4>' + esc(t.headline) + '</h4><p class="' + (hi ? 'hi' : 'en') + '">' + esc(words(first, 55)) + '</p>' +
      (t.action ? '<div class="moral"><b>' + P('क्या करें:', 'What to do:') + '</b> <span class="' + (hi ? 'hi' : 'en') + '">' + esc(words(t.action, 30)) + '</span></div>' : '') + '</div>';
  }
  function surakshaPage(n) {
    const B = BANK(); const hi = S.lang === 'hi'; const P = (h, e) => (hi ? h : e);
    const tip = dailyOf('tip', 'tips', 1); const mob = dailyOf('mobile', 'mobile', 2); const scam = dailyOf('scam', 'scams', 3); const cs = dailyOf('case', 'cases', 2);
    const fam = (S.ed && S.ed.pack && S.ed.pack.family) || pickDay(B.family, 0, 1); const qz = dailyOf('quiz', 'quiz', 4);
    const whoLbl = { seniors: P('बुज़ुर्ग', 'Seniors'), women: P('महिलाएं', 'Women'), students: P('युवा / छात्र', 'Students') };
    const csText = hi ? cs && cs.hi : cs && (cs.en || cs.hi); const rc = realCaseOf(); const pk = (S.ed && S.ed.pack) || {};
    const exBox = pk.explainer ? '<div class="sr-box ex"><b class="sr-t">🧠 ' + P('5 मिनट में समझें: ', '5-MINUTE EXPLAINER: ') + esc(P(pk.explainer.tHi, pk.explainer.tEn)) + '</b><div class="sr-ex ' + (hi ? 'hi' : 'en') + '">' + esc(P(pk.explainer.hi, pk.explainer.en)) + '</div></div>' : adSlot('wide');
    const mythBox = pk.myth ? '<div class="sr-box alert"><b class="sr-t">❓ ' + P('मिथक बनाम तथ्य', 'MYTH VS FACT') + '</b><p class="' + (hi ? 'hi' : 'en') + '"><b>' + P('मिथक: ', 'Myth: ') + '</b>' + esc(P(pk.myth.mHi, pk.myth.mEn)) + '</p><p class="' + (hi ? 'hi' : 'en') + '"><b>' + P('तथ्य: ', 'Fact: ') + '</b>' + esc(P(pk.myth.fHi, pk.myth.fEn)) + '</p></div>' : adSlot('half');
    const chkBox = pk.checklist ? '<div class="sr-box mob"><b class="sr-t">✅ ' + esc(P(pk.checklist.tHi, pk.checklist.tEn)) + '</b><ul>' + pk.checklist.items.map((x) => '<li>' + esc(P(x[1], x[0])) + '</li>').join('') + '</ul></div>' : adSlot('half');
    const lawBox = '<div class="sr-box"><b class="sr-t">⚖️ ' + P('साइबर कानून कोना', 'CYBER LAW CORNER') + '</b><ul>' + [['IT Act 66C', 'पहचान की चोरी — किसी और का पासवर्ड या डिजिटल पहचान इस्तेमाल करना', 'identity theft — using someone else’s password or digital identity'], ['IT Act 66D', 'कंप्यूटर/फ़ोन से किसी और का रूप धरकर ठगी', 'cheating by pretending to be someone else using a computer or phone'], ['IT Act 66E', 'निजता का उल्लंघन — निजी तस्वीरें खींचना या फैलाना', 'privacy violation — capturing or sharing private images'], ['IT Act 43', 'बिना अनुमति कंप्यूटर या डेटा को नुकसान पहुँचाना', 'damaging a computer system or data without permission'], ['DPDP Act 2023', 'आपके निजी डेटा पर आपके अधिकार', 'your rights over your personal data']].map((x) => '<li><b>' + x[0] + '</b> — ' + esc(P(x[1], x[2])) + '</li>').join('') + '</ul></div>';
    const reportBox = '<div class="sr-box mob"><b class="sr-t">📞 ' + P('शिकायत कहाँ करें (भारत)', 'WHERE TO REPORT (INDIA)') + '</b><ul>' + [['1930 · cybercrime.gov.in', 'ऑनलाइन ठगी और साइबर अपराध', 'online fraud and cybercrime'], ['sancharsaathi.gov.in', 'खोया फ़ोन, अपने नाम के सिम जाँचें, संदिग्ध कॉल/मैसेज की रिपोर्ट', 'lost phone, check SIMs in your name, report suspicious calls and messages'], ['cms.rbi.org.in', 'बैंक से हल न मिले तो RBI में शिकायत', 'complain to the RBI if your bank does not resolve it'], ['181', 'महिला हेल्पलाइन', 'women helpline'], ['112', 'आपातकाल', 'emergency']].map((x) => '<li><b>' + x[0] + '</b> — ' + esc(P(x[1], x[2])) + '</li>').join('') + '</ul></div>';
    const wordBox = pk.word ? '<div class="sr-box tip"><b class="sr-t">📖 ' + P('आज का शब्द', 'WORD OF THE DAY') + '</b><p class="' + (hi ? 'hi' : 'en') + '"><b>' + esc(pk.word.term) + '</b> — ' + esc(P(pk.word.hi, pk.word.en)) + '</p></div>' : '';
    return '<div class="sheet pp sura bs">' + topBar(P('सुरक्षा पन्ना', 'Suraksha Page'), n) +
      '<div class="sr-hero logo"><img class="sr-logo" src="/img/cyber-fouji-bsf.png" alt="Cyber Fouji"/><h3 class="sr-h">' + P('सुरक्षा पन्ना', 'Suraksha Page') + ' <small>' + P('रोज़ का डिजिटल सुरक्षा पन्ना · सेफ्टी डेस्क', 'Daily Digital Safety Page · Safety Desk') + '</small></h3></div>' + pageFoto('sura') + '<div class="sr-body" data-base="13.5">' +
      '<div class="sr-cols"><div class="sr-col">' +
      (scam ? '<div class="sr-box alert"><b class="sr-t">🚨 ' + P('आज का फ्रॉड अलर्ट', 'Scam of the Day') + '</b><h4>' + esc(P(scam.hi, scam.en)) + '</h4><div class="sr-s">' + P('कैसे पहचानें', 'Red flags') + '</div><ul>' + scam.flags.map((f) => '<li><span class="' + (hi ? 'hi' : 'en') + '">' + esc(hi ? f[1] : f[0]) + '</span></li>').join('') + '</ul></div>' : '') +
      (rc ? realCaseHtml(rc, P) : csText ? '<div class="sr-box"><b class="sr-t">📖 ' + P('केस स्टडी', 'Case Study') + ' <i>(' + P('उदाहरण', 'illustrative') + ')</i></b><p class="' + (hi ? 'hi' : 'en') + '">' + esc(csText) + '</p><div class="moral"><b>' + P('TechGuardians सीख:', 'TechGuardians moral:') + '</b> <span class="' + (hi ? 'hi' : 'en') + '">' + esc(hi ? cs.mHi : cs.mEn) + '</span></div></div>' : '') +
      '</div><div class="sr-col">' +
      (tip ? '<div class="sr-box tip"><b class="sr-t">💡 ' + P('आज की साइबर टिप', 'Daily Cyber Tip') + '</b><p class="' + (hi ? 'hi' : 'en') + '">' + esc(P(tip.hi, tip.en)) + '</p></div>' : '') +
      (mob ? '<div class="sr-box mob"><b class="sr-t">📱 ' + P('आज की मोबाइल सेटिंग', 'Mobile Setting of the Day') + '</b><h4>' + esc(P(mob.hi, mob.en)) + '</h4><code>' + esc(mob.path) + '</code><p class="' + (hi ? 'hi' : 'en') + '">' + esc(P(mob.whyHi, mob.whyEn)) + '</p></div>' : '') +
      '</div></div>' +
      '<div class="sr-bottom">' + (fam ? '<div class="sr-box fam"><b class="sr-t">👨‍👩‍👧 ' + P('परिवार का कोना — ', 'Family Corner — ') + esc(whoLbl[fam.who] || '') + '</b><p class="' + (hi ? 'hi' : 'en') + '">' + esc(P(fam.hi, fam.en)) + '</p></div>' : '') +
      (qz ? '<div class="sr-box quiz"><b class="sr-t">🧠 ' + P('दिमागी कसरत — असली या नकली?', 'Spot the Fake') + '</b><p class="' + (hi ? 'hi' : 'en') + '">' + esc(P(qz.qHi, qz.qEn)) + '</p><div class="ans">' + P('उत्तर: ', 'Answer: ') + esc(P(qz.aHi, qz.aEn)) + '</div></div>' : '') + '</div></div>' +
      exBox + '<div class="sr-cols"><div class="sr-col">' + mythBox + '</div><div class="sr-col">' + chkBox + '</div></div>' +
      '<div class="sr-cols"><div class="sr-col">' + lawBox + '</div><div class="sr-col">' + reportBox + '</div></div>' +
      '<div class="sr-cols sr-desk"><div class="sr-col"><div class="sr-box alert"><b class="sr-t">' + P('नागरिक हेल्पलाइन', 'CITIZEN’S HELPLINE') + '</b><div class="dk-1930">1930</div><p class="' + (hi ? 'hi' : 'en') + '">' + esc(L().helpIntro) + '</p><ol>' + L().steps.slice(0, 5).map((x) => '<li>' + x + '</li>').join('') + '</ol></div>' +
      '</div>' +
      '<div class="sr-col">' + wordBox + '<div class="sr-box"><b class="sr-t">' + P('साइबर सुरक्षा सीखें', 'LEARN CYBER SECURITY') + '</b><p class="' + (hi ? 'hi' : 'en') + '">' + esc(L().learnTxt) + ' <b>' + esc(learnHost()) + '</b></p></div></div></div>' +
      '<div class="np-help">🚨 <b>1930</b> National Cyber Helpline · cybercrime.gov.in · <span>' + P('पहले 1 घंटे में शिकायत करें', 'Report within the Golden Hour') + '</span></div>' + foot(n) + '</div>';
  }
  const seedKind = (k) => (window.TG_LEARN || []).filter((x) => x.kind === k);
  const dueTxt = (o) => (o.date ? (o.dateType === 'on' ? (S.lang === 'hi' ? 'तारीख: ' : 'On ') : (S.lang === 'hi' ? 'अंतिम तिथि: ' : 'Deadline ')) + shortDate(o.date) : '');
  function oppLi(o) {
    const meta = [o.org, o.place, dueTxt(o), o.cost].filter(Boolean).join(' · ');
    return '<li><b>' + esc(o.title) + '</b>' + (meta ? '<span class="en"> — ' + esc(meta) + '</span>' : '') + (o.note ? '<span class="en"> ' + esc(words(o.note, 18)) + '</span>' : '') + '</li>';
  }
  const rot = (arr, n, k) => { if (!arr.length) return []; const o = (dayNo() * 3 + (k || 0)) % arr.length; return arr.slice(o).concat(arr.slice(0, o)).slice(0, n); };
  /** Page of the issue: the interview with an expert (admin-entered only) and student voices. */
  function voicesPage(n) {
    const hi = S.lang === 'hi'; const P = (h, e) => (hi ? h : e); const iv = (COMM.interviews || [])[0]; const vo = (COMM.voices || []).slice(0, 3);
    const A = (x, y) => (hi && y ? y : x);
    let main;
    if (iv) {
      const qa = (iv.qa || []).slice(0, 4);
      main = '<div class="sr-box"><b class="sr-t">🎙️ ' + P('इस अंक का साक्षात्कार', 'Interview of the Issue') + ' <i>(' + esc(shortDate(iv.date)) + ')</i></b><div class="iv-head">' + (iv.photo ? '<img class="iv-ph" src="' + esc(iv.photo) + '" alt="" data-hide-on-error="1"/>' : '') + '<div><h4>' + esc(iv.name) + '</h4><div class="en">' + esc([iv.role, iv.org].filter(Boolean).join(' · ')) + '</div></div></div>' +
        '<h4>' + esc(A(iv.topic, iv.topicHi)) + '</h4><p class="' + (hi ? 'hi' : 'en') + '">' + esc(A(iv.intro, iv.introHi)) + '</p>' + qa.map((x) => '<p class="iv-q en"><b>Q. ' + esc(x.q) + '</b><br/>' + esc(words(x.a, 70)) + '</p>').join('') + '</div>';
    } else {
      main = '<div class="sr-box"><b class="sr-t">🎙️ ' + P('इस अंक का साक्षात्कार', 'Interview of the Issue') + '</b><h4>' + P('आपकी बात, विशेषज्ञ की ज़ुबानी', 'Insights straight from the experts') + '</h4><p class="' + (hi ? 'hi' : 'en') + '">' + P('हम साइबर सिक्योरिटी और डिजिटल फोरेंसिक के जाने-माने विशेषज्ञों के साक्षात्कार हर अंक में छापने की तैयारी कर रहे हैं। अगर आप इस क्षेत्र में काम करते हैं और अपना अनुभव साझा करना चाहते हैं, तो वेबसाइट के “Write for us” पेज से संपर्क करें।', 'We are lining up interviews with working professionals in Cyber Security and Digital Forensics for every issue. If you work in this field and would like to share your experience, reach out through the “Write for us” page on the website.') + '</p></div>';
    }
    const voices = '<div class="sr-box tip"><b class="sr-t">🎓 ' + P('छात्र और युवा शोधकर्ता', 'Student & Young Researcher Voices') + '</b>' + (vo.length ? vo.map((x) => '<p><b>' + esc(x.title) + '</b><br/><span class="en">' + esc(x.name) + (x.org ? ', ' + esc(x.org) : '') + ' — ' + esc(words(x.body, 38)) + '</span></p>').join('') : '<p class="' + (hi ? 'hi' : 'en') + '">' + P('छात्रों और युवा शोधकर्ताओं के लेख, रिसर्च अपडेट और प्रैक्टिकल राइट-अप यहाँ छपेंगे। अपना लेख भेजिए — website पर “Write for us”।', 'Articles, research updates and practical write-ups from students and young researchers appear here. Send yours — “Write for us” on the website.') + '</p>') + '</div>';
    const pol = '<div class="sr-box mob"><b class="sr-t">✍️ ' + P('आप भी लिखें', 'Write for us') + '</b><p class="' + (hi ? 'hi' : 'en') + '">' + P('साइबर सिक्योरिटी, डिजिटल फोरेंसिक, CTF write-up, टूल्स — 300+ शब्दों में अपना काम भेजें। चुने गए लेख पर नाम के साथ क्रेडिट मिलेगा।', 'Cyber Security, Digital Forensics, CTF write-ups, tools — send 300+ words of your own work. Selected pieces are published with your name and credit.') + '</p></div>';
    return '<div class="sheet pp sura bs voices">' + topBar(P('विशेषज्ञ आवाज़', 'Expert Voices'), n) + '<div class="sr-hero logo"><img class="sr-logo" src="/img/cyber-fouji-bsf.png" alt="Cyber Fouji"/><h3 class="sr-h">' + P('विशेषज्ञ आवाज़', 'Expert Voices') + ' <small>' + P('साक्षात्कार · छात्र लेख', 'Interviews · Student writing') + '</small></h3></div><div class="sr-body" data-base="14">' + main + '<div class="bs-ad">' + adSlot('wide') + '</div><div class="sr-cols"><div class="sr-col">' + voices + '</div><div class="sr-col">' + pol + '</div></div></div>' + '<div class="sr-ads">' + adSlot('tall') + adSlot('tall') + '</div>' + foot(n) + '</div>';
  }
  /** Page of the issue: jobs / internships and free learning (courses, CTFs, events). */
  const hostOf = (u) => { try { const x = new URL(u); return x.host.replace(/^www\./, '') + (x.pathname.length > 1 ? x.pathname.replace(/\/$/, '') : ''); } catch (e) { return ''; } };
  /** A related photo banner for pages that are not one story (Suraksha page, Careers page). */
  const pageFoto = (k) => { const f = S.ed && S.ed.photos && S.ed.photos[k]; return f && f.url ? '<div class="pg-foto"><img src="/api/news-img.php?u=' + encodeURIComponent(f.url) + '" alt="" data-hide-on-error="1"/><div class="bc-cap">' + esc(f.credit || '') + '</div></div>' : ''; };
  function careerPage(n) {
    const hi = S.lang === 'hi'; const P = (h, e) => (hi ? h : e); const opps = (COMM.opps || []).filter((o) => o.on !== false);
    const seeds = window.TG_LEARN || []; const base = learnHost();
    const shortPlace = (x) => String(x || '').replace(/^India\s*—.*$/, 'India').replace(/^India and remote.*$/, 'India · remote').slice(0, 44);
    const line = (o) => '<p><b>' + esc(o.title) + '</b> — ' + esc([String(o.title).toLowerCase().indexOf(String(o.org || '').toLowerCase()) !== -1 ? '' : o.org, o.place ? '📍 ' + shortPlace(o.place) : '', o.date ? '⏳ ' + dueTxt(o) : '', o.cost || ''].filter(Boolean).join(' · ')) + (hostOf(o.link) ? ' · <u>' + esc(P('आवेदन: ', 'Apply: ')) + esc(hostOf(o.link)) + '</u>' : '') + '</p>';
    const mine = (f) => opps.filter(f); const sd = (f) => seeds.filter(f);
    const pick = (a, b, k, c) => mine(a).concat(rot(sd(b), c, k)).slice(0, c);
    const intern = pick((o) => o.kind === 'internship', (o) => o.kind === 'internship' || o.kind === 'career', 1, 5);
    const tg = [['Tech Guardians — awareness guides, live classes and certificates', base + '/training'], ['Cyber Range — hands-on CTF labs', base + '/cyber-range'], ['PDF handbooks — hardening, phishing defence, networking', base + '/pdf-store'], ['Forensic & intelligence tools', base + '/forensic-engine.html'], ['Cyber awareness sessions for schools, colleges and offices', base + '/training/awareness-booking']];
    const tgHtml = tg.map((x) => '<p><b>' + esc(x[0]) + '</b> · <u>' + esc(P('देखें: ', 'Visit: ')) + esc(x[1]) + '</u></p>').join('');
    const learn = rot(sd((o) => o.kind === 'course'), 6, 4);
    const evs = mine((o) => ['ctf', 'workshop', 'conference', 'webinar', 'cert', 'course'].indexOf(o.kind) !== -1).slice(0, 3).concat(rot(sd((o) => ['ctf', 'cert', 'workshop', 'conference', 'webinar'].indexOf(o.kind) !== -1), 6, 7)).slice(0, 6);
    const live = (S.ed && S.ed.jobs && S.ed.jobs.length ? S.ed.jobs : JOBS);
    const deskJob = (sec) => opps.filter((o) => o.sector === sec && ['job', 'career'].indexOf(o.kind) !== -1).map((o) => ({ title: o.title, company: o.org, location: o.place || 'India', type: o.cost || '', link: o.link, via: 'our desk', last: o.date ? dueTxt(o) : '' }));
    const jline = (j) => '<p><b>' + esc(j.title) + '</b> — ' + esc(j.company) + ' · 📍 ' + esc(String(j.location).replace(/^India\s*—.*$/, 'India (see notice)')) + (j.type ? ' · ' + esc(j.type) : '') + (j.last ? ' · ⏳ ' + esc(j.last) : j.posted ? ' · ' + esc(P('पोस्ट: ', 'Posted ')) + esc(shortDate(j.posted)) : '') + ' · <u>' + esc(P('आवेदन: ', 'Apply: ')) + esc(hostOf(j.link)) + '</u> <i>(' + esc(j.via) + ')</i></p>';
    const pvtL = deskJob('pvt').concat(live.filter((j) => j.sector !== 'govt')); const govL = deskJob('govt').concat(live.filter((j) => j.sector === 'govt'));
    const portals = (sec) => rot(sd((o) => o.sector === sec), 12, sec === 'govt' ? 2 : 3).map(line);
    const vac = (list, sec) => { const rows = list.map(jline); const fb = portals(sec); const all = rows.concat(fb); return { show: all.slice(0, 7), more: all.slice(7) }; };
    const pv = vac(pvtL, 'pvt'); const gv = vac(govL, 'govt');
    const box = (t, html, more) => '<div class="nt cp" data-more="' + esc(Array.from(new Set(more || [])).filter((m) => html.indexOf(m) === -1).join('¦')) + '"><div class="nt-h">' + esc(t) + '</div><div class="nt-b">' + html + '</div></div>';
    const lrn = (a) => rot(a, 14, 3).map(line);
    const dd = (shown, more) => more.filter((m) => shown.indexOf(m) === -1);
    return '<div class="sheet pp bs careers">' + topBar(P('करियर और सीखना', 'Careers & Learning'), n) +
      pageFoto('careers') + '<h2 class="cp-h">' + P('नौकरी, इंटर्नशिप और मुफ़्त सीखने के मौके — एक ही पन्ने पर', 'Jobs, internships and free learning — all on one page') + '</h2>' +
      '<p class="cp-s">' + P('हर प्रविष्टि में जगह (location) और आवेदन/देखने का पता दिया है। रिक्तियाँ और अंतिम तिथि बदलती रहती हैं — आवेदन से पहले आधिकारिक नोटिस ज़रूर पढ़ें। नौकरी के लिए कभी पैसे न दें।', 'Each entry shows the location and where to apply. Vacancies and last dates change — read the official notice before you apply, and never pay money to get a job.') + '</p>' +
      '<div class="cp-grid" style="grid-template-rows:repeat(3,1fr)">' + box('🏢 ' + P('खुली रिक्तियाँ — भारत · प्राइवेट (पद अनुसार)', 'OPEN VACANCIES — INDIA · PRIVATE (POST-WISE)'), pv.show.join(''), pv.more) + box('🏛️ ' + P('खुली रिक्तियाँ — भारत · सरकारी (पद अनुसार)', 'OPEN VACANCIES — INDIA · GOVERNMENT (POST-WISE)'), gv.show.join(''), gv.more) +
      box('🧑‍🎓 ' + P('इंटर्नशिप और शुरुआत', 'INTERNSHIPS & FIRST JOBS'), intern.map(line).join(''), lrn(sd((o) => o.kind === 'internship' || o.kind === 'career'))) + box('🛡️ ' + P('टेक गार्डियन्स — सीखें और अभ्यास करें', 'TECH GUARDIANS — LEARN & PRACTISE'), tgHtml, []) +
      box('🎓 ' + P('मुफ़्त सीखने के प्लेटफ़ॉर्म', 'FREE LEARNING PLATFORMS'), learn.map(line).join(''), lrn(sd((o) => o.kind === 'course'))) + box('🏁 ' + P('CTF, सर्टिफिकेशन और इवेंट', 'CTFs, CERTIFICATIONS & EVENTS'), evs.map(line).join(''), lrn(sd((o) => ['ctf', 'cert', 'workshop', 'conference', 'webinar'].indexOf(o.kind) !== -1))) + '</div>' + foot(n) + '</div>';
  }
  function deskPage(st, n) {
    const srcs = Array.from(new Set(st.map((x) => x.source))).sort();
    return '<div class="sheet pp bs desk">' + topBar(L().desk, n) + '<div class="sr-hero logo"><img class="sr-logo" src="/img/cyber-fouji-bsf.png" alt="Cyber Fouji"/><h3 class="sr-h">' + esc(L().desk) + '</h3></div><div class="dk-cols"><div>' +
      '<div class="tp-box b2"><b>' + esc(L().help) + '</b><span class="dk-1930">1930</span><div>' + esc(L().helpIntro) + '</div><ol>' + L().steps.map((x) => '<li>' + x + '</li>').join('') + '</ol></div>' +
      '<div class="tp-box"><b>' + esc(L().learn) + '</b>' + esc(L().learnTxt) + ' <b class="dk-in">' + esc(learnHost()) + '</b></div>' +
      '<div class="tp-box"><b>' + esc(L().about) + '</b>' + esc(S.ed.ai ? L().aiNote('the original publishers') : L().summ('the original publishers')) + '</div>' +
      '</div>' +
      '<div><h4 class="dk-h">' + esc(L().gloss) + '</h4>' + GLOSS[S.lang].map((g) => '<div class="tp-box"><b>' + esc(g[0]) + '</b>' + esc(g[1]) + '</div>').join('') + '</div></div><div class="bs-ad two">' + adSlot('wide') + adSlot('wide') + '</div><div class="bs-ad tallbox">' + adSlot('wide') + '</div>' + foot(n) + '</div>';
  }
  /** Fit one story box of a page: photo and text sizes are tuned so the box is full but nothing is cut. */
  function fitCell(c) {
    const ph = c.querySelector('.bc-ph'); const bd = c.querySelector('.bc-bd'); const cl = c.querySelector('.bc-cl:not(.red)'); const small = c.classList.contains('sm');
    if (bd && !bd._full) bd._full = Array.from(bd.querySelectorAll('p')).map((p) => p.textContent);
    const setWords = (k) => { if (!bd) return; let left = k; bd.innerHTML = ''; bd._full.forEach((t) => { if (left <= 0) return; const w = t.split(/\s+/); const p = document.createElement('p'); p.textContent = w.length > left ? w.slice(0, left).join(' ') + '…' : t; bd.appendChild(p); left -= w.length; }); };
    const total = bd ? bd._full.join(' ').split(/\s+/).length : 0; let keep = total; if (bd) setWords(total);
    let h = small ? 110 : 180, f = 12.6; const hMax = +(c.dataset.hmax || 0) || (small ? 190 : 320); const hMid = small ? 90 : 130, hMin = small ? 70 : 90, fMin = 8.6;
    const ap = () => { if (ph) ph.style.setProperty('--ph', h + 'px'); if (bd) bd.style.fontSize = f + 'px'; if (cl) cl.style.fontSize = (f - 0.2) + 'px'; };
    const dia0 = c.querySelector('.bc-dia'); const rr = c.querySelector('.bc-r'); const over = () => c.scrollHeight > c.clientHeight + 1 || (rr && rr.scrollHeight > rr.clientHeight + 1); ap();
    // order: smaller photo, then smaller type (the whole text is kept), then the smallest photo, and only at the very end fewer words
    for (let i = 0; i < 120 && over(); i++) { if (h > hMid) h -= 10; else if (f > fMin) f -= 0.2; else if (h > hMin) h -= 10; else if (dia0 && !dia0._h) { dia0.style.display = 'none'; dia0._h = 1; } else if (bd && keep > 30) { keep = Math.floor(keep * 0.94); setWords(keep); } else break; ap(); }
    if (!over() && keep === total) for (let i = 0; i < 60; i++) { const h0 = h, f0 = f; if (f < 12.6) f += 0.2; else if (ph && h < hMax) h += 8; else if (f < (ph ? 13.8 : 17.5)) f += 0.2; else break; ap(); if (over()) { h = h0; f = f0; ap(); break; } }
  }
  /** Shrink or grow the front page and the Suraksha page so they fill the sheet exactly. */
  function fitFixed(el) {
    if (!el) return; const lim = el.clientHeight; const pic = el.querySelector('.np-pic'); const body = el.querySelector('.sr-body'); const lead = el.querySelector('.np-lead'); const art = el.querySelector('.np-art'); const boxes = el.querySelector('.np-box-col');
    el.querySelectorAll('.bc').forEach(fitCell);
    const base = body ? +(body.dataset.base || 15) : 15; const over = () => el.scrollHeight > lim || (body && body.scrollHeight > body.clientHeight + 1) || (lead && lead.scrollHeight > lead.clientHeight + 1);
    let ph = pic ? +(pic.dataset.ph || 260) : 0, f = 1, af = 15;
    const apply = () => { if (pic) pic.style.setProperty('--ph', ph + 'px'); if (body) body.style.fontSize = (base * f) + 'px'; if (art) { art.style.fontSize = af + 'px'; if (boxes) boxes.style.fontSize = Math.min(13, af - 1.5) + 'px'; } };
    apply();
    for (let i = 0; i < 90 && over(); i++) { if (pic && ph > 150) ph -= 10; else if (art && af > 9) af -= 0.3; else if (pic && ph > 90) ph -= 10; else if (f > 0.7) f -= 0.03; else break; apply(); }
    if (pic && !over()) for (let i = 0; i < 30 && ph < 280; i++) { const p0 = ph; ph += 8; apply(); if (over()) { ph = p0; apply(); break; } }
    if (art && !pic && !over()) { for (let i = 0; i < 70 && af < 30; i++) { const a0 = af; af += 0.3; apply(); if (over()) { af = a0; apply(); break; } } }
    // everything must sit between the masthead and the footer: if the page is still too tall, the story row and the "more news" boxes give way
    const row3 = el.querySelector('.bs-row3'); const brf = el.querySelectorAll('.nt.briefs');
    if (lead && over()) {
      for (let h = 520; h >= 340 && over(); h -= 20) { if (row3) row3.style.setProperty('height', h + 'px', 'important'); }
      for (let h = 236; h >= 140 && over(); h -= 12) brf.forEach((b) => { b.style.height = h + 'px'; });
      if (row3) el.querySelectorAll('.bs-row3 .bc').forEach(fitCell);
      brf.forEach(fitNt);
      for (let i = 0; i < 60 && over(); i++) { if (pic && ph > 90) ph -= 10; else if (art && af > 8) af -= 0.3; else if (f > 0.6) f -= 0.03; else break; apply(); }
    }
    // still empty room in the lead story (short text)? an advertisement fills it, then the type is fitted again
    if (art && lead && !lead.querySelector('.fill-ad') && !over()) { const room = lead.clientHeight - Array.from(lead.children).reduce((h, c) => h + c.offsetHeight + 8, 0); if (room > 150) { const d = document.createElement('div'); d.className = 'fill-ad bs-ad'; d.innerHTML = adSlot('wide'); d.firstElementChild.style.height = Math.min(room - 6, 300) + 'px'; lead.appendChild(d); (d.querySelector('.ad') ? fitAd(d.querySelector('.ad')) : fitNt(d.querySelector('.nt'))); if (over()) d.remove(); } }
    if (body && !over()) { for (let i = 0; i < 40; i++) { const pf = f; f += 0.03; apply(); if (over() || f > 1.5) { f = pf; apply(); break; } } }

    // Suraksha / desk style pages: if boxes still leave a gap, an advertisement fills it
    if (body && !body.querySelector('.fill-ad') && !over()) { const room = body.clientHeight - Array.from(body.children).reduce((h, c) => h + c.offsetHeight + 10, 0); if (room > 150) { const d = document.createElement('div'); d.className = 'fill-ad bs-ad'; d.innerHTML = adSlot('wide'); d.firstElementChild.style.height = Math.min(room - 6, 300) + 'px'; body.appendChild(d); (d.querySelector('.ad') ? fitAd(d.querySelector('.ad')) : fitNt(d.querySelector('.nt'))); if (over()) d.remove(); } }  }
  const MAXC = 2, PAPER_EXTRA = false;      // paper = front + up to 3 story pages + Suraksha + Cyber safety desk (Voices / Careers pages stay on the website tabs; set PAPER_EXTRA = true to print them too)
  function buildPages() {
    const st = stories(); const pages = [];
    if (!st.length) { S.pages = []; return; }
    const nContent = st.length > 4 ? Math.min(MAXC, Math.ceil((st.length - 4) / 4)) : 0; const total = 1 + nContent + 2;      // front + story pages + desk + Suraksha (last)
    const sc = dailyOf('scam', 'scams', 3); const tzi = [];
    for (let k = 1; k <= nContent; k++) { const x = st[4 + (k - 1) * 4]; if (x) tzi.push({ pg: k, sec: secName(x.section), text: T(x).headline, img: imgOf(x) }); }
    tzi.push({ pg: total - 2, sec: S.lang === 'hi' ? 'करियर' : 'Careers', text: S.lang === 'hi' ? 'सरकारी-प्राइवेट नौकरी, इंटर्नशिप और मुफ़्त कोर्स' : 'Govt & private jobs, internships and free courses', img: '' });
    tzi.push({ pg: total - 1, sec: S.lang === 'hi' ? 'सुरक्षा पन्ना' : 'Suraksha', text: sc ? (S.lang === 'hi' ? sc.hi : sc.en) : (S.lang === 'hi' ? 'रोज़ की डिजिटल सुरक्षा' : 'Daily digital safety'), img: '' });
    adReset(); NL = null; niI = 0; pages.push({ html: frontPage(st, { briefFrom: 4 + nContent * 4, sura: total - 1, second: nContent > 0 ? 1 : total - 1, total, items: tzi }), label: L().front, jump: 0 });
    let n = 2;
    for (let i = 4; i < 4 + nContent * 4 && i < st.length; i += 4) {
      const list = st.slice(i, i + 4);
      pages.push({ html: contentPage(list, n), label: secName(list[0].section) + ' · ' + words(T(list[0]).headline, 7) }); n++;
    }
    pages.push({ html: careerPage(n), label: S.lang === 'hi' ? 'करियर और सीखना' : 'Careers & Learning' }); n++;
    if (PAPER_EXTRA) { pages.push({ html: voicesPage(n), label: S.lang === 'hi' ? 'विशेषज्ञ और छात्र आवाज़' : 'Expert Voices' }); n++; }
    pages.push({ html: surakshaPage(n), label: S.lang === 'hi' ? 'सुरक्षा पन्ना और सेफ्टी डेस्क' : 'Suraksha Page & Safety Desk' });
    S.pages = pages; if (S.cur >= pages.length) S.cur = 0;
  }

  /* ---------- viewer: swipe / next through the pages ---------- */
  const pageAreaH = () => (document.fullscreenElement ? window.innerHeight - 40 : Math.max(480, window.innerHeight - 64 - 64 - 40));
  let dragMoved = false;
  function renderViewer() {
    const stage = $('ep-stage'); const pg = S.pages; if (!pg.length) return;
    const N = pg.length; const w = stage.clientWidth; const fit = Math.min((w - 24) / PW, 1.75); S.fit = fit; const sc = fit * (S.zoom || 1); const ph = Math.round(PH * sc), pw = Math.round(PW * sc);
    S.slot = w; S.sc = sc;
    $('ep-jump').innerHTML = pg.map((p, i) => '<option value="' + i + '">' + (i + 1) + '. ' + esc(p.label) + '</option>').join('');
    stage.innerHTML = '<div class="car" id="car"><div class="track" id="track" style="width:' + (N * w) + 'px;transform:translateX(' + (-S.cur * w) + 'px)">' +
      pg.map((p, i) => '<div class="slot" data-i="' + i + '" style="width:' + w + 'px"><div class="pw" style="width:' + pw + 'px;height:' + ph + 'px"><div class="pin" style="transform:scale(' + sc + ')">' + p.html + '</div></div></div>').join('') + '</div></div>';
    fitAll(stage); bindDrag(); pos(); playVideos(stage); if ((S.zoom || 1) > 1.02) stage.classList.add('zoomed');
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitAll($('ep-stage')));
  }
  function bindDrag() {
    const car = $('car'); const track = $('track'); if (!car) return; let x0 = 0, base = 0, down = false, t0 = 0;
    car.addEventListener('pointerdown', (e) => { if ((S.zoom || 1) > 1.02) return; if (e.pointerType === 'mouse' && e.button !== 0) return; down = true; dragMoved = false; x0 = e.clientX; t0 = Date.now(); base = -S.cur * S.slot; });
    car.addEventListener('pointermove', (e) => {
      if (!down) return; let dx = e.clientX - x0; if (Math.abs(dx) > 6) { if (!dragMoved) { dragMoved = true; track.classList.add('drag'); try { car.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } } }
      if (!dragMoved) return; const N = S.pages.length; if ((S.cur === 0 && dx > 0) || (S.cur === N - 1 && dx < 0)) dx *= 0.3;
      track.style.transform = 'translateX(' + (base + dx) + 'px)';
    });
    const end = (e) => {
      if (!down) return; down = false; track.classList.remove('drag'); const dx = e.clientX - x0; const fast = Date.now() - t0 < 350 && Math.abs(dx) > 30;
      if (dragMoved && (Math.abs(dx) > S.slot * 0.18 || fast)) go(S.cur + (dx < 0 ? 1 : -1)); else go(S.cur);
      setTimeout(() => { dragMoved = false; }, 30);
    };
    car.addEventListener('pointerup', end); car.addEventListener('pointercancel', end);
  }
  function go(i) {
    const N = S.pages.length; if (!N) return; S.cur = Math.max(0, Math.min(N - 1, i));
    const track = $('track'); if (track) track.style.transform = 'translateX(' + (-S.cur * S.slot) + 'px)'; pos();
  }
  function pos() {
    const N = S.pages.length; if (!N) return; const p = S.pages[S.cur];
    $('ep-pos').textContent = L().page + ' ' + (S.cur + 1) + ' / ' + N; $('ep-jump').value = String(S.cur);
    $('ep-bar-fill').style.width = ((S.cur + 1) / N * 100) + '%'; $('ep-al').disabled = S.cur === 0; $('ep-ar').disabled = S.cur === N - 1;
    document.querySelectorAll('.slot').forEach((el) => { el.style.visibility = Math.abs(+el.dataset.i - S.cur) <= 1 ? 'visible' : 'hidden'; });
  }
  const turn = (d) => go(S.cur + d);
  /* ---------- PDF download: every page of today's edition, with logo, branding and credit ---------- */
  const loadScript = (src) => new Promise((res, rej) => { if (document.querySelector('script[data-lib="' + src + '"]')) { res(); return; } const el = document.createElement('script'); el.src = src; el.dataset.lib = src; el.onload = res; el.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(el); });
  const imgsReady = (root) => Promise.all(Array.from(root.querySelectorAll('img')).map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = r; setTimeout(r, 4000); }))));
  /** html2canvas cannot draw SVG pictures, so the built-in art is turned into PNG first. */
  const rasterArt = (root) => Promise.all(Array.from(root.querySelectorAll('img')).filter((im) => /^data:image\/svg|\.svg(\?|$)/i.test(im.getAttribute('src') || '')).map((im) => new Promise((res) => {
    const g = new Image(); g.onload = () => { try { const c = document.createElement('canvas'); c.width = 800; c.height = 480; c.getContext('2d').drawImage(g, 0, 0, 800, 480); im.src = c.toDataURL('image/png'); } catch (e) { /* keep svg */ } res(); }; g.onerror = res; g.src = im.getAttribute('src');
  })));
  /** html2canvas cannot draw video: use the poster picture, or grab the first frame. */
  const rasterVideos = (root) => Promise.all(Array.from(root.querySelectorAll('video')).map((v) => new Promise((res) => {
    const swap = (src) => { const im = new Image(); im.alt = ''; im.src = src; v.replaceWith(im); res(); };
    if (v.getAttribute('poster')) { swap(v.getAttribute('poster')); return; }
    const done = () => { try { const c = document.createElement('canvas'); c.width = v.videoWidth || 640; c.height = v.videoHeight || 360; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); swap(c.toDataURL('image/jpeg', 0.85)); } catch (e) { swap('/img/logo-1024.png'); } };
    v.addEventListener('loadeddata', () => { try { v.currentTime = 0.1; } catch (e) { done(); } }, { once: true }); v.addEventListener('seeked', done, { once: true }); v.addEventListener('error', () => swap('/img/logo-1024.png'), { once: true }); setTimeout(() => { if (v.isConnected) done(); }, 4000); v.load();
  })));
  function pdfProgress(msg, frac) {
    let b = $('pdfp'); if (!b) { b = document.createElement('div'); b.id = 'pdfp'; b.className = 'pdfp'; b.innerHTML = '<b></b><div><i></i></div>'; document.body.appendChild(b); }
    if (msg === null) { b.remove(); return; } b.querySelector('b').textContent = msg; b.querySelector('i').style.width = Math.round(frac * 100) + '%';
  }
  async function downloadPdf() {
    if (!S.pages.length || S.pdfBusy) return; S.pdfBusy = true; const btns = Array.from(document.querySelectorAll('[data-pdf]')); btns.forEach((x) => { x.disabled = true; x.classList.add('busy'); });
    const holder = document.createElement('div');
    try {
      pdfProgress('Preparing your PDF…', 0.02);
      await loadScript('/js/vendor/html2canvas.min.js'); await loadScript('/js/vendor/jspdf.umd.min.js');
      const { jsPDF } = window.jspdf; const date = S.ed ? S.ed.date : '';
      const pdf = new jsPDF({ unit: 'mm', format: PAPER_MM, compress: true });
      pdf.setProperties({ title: TITLE + ' – ' + date, subject: 'Daily cyber security newspaper', author: TITLE, creator: TITLE, keywords: 'cyber security, cyber crime, fraud, AI, quantum' });
      holder.style.cssText = 'position:fixed;left:0;top:0;width:' + PW + 'px;height:' + PH + 'px;z-index:-1;overflow:hidden'; document.body.appendChild(holder);
      const H = PAPER_MM[1]; const off = 0; const N = S.pages.length;
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      for (let i = 0; i < N; i++) {
        pdfProgress('Page ' + (i + 1) + ' of ' + N + '…', 0.05 + 0.9 * (i / N)); holder.innerHTML = S.pages[i].html; await rasterVideos(holder); await imgsReady(holder); await rasterArt(holder); await imgsReady(holder); fitAll(holder);
        const el = holder.firstElementChild; const canvas = await window.html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false, width: PW, height: PH, scrollX: 0, scrollY: 0 });
        if (i > 0) pdf.addPage(); pdf.addImage(canvas.toDataURL('image/jpeg', 0.8), 'JPEG', 0, 0, PAPER_MM[0], PAPER_MM[1], undefined, 'FAST');
        const base = el.getBoundingClientRect();
        el.querySelectorAll('a[href]').forEach((a) => { const r = a.getBoundingClientRect(); if (r.width > 2) pdf.link((r.left - base.left) / PW * PAPER_MM[0], (r.top - base.top) / PH * PAPER_MM[1], r.width / PW * PAPER_MM[0], r.height / PH * PAPER_MM[1], { url: a.href }); });
        await new Promise((r) => setTimeout(r, 0));
      }
      pdfProgress('Saving…', 0.98); pdf.save('Cyber-Fouji-Times-' + date + '-' + S.lang + '.pdf');
    } catch (e) { console.error(e); pdfProgress(null); if (confirm('The PDF could not be made here. Open the print window instead (choose “Save as PDF”)?')) printAll(); }
    finally { holder.remove(); setTimeout(() => pdfProgress(null), 900); S.pdfBusy = false; btns.forEach((x) => { x.disabled = false; x.classList.remove('busy'); }); }
  }
  function printAll() {
    if (!S.pages.length) return;
    $('print-area').innerHTML = S.pages.map((p) => p.html).join(''); rasterVideos($('print-area')).then(() => fitAll($('print-area')));
    const prev = document.title; document.title = 'Cyber-Fouji-Times-' + (S.ed ? S.ed.date : ''); window.print(); setTimeout(() => { document.title = prev; }, 800);
  }
  /** Zoom the newspaper: buttons, Ctrl+wheel, double click/tap, +/- keys; pinch works too on phones. */
  function setZoom(z) {
    z = Math.max(1, Math.min(3.2, z)); S.zoom = z; const sc = (S.fit || 1) * z; const st = $('ep-stage');
    document.querySelectorAll('#car .pw').forEach((pw) => { pw.style.width = Math.round(PW * sc) + 'px'; pw.style.height = Math.round(PH * sc) + 'px'; const pin = pw.firstElementChild; if (pin) pin.style.transform = 'scale(' + sc + ')'; });
    if (st) st.classList.toggle('zoomed', z > 1.02); if ($('ep-zv')) $('ep-zv').textContent = Math.round(z * 100) + '%';
  }
  function onWheel(e) {
    if (S.view !== 'paper' || !S.pages.length) return;
    if (e.ctrlKey) { e.preventDefault(); setZoom((S.zoom || 1) * (e.deltaY < 0 ? 1.15 : 0.87)); return; }
    const d = e.deltaX; if (Math.abs(d) < 8 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;      // sideways scroll turns the page; up/down scrolls the tall newspaper page
    const dir = d > 0 ? 1 : -1; const N = S.pages.length;
    if ((dir > 0 && S.cur >= N - 1) || (dir < 0 && S.cur <= 0)) return;      // at the ends the page scrolls normally
    e.preventDefault(); const now = Date.now(); if (now - S.wheelT < 650) return; S.wheelT = now; turn(dir);
  }

  /* ---------- album ---------- */
  function renderAlbum() {
    if (S.view === 'archive' && window.TGN && window.TGN.views && window.TGN.views.archive) window.TGN.views.archive();
    const a = $('album'); if (!a) return;
    if (!S.dates.length) { a.innerHTML = '<div class="empty" style="grid-column:1/-1">The album fills up with one edition every day.</div>'; return; }
    a.innerHTML = S.dates.map((d) => '<button class="cover" type="button" data-edition="' + esc(d.date) + '"><div class="ci">' + (d.lead && (d.lead.image || d.lead.url) ? imgTag(d.lead, '') : '📰') + '</div><div class="cb"><div class="cv">Vol. 1 · No. ' + d.no + '</div><div class="cd">' + esc(shortDate(d.date)) + '</div><div class="ch">' + esc(d.lead ? d.lead.headline : '') + '</div></div></button>').join('');
  }

  /* ---------- live wire ---------- */
  const DESKS = [['all', 'All'], ['india', '🇮🇳 India'], ['global', '🌍 Global'], ['fraud', 'Fraud & scams'], ['ai', 'AI security'], ['quantum', 'Quantum'], ['adv', 'Advisories']];
  const RX = { ai: /\b(ai|a\.i\.|llms?|artificial intelligence|chatgpt|openai|anthropic|deepseek|generative|prompt injection|jailbreak|deepfake)\b/i, q: /quantum|qubit|\bpqc\b/i, fraud: /fraud|scam|phish|digital arrest|sextort|upi|otp|sim[- ]swap|loan app|investment|extortion|blackmail|vishing|smishing|identity theft|arrest/i };
  const wtext = (it) => (it.title || '') + ' ' + (it.summary || '') + ' ' + (it.category || '');
  function inDesk(it, d) {
    if (d === 'all') return true; if (d === 'india') return it._feed === 'india'; if (d === 'global') return it._feed === 'global';
    if (d === 'ai') return RX.ai.test(wtext(it)); if (d === 'quantum') return RX.q.test(wtext(it)); if (d === 'fraud') return RX.fraud.test(wtext(it));
    return !!it.severity || /^(CISA|CERT-In|NCSC UK|NVD|Project Zero)$/i.test(it.source || '') || /advisory|cve-\d/i.test(it.title || '');
  }
  function renderWire() {
    const w = S.q.toLowerCase().split(/\s+/).filter(Boolean);
    const rows = S.wire.filter((it) => inDesk(it, S.desk) && (!S.src || it.source === S.src) && w.every((x) => (wtext(it) + ' ' + (it.source || '')).toLowerCase().indexOf(x) !== -1)).sort((a, b) => tsOf(b) - tsOf(a));
    $('wire-list').innerHTML = rows.length ? rows.slice(0, S.shown).map((it) => { const u = safeUrl(it.url); return u ? '<a class="wl" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer nofollow"><small>' + esc(it.source) + ' · ' + esc(ago(it)) + (it.category ? ' · ' + esc(it.category) : '') + '</small><h4>' + esc(it.title) + '</h4>' + (it.summary && it.summary !== it.title ? '<p>' + esc(it.summary) + '</p>' : '') + '</a>' : ''; }).join('') : '<div class="empty">No headlines match.</div>';
    $('wire-more').hidden = rows.length <= S.shown;
  }
  function loadWire() {
    return Promise.all(['global', 'india'].map((f) => getJSON('/api/news.php?feed=' + f).then((d) => (d.items || []).map((i) => { i._feed = f; return i; })).catch(() => null))).then((res) => {
      if (!res[0] && !res[1]) return;
      const seen = {}, all = [];
      res.forEach((rows) => (rows || []).forEach((it) => { const k = (it.title || '').toLowerCase().slice(0, 100); if (k && !seen[k] && safeUrl(it.url)) { seen[k] = 1; all.push(it); } }));
      all.sort((a, b) => tsOf(b) - tsOf(a)); S.wire = all;
      const set = {}; all.forEach((i) => { if (i.source) set[i.source] = (set[i.source] || 0) + 1; });
      $('src').innerHTML = '<option value="">All sources (' + Object.keys(set).length + ')</option>' + Object.keys(set).sort().map((s) => '<option value="' + esc(s) + '"' + (s === S.src ? ' selected' : '') + '>' + esc(s) + ' (' + set[s] + ')</option>').join('');
      renderTicker(); renderWire();
    });
  }

  /* ---------- views and wiring ---------- */
  const VIEWS = ['stories', 'paper', 'archive', 'wire', 'careers', 'learn', 'experts', 'safe', 'write'];
  function showView(v) {
    S.view = v;
    document.querySelectorAll('#subnav [data-view]').forEach((a) => { if (a.dataset.view === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.querySelectorAll('#main-nav [data-view]').forEach((a) => { if (!a.dataset.helpline) { if (a.dataset.view === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    VIEWS.forEach((x) => { const el = $('v-' + x); if (el) el.hidden = x !== v; });
    if (v === 'paper') renderViewer();
    if (window.TGN && window.TGN.views && window.TGN.views[v]) window.TGN.views[v]();
    try { history.replaceState(null, '', '#' + v); } catch (e) { /* ignore */ }
  }
  function applySite(c) {
    S.site = c; document.body.classList.toggle('pp-photo', !!c.paperPhoto); NL = null; TITLE = (!c.title || /^(the )?cyber fouji (times|samachar)$/i.test(c.title.trim())) ? 'Cyber Fouji Samachar' : c.title; C.whatsapp = c.whatsapp || C.whatsapp;
    document.title = TITLE + ' – ' + SUBTITLE; S.publishAt = c.publishAt || '5:30 AM IST';
    $('m-h1').textContent = TITLE; $('m-sub').textContent = SUBTITLE; $('d-help').textContent = c.helpline || '1930'; $('f-title').textContent = TITLE;
    const an = $('announce'); if (c.announcement) { an.textContent = c.announcement; an.hidden = false; } else an.hidden = true;
    $('c-note').textContent = c.creditNote || ''; $('c-name').textContent = c.creditName || ''; $('c-title').textContent = c.creditTitle || ''; if (!c.creditName) $('credit').hidden = true;
    ['l-wa', 'f-wa', 'm-wa'].forEach((id) => { const a = $(id); if (a && c.whatsapp) a.href = c.whatsapp; });
    const lu = c.learnUrl || 'https://techguardians.in'; [['l-learn', lu], ['m-learn', lu], ['f-learn', lu], ['f-ig', c.instagram], ['f-yt', c.youtube]].forEach((x) => { const a = $(x[0]); if (a && x[1]) a.href = x[1]; }); if (!c.instagram) $('f-ig').hidden = true; if (!c.youtube) $('f-yt').hidden = true;
    const dOn = c.donateOn !== false; $('donate-btn').hidden = !dOn; $('f-donate').hidden = !dOn; $('donate-lbl').textContent = c.donateLabel || 'Donate'; $('f-donate-lbl').textContent = c.donateLabel || 'Donate';
    if (c.tips && c.tips.length) window.TG_TIPS = c.tips.concat(window.TG_TIPS || []);
    if (c.hindi === false) { S.lang = 'en'; document.getElementById('lang').hidden = true; }
  }
  /** Download any past issue as a PDF (builds its pages in memory, then puts the current edition back). */
  async function downloadIssue(date) {
    const prev = S.ed; const prevCur = S.cur;
    try {
      const d = await getJSON('/api/edition.php?date=' + encodeURIComponent(date)); if (!d.edition) return false;
      S.ed = Object.assign({}, d.edition, { stories: (d.edition.stories || []).filter((x) => !x.hidden) }); buildPages(); await downloadPdf(); return true;
    } catch (e) { notice('That issue could not be prepared.'); return false; } finally { S.ed = prev; S.cur = prevCur; buildPages(); if (S.view === 'paper') renderViewer(); }
  }
  window.TGN = { S, esc, safeUrl, getJSON, longDate, shortDate, imgTag, T, secName, words, paras, openEdition, downloadIssue, showView, comm: () => COMM, jobs: () => JOBS, views: {} };
  function init() {
    $('yr').textContent = new Date().getFullYear();
    ['l-wa', 'f-wa', 'm-wa'].forEach((id) => { const a = $(id); if (a) a.href = C.whatsapp || '#'; });
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (dragMoved && t.closest('#car')) { e.preventDefault(); return; }
      const jp = t.closest('[data-jump]'); if (jp && jp.closest('#car')) { e.preventDefault(); go(+jp.dataset.jump); return; }
      if (t.closest('[data-donate]')) { e.preventDefault(); openDonate(); return; }
      const am = t.closest('[data-amt]'); if (am) { drawDonate(+am.dataset.amt); return; }
      const cp = t.closest('[data-copy]'); if (cp) { const v = cp.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => { cp.textContent = '✔'; }, () => { cp.textContent = v; }); return; }
      const o = t.closest('[data-open]'); if (o) { e.preventDefault(); openStory(o.dataset.open); return; }
      const lg = t.closest('[data-lang]'); if (lg) { if (lg.closest('#reader')) { S.rl = lg.dataset.lang; openStory(S.openId); } else setLang(lg.dataset.lang); return; }
      const sc = t.closest('[data-sec]'); if (sc) { e.preventDefault(); S.sec = sc.dataset.sec; renderPortal(); if (sc.dataset.gostories) { showView('stories'); window.scrollTo({ top: 0 }); } return; }
      const v = t.closest('[data-view]'); if (v) {
        e.preventDefault(); $('main-nav').classList.remove('open'); showView(v.dataset.view);
        if (v.dataset.helpline) { S.sec = 'crime'; renderPortal(); window.scrollTo({ top: 0 }); }
        else if (v.dataset.view === 'paper') $('ep-bar').scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo({ top: 0 });
        return;
      }
      const ed = t.closest('[data-edition]'); if (ed) { openEdition(ed.dataset.edition, 'paper'); return; }
      if (t.closest('[data-latest]')) { e.preventDefault(); notice(''); const l = S.dates[0]; if (l) openEdition(l.date, 'paper'); return; }
      const g = t.closest('[data-go]'); if (g) { turn(+g.dataset.go); return; }
      if (t.closest('#donate [data-close]') || t === $('donate')) { closeDonate(); return; }
      if (t.closest('[data-close]') || t === $('reader')) closeReader();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeReader(); closeDonate(); }
      if (!$('reader').hidden || !$('donate').hidden) return;
      if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-open]')) openStory(e.target.dataset.open);
      if (S.view === 'paper' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName || '')) { if (e.key === '+' || e.key === '=') { setZoom((S.zoom || 1) * 1.2); return; } if (e.key === '-' || e.key === '_') { setZoom((S.zoom || 1) / 1.2); return; } if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); turn(1); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); turn(-1); } if (e.key === 'Home') go(0); if (e.key === 'End') go(S.pages.length - 1); }
    });
    $('ep-zin').addEventListener('click', () => setZoom((S.zoom || 1) * 1.3)); $('ep-zout').addEventListener('click', () => setZoom((S.zoom || 1) / 1.3)); $('ep-zfit').addEventListener('click', () => setZoom(1));
    $('ep-stage').addEventListener('dblclick', (e) => { if (e.target.closest('a,button,[data-jump]')) return; setZoom((S.zoom || 1) > 1.05 ? 1 : 2.2); });
    $('ep-prev').addEventListener('click', () => turn(-1)); $('ep-next').addEventListener('click', () => turn(1));
    $('ep-jump').addEventListener('change', (e) => go(+e.target.value)); $('ep-al').addEventListener('click', () => turn(-1)); $('ep-ar').addEventListener('click', () => turn(1));
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-pdf]'); if (b) { e.preventDefault(); downloadPdf(); return; } const g = e.target.closest('[data-view-go]'); if (g) { e.preventDefault(); showView(g.dataset.viewGo); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
    $('ep-full').addEventListener('click', () => { const s = $('ep-stage'); if (document.fullscreenElement) document.exitFullscreen(); else if (s.requestFullscreen) s.requestFullscreen(); });
    const stage = $('ep-stage'); stage.addEventListener('wheel', onWheel, { passive: false });
    let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (S.view === 'paper') renderViewer(); }, 200); });
    document.addEventListener('fullscreenchange', () => setTimeout(() => { if (S.view === 'paper') renderViewer(); }, 150));
    $('sq').addEventListener('input', (e) => { S.sq = e.target.value; renderPortal(); });
    $('wire-tabs').innerHTML = DESKS.map((d) => '<button type="button" role="tab" data-desk="' + d[0] + '" aria-selected="' + (d[0] === S.desk) + '">' + d[1] + '</button>').join('');
    $('wire-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-desk]'); if (!b) return; S.desk = b.dataset.desk; S.shown = 30; Array.from($('wire-tabs').children).forEach((x) => x.setAttribute('aria-selected', String(x === b))); renderWire(); });
    let qt; $('q').addEventListener('input', (e) => { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => { S.q = v; S.shown = 30; renderWire(); }, 200); });
    $('src').addEventListener('change', (e) => { S.src = e.target.value; S.shown = 30; renderWire(); });
    $('wire-more').addEventListener('click', () => { S.shown += 30; renderWire(); });
    $('theme').addEventListener('click', () => { const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', c); try { localStorage.setItem('tgn-theme', c); } catch (x) { /* ignore */ } });
    $('menu').addEventListener('click', () => { const n = $('main-nav'); const o = n.classList.toggle('open'); $('menu').setAttribute('aria-expanded', String(o)); });
    document.addEventListener('error', (e) => { const el = e.target; if (!el || el.tagName !== 'IMG' || !el.dataset.hideOnError) return;
      if (el.dataset.real) {                                          // a news photo that cannot be loaded: leave it out and give the room to the text
        const box = el.closest('.bc-ph') || el.closest('.np-pic'); const c = el.closest('.bc') || el.closest('.np-lead'); if (!box || !c) return;
        const cap = box.classList.contains('bc-ph') ? box.nextElementSibling : null; if (cap && cap.classList.contains('bc-cap')) cap.remove(); box.remove();
        c.classList.add('nophoto'); const sh = c.closest('.sheet'); if (sh && (sh.classList.contains('front'))) fitFixed(sh); else fitCell(c); return;
      }
      const pf = el.closest('.pg-foto'); if (pf) { pf.remove(); return; }
      const pic = el.classList.contains('tp-img') ? el.closest('.tp-pic') : null;
      if (pic) { pic.innerHTML = '<div class="tp-ban"><img src="/img/logo-1024.png" alt=""/><span>' + esc(el.dataset.art || '') + '</span></div>'; fitAll(pic.closest('.slot') || document); } else el.style.display = 'none'; }, true);
    const h = (location.hash || '').slice(1); if (VIEWS.indexOf(h) !== -1) S.view = h;
    $('ep-stage').innerHTML = '<div class="sk" style="width:100%;margin:20px"></div>';
    applyLang(); showView(S.view);
    getJSON('/api/community.php').then((d) => { if (d && Array.isArray(d.opps)) { COMM = d; if (S.ed) renderAll(); if (window.TGN && window.TGN.views && window.TGN.views[S.view]) window.TGN.views[S.view](); } }).catch(() => {});
    getJSON('/api/jobs.php').then((d) => { if (d && Array.isArray(d.jobs)) { JOBS = d.jobs; if (S.ed) renderAll(); if (window.TGN && window.TGN.views && window.TGN.views[S.view]) window.TGN.views[S.view](); } }).catch(() => {});
    getJSON('/api/ads.php').then((d) => { if (d && Array.isArray(d.ads)) { CUSTOM = d; if (S.ed) renderAll(); } }).catch(() => {});
    getJSON('/api/site.php').then(applySite).catch(() => {}).then(() => { applyLang(); loadLatest(); loadWire(); setInterval(loadWire, 30 * 1000); });
  }

  if ('serviceWorker' in navigator && window.isSecureContext) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; try { if (sessionStorage.getItem('tgn-inst')) return; } catch (x) { /* ignore */ } $('install').style.display = 'flex'; });
  document.addEventListener('DOMContentLoaded', () => {
    $('install-go').addEventListener('click', () => { if (deferred) { deferred.prompt(); deferred = null; } $('install').style.display = 'none'; });
    $('install-x').addEventListener('click', () => { $('install').style.display = 'none'; try { sessionStorage.setItem('tgn-inst', '1'); } catch (x) { /* ignore */ } });
    init();
  });
})();
