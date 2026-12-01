/* The Tech Guardians Times - front end (no inline scripts, strict CSP). */
(function () {
  'use strict';
  const C = window.TG_NEWS || {};
  let TITLE = 'The Tech Guardians Times';
  const SEC_ORDER = ['crime', 'breach', 'security', 'ai', 'alert', 'quantum', 'privacy', 'india'];
  const SEC_COLOR = { crime: '#ff6b6b', breach: '#ff9f43', security: '#00d4ff', ai: '#c084fc', alert: '#fbbf24', quantum: '#34d399', privacy: '#60a5fa', india: '#f472b6' };
  const SECN = {
    en: { crime: 'Cyber Crime & Fraud', breach: 'Ransomware & Data Breaches', security: 'Cyber Security', ai: 'AI & Security', alert: 'Alerts & Vulnerabilities', quantum: 'Quantum Security', privacy: 'Privacy & Policy', india: 'India Cyber Watch' },
    hi: { crime: 'साइबर अपराध और धोखाधड़ी', breach: 'रैनसमवेयर और डेटा लीक', security: 'साइबर सुरक्षा', ai: 'एआई और सुरक्षा', alert: 'अलर्ट और कमज़ोरियां', quantum: 'क्वांटम सुरक्षा', privacy: 'प्राइवेसी और नीति', india: 'भारत साइबर वॉच' },
    hl: { crime: 'Cyber Apradh aur Fraud', breach: 'Ransomware aur Data Leak', security: 'Cyber Security', ai: 'AI aur Security', alert: 'Alerts aur Vulnerabilities', quantum: 'Quantum Security', privacy: 'Privacy aur Niti', india: 'India Cyber Watch' },
  };
  const UI = {
    en: { why: 'Why it matters', act: 'What you can do', read: 'Read full story', orig: 'Read the original report', src: 'Source', top: 'Top story', ai: 'AI-WRITTEN', all: 'All', search: 'Search today’s stories…', inside: 'Inside this edition', page: 'Page', front: 'Front page', tip: 'Cyber tip of the day',
      aiNote: (s) => 'Written by the Tech Guardians AI desk from the report published by ' + s + '. AI can make mistakes — please check the original report before you act.', summ: (s) => 'Summary of the report published by ' + s + '.', none: 'No stories match.',
      dHead: 'Support The Tech Guardians Times', dMsg: 'Your donation helps us improve this website, write better cyber safety news and keep it free for everyone. Scan the QR code with any UPI app.', dScan: 'Scan with Google Pay, PhonePe, Paytm or any UPI app', dCopy: 'Copy', dOpen: 'Pay with a UPI app', dThanks: 'Thank you for supporting cyber safety! 🙏', dAmt: 'Choose an amount',
      desk: 'Cyber safety desk', help: 'Citizen’s helpline', helpIntro: 'If you lose money to online fraud, act in the first hour:', steps: ['Call <b>1930</b> (National Cyber Crime Helpline).', 'Report at <b>cybercrime.gov.in</b>.', 'Tell your bank and block the card / UPI.', 'Keep screenshots, numbers and transaction IDs. Do not delete chats.', 'Never share OTP, PIN or passwords — nobody genuine asks.'],
      ahead: 'Stay a step ahead', aheadTxt: 'Pause before you click. Verify before you pay. Report before it spreads. Share this paper with one family member who is not tech-savvy.', about: 'About this edition', gloss: 'Glossary — words in the news' },
    hi: { why: 'यह क्यों मायने रखता है', act: 'आप क्या करें', read: 'पूरी खबर पढ़ें', orig: 'मूल रिपोर्ट पढ़ें', src: 'स्रोत', top: 'मुख्य खबर', ai: 'एआई-लिखित', all: 'सभी', search: 'आज की खबरें खोजें…', inside: 'इस अंक में', page: 'पृष्ठ', front: 'पहला पन्ना', tip: 'आज की साइबर सलाह',
      aiNote: (s) => s + ' की रिपोर्ट के आधार पर टेक गार्डियन्स एआई डेस्क ने लिखा। एआई से गलती हो सकती है — कोई कदम उठाने से पहले मूल रिपोर्ट ज़रूर देखें।', summ: (s) => s + ' द्वारा प्रकाशित रिपोर्ट का सार।', none: 'कोई खबर नहीं मिली।',
      dHead: 'द टेक गार्डियन्स टाइम्स को सहयोग दें', dMsg: 'आपका दान इस वेबसाइट को बेहतर बनाने, बेहतर साइबर सुरक्षा समाचार लिखने और इसे सबके लिए मुफ़्त रखने में मदद करता है। किसी भी UPI ऐप से QR कोड स्कैन करें।', dScan: 'Google Pay, PhonePe, Paytm या किसी भी UPI ऐप से स्कैन करें', dCopy: 'कॉपी', dOpen: 'UPI ऐप से भुगतान करें', dThanks: 'साइबर सुरक्षा का साथ देने के लिए धन्यवाद! 🙏', dAmt: 'राशि चुनें',
      desk: 'साइबर सुरक्षा डेस्क', help: 'नागरिक हेल्पलाइन', helpIntro: 'ऑनलाइन ठगी में पैसा गया तो पहले घंटे में ये करें:', steps: ['<b>1930</b> (राष्ट्रीय साइबर क्राइम हेल्पलाइन) पर कॉल करें।', '<b>cybercrime.gov.in</b> पर रिपोर्ट करें।', 'बैंक को बताएं और कार्ड / UPI ब्लॉक करवाएं।', 'स्क्रीनशॉट, नंबर और ट्रांज़ैक्शन ID संभालकर रखें। चैट डिलीट न करें।', 'OTP, PIN या पासवर्ड किसी को न बताएं — असली व्यक्ति कभी नहीं मांगता।'],
      ahead: 'एक कदम आगे रहें', aheadTxt: 'क्लिक से पहले रुकें। पैसे देने से पहले जांचें। फैलने से पहले रिपोर्ट करें। इस अखबार को परिवार के किसी एक सदस्य के साथ शेयर करें।', about: 'इस अंक के बारे में', gloss: 'शब्दावली — खबरों के शब्द' },
    hl: { why: 'Yeh kyun zaroori hai', act: 'Aap kya karein', read: 'Poori khabar padhein', orig: 'Original report padhein', src: 'Source', top: 'Mukhya khabar', ai: 'AI-LIKHI', all: 'Sab', search: 'Aaj ki khabrein khojein…', inside: 'Is ank mein', page: 'Page', front: 'Pehla page', tip: 'Aaj ki cyber salah',
      aiNote: (s) => s + ' ki report ke aadhar par Tech Guardians AI desk ne likhi. AI se galti ho sakti hai — koi kadam uthane se pehle original report zaroor dekhein.', summ: (s) => s + ' dwara chhapi report ka saar.', none: 'Koi khabar nahi mili.',
      dHead: 'The Tech Guardians Times ko support karein', dMsg: 'Aapka donation is website ko behtar banane, behtar cyber safety khabrein likhne aur ise sabke liye free rakhne mein madad karta hai. Kisi bhi UPI app se QR code scan karein.', dScan: 'Google Pay, PhonePe, Paytm ya kisi bhi UPI app se scan karein', dCopy: 'Copy', dOpen: 'UPI app se payment karein', dThanks: 'Cyber safety ka saath dene ke liye dhanyavaad! 🙏', dAmt: 'Amount chunein',
      desk: 'Cyber safety desk', help: 'Nagrik helpline', helpIntro: 'Online fraud mein paisa gaya to pehle ghante mein yeh karein:', steps: ['<b>1930</b> (National Cyber Crime Helpline) par call karein.', '<b>cybercrime.gov.in</b> par report karein.', 'Bank ko batayein aur card / UPI block karwayein.', 'Screenshot, number aur transaction ID sambhal kar rakhein. Chat delete na karein.', 'OTP, PIN ya password kisi ko na batayein — asli insaan kabhi nahi maangta.'],
      ahead: 'Ek kadam aage rahein', aheadTxt: 'Click se pehle ruk jayein. Paisa dene se pehle verify karein. Phailne se pehle report karein. Is akhbaar ko apne parivar ke ek sadasya ke saath share karein.', about: 'Is ank ke baare mein', gloss: 'Shabdavali — khabron ke shabd' },
  };
  const GLOSS = {
    en: [['Phishing', 'A fake message or website that tricks you into giving passwords, OTPs or card details.'], ['Ransomware', 'Malware that locks your files and demands money to unlock them.'], ['Deepfake', 'AI-made fake voice, photo or video of a real person.'], ['Prompt injection', 'Hidden instructions that make an AI tool do something its owner did not intend.'], ['Zero-day', 'A security hole that attackers use before a fix exists.'], ['Post-quantum', 'New encryption designed to stay safe even against future quantum computers.'], ['SIM swap', 'A criminal moves your number to their SIM to steal OTPs.'], ['Digital arrest', 'A scam where fraudsters pretend to be police on video call. No such thing exists in law.']],
    hi: [['फ़िशिंग', 'नकली मैसेज या वेबसाइट जो पासवर्ड, OTP या कार्ड की जानकारी निकलवाती है।'], ['रैनसमवेयर', 'ऐसा मैलवेयर जो आपकी फ़ाइलें लॉक कर पैसे मांगता है।'], ['डीपफेक', 'एआई से बनी किसी असली व्यक्ति की नकली आवाज़, फोटो या वीडियो।'], ['प्रॉम्प्ट इंजेक्शन', 'छिपे निर्देश जिनसे एआई टूल मालिक की मर्ज़ी के खिलाफ काम करने लगता है।'], ['ज़ीरो-डे', 'सुरक्षा में ऐसी खामी जिसका हल आने से पहले ही हमलावर फायदा उठा लेते हैं।'], ['पोस्ट-क्वांटम', 'ऐसी नई एन्क्रिप्शन जो भविष्य के क्वांटम कंप्यूटर से भी सुरक्षित रहे।'], ['सिम स्वैप', 'अपराधी आपका नंबर अपने सिम पर ले जाकर OTP चुराता है।'], ['डिजिटल अरेस्ट', 'वीडियो कॉल पर पुलिस बनकर ठगी। कानून में ऐसा कुछ नहीं होता।']],
    hl: [['Phishing', 'Nakli message ya website jo password, OTP ya card details nikalwati hai.'], ['Ransomware', 'Aisa malware jo aapki files lock karke paise maangta hai.'], ['Deepfake', 'AI se bani kisi asli insaan ki nakli awaaz, photo ya video.'], ['Prompt injection', 'Chhupe instructions jinse AI tool malik ki marzi ke khilaf kaam karne lagta hai.'], ['Zero-day', 'Security ki aisi khami jiska fix aane se pehle hi hacker faayda uthate hain.'], ['Post-quantum', 'Nayi encryption jo future ke quantum computer se bhi safe rahe.'], ['SIM swap', 'Criminal aapka number apni SIM par le jaakar OTP churata hai.'], ['Digital arrest', 'Video call par police ban kar thagi. Kanoon mein aisa kuch nahi hota.']],
  };
  const $ = (id) => document.getElementById(id);
  const S = { site: null, ed: null, dates: [], today: '', aiReady: false, wire: [], desk: 'all', q: '', src: '', shown: 30, view: 'paper', lang: 'en', sec: 'all', sq: '',
    pages: [], p: 0, cur: 0, mode: 'flip', eff: 'flip', zoom: 1, polls: 0, wheelT: 0, openId: null };
  try { const l = localStorage.getItem('tgn-lang'); if (l === 'en' || l === 'hi' || l === 'hl') S.lang = l; } catch (e) { /* ignore */ }

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^https?:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '');
  const imgOf = (s) => { const u = s.image || s.url; return u ? '/api/news-img.php?u=' + encodeURIComponent(u) : ''; };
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
  const secName = (k) => SECN[S.lang][k] || SECN.en[k] || k;
  const stories = () => (S.ed ? S.ed.stories : []);
  const byId = (id) => stories().find((s) => String(s.id) === String(id));
  /** The story text in the chosen language; missing parts fall back to English. */
  function T(s) {
    const o = (s.tr && s.tr[S.lang]) || {};
    return { headline: o.headline || s.headline, standfirst: o.standfirst || s.standfirst || '', body: o.body || s.body || '', why: o.why || s.why || '', action: o.action || s.action || '' };
  }
  const col = (s) => SEC_COLOR[s.section] || '#00d4ff';
  function notice(html) { const n = $('notice'); if (!html) { n.hidden = true; return; } n.hidden = false; n.innerHTML = html; }

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = S.lang === 'hi' ? 'hi' : 'en';
    document.body.classList.toggle('lang-hi', S.lang === 'hi');
    document.querySelectorAll('#lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    $('sq').placeholder = L().search;
    if (S.ed) { $('d-date').textContent = longDate(S.ed.date); renderAll(); }
    renderFootSecs();
    if (!$('reader').hidden && S.openId) openStory(S.openId);
    if (!$('donate').hidden) drawDonate(0);
  }
  function setLang(l) { S.lang = l; try { localStorage.setItem('tgn-lang', l); } catch (e) { /* ignore */ } applyLang(); }

  /* ---------- edition loading ---------- */
  function setEdition(ed) {
    ed = Object.assign({}, ed, { stories: (ed.stories || []).filter((s) => !s.hidden) });
    S.ed = ed; $('d-date').textContent = longDate(ed.date); $('d-vol').textContent = 'Vol. 1 · No. ' + ed.no;
    S.p = 0; S.cur = 0; renderAll(); renderAlbum();
  }
  function renderAll() { renderPortal(); buildPages(); if (S.view === 'paper') renderViewer(); renderTicker(); }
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
  const tagHtml = (s, extra) => '<div class="tags"><span class="tag">' + esc(secName(s.section)) + '</span>' + (s.severity ? '<span class="sev">' + esc(s.severity) + '</span>' : '') + (extra || '') + '</div>';
  const metaHtml = (s) => '<div class="meta"><span>' + esc(s.source) + '</span><span>·</span><span>' + esc(ago(s)) + '</span>' + (s.ai ? '<span class="badge">' + esc(L().ai) + '</span>' : '') + '</div>';
  function cardHtml(s) {
    const t = T(s);
    return '<article class="pc" style="--cc:' + col(s) + '" data-open="' + s.id + '" tabindex="0" role="link">' + tagHtml(s) + '<h3>' + esc(t.headline) + '</h3><p>' + esc(t.standfirst || words(paras(t.body)[0], 30)) + '</p>' + metaHtml(s) + '<button type="button" class="btn-read" data-open="' + s.id + '">' + esc(L().read) + ' →</button></article>';
  }
  function filtered() {
    const w = S.sq.toLowerCase().split(/\s+/).filter(Boolean);
    return stories().filter((s) => (S.sec === 'all' || s.section === S.sec) && w.every((x) => { const t = T(s); return (t.headline + ' ' + t.standfirst + ' ' + t.body + ' ' + s.source + ' ' + s.headline).toLowerCase().indexOf(x) !== -1; }));
  }
  function renderPortal() {
    const all = stories(); const root = $('portal');
    if (!all.length) { root.innerHTML = '<div class="empty">' + esc(L().none) + '</div>'; $('chips').innerHTML = ''; return; }
    const counts = {}; all.forEach((s) => { counts[s.section] = (counts[s.section] || 0) + 1; });
    $('chips').innerHTML = '<button type="button" class="chip" role="tab" data-sec="all" aria-selected="' + (S.sec === 'all') + '">' + esc(L().all) + ' (' + all.length + ')</button>' +
      SEC_ORDER.filter((k) => counts[k]).map((k) => '<button type="button" class="chip" role="tab" style="--cc:' + SEC_COLOR[k] + '" data-sec="' + k + '" aria-selected="' + (S.sec === k) + '"><i></i>' + esc(secName(k)) + ' (' + counts[k] + ')</button>').join('');
    const rows = filtered();
    if (!rows.length) { root.innerHTML = '<div class="empty">' + esc(L().none) + '</div>'; return; }
    let html = ''; let rest = rows;
    if (S.sec === 'all' && !S.sq) {
      const lead = rows[0]; const lt = T(lead); const side = rows.slice(1, 4); rest = rows.slice(4);
      const tip = tipOf();
      html += '<div class="p-hero"><article class="lead-card" style="--cc:' + col(lead) + '" data-open="' + lead.id + '" tabindex="0" role="link">' + imgTag(lead, '') + '<div class="lc">' + tagHtml(lead, '<span class="tag" style="color:#fff">· ' + esc(L().top) + '</span>') + '<h2>' + esc(lt.headline) + '</h2><p>' + esc(lt.standfirst || words(paras(lt.body)[0], 34)) + '</p>' + metaHtml(lead) + '</div></article>' +
        '<div class="side-list">' + side.map((s) => '<article class="mini" style="--cc:' + col(s) + '" data-open="' + s.id + '" tabindex="0" role="link">' + tagHtml(s) + '<h3>' + esc(T(s).headline) + '</h3>' + metaHtml(s) + '</article>').join('') +
        (tip ? '<div class="mini" style="--cc:#f59e0b;cursor:default"><span class="tag">💡 ' + esc(L().tip) + '</span><h3 style="font-size:15.5px">' + esc(S.lang === 'en' ? tip.en : (tip.hi || tip.en)) + '</h3></div>' : '') + '</div></div>';
    }
    html += '<div class="cards">' + rest.map(cardHtml).join('') + '</div>';
    root.innerHTML = html;
  }
  function renderFootSecs() {
    $('foot-secs').innerHTML = SEC_ORDER.map((k) => '<a href="#stories" data-sec="' + k + '" data-gostories="1">' + esc(secName(k)) + '</a>').join('') + '<a href="#wire" data-view="wire">Live Wire</a><a href="#archive" data-view="archive">Archive</a>';
  }
  function renderTicker() {
    const items = S.wire.length ? S.wire.slice(0, 14).map((w) => '<a href="' + esc(safeUrl(w.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(w.title) + '</a>').join('')
      : stories().slice(0, 10).map((s) => '<a data-open="' + s.id + '" href="#">' + esc(T(s).headline) + '</a>').join('');
    $('ticker').innerHTML = items;
  }

  /* ---------- story reader ---------- */
  function openStory(id) {
    const s = byId(id); if (!s) return; S.openId = id; const t = T(s);
    $('reader-in').style.setProperty('--cc', col(s));
    $('reader-in').innerHTML = '<button class="reader-x" type="button" data-close="1" aria-label="Close">×</button><div class="lang rl" role="group" aria-label="Language">' + [['en', 'English'], ['hi', 'हिन्दी'], ['hl', 'Hinglish']].map((l) => '<button type="button" data-lang="' + l[0] + '" aria-pressed="' + (S.lang === l[0]) + '">' + l[1] + '</button>').join('') + '</div><span class="tag" style="--cc:' + col(s) + '">' + esc(secName(s.section)) + '</span>' + (s.severity ? '<span class="sev">' + esc(s.severity) + '</span>' : '') + '<h2>' + esc(t.headline) + '</h2>' +
      (t.standfirst ? '<p class="stand">' + esc(t.standfirst) + '</p>' : '') + imgTag(s, '') + '<div class="body">' + paras(t.body).map((p) => '<p>' + esc(p) + '</p>').join('') + '</div>' +
      (t.why ? '<div class="box"><b>' + esc(L().why) + '</b>' + esc(t.why) + '</div>' : '') + (t.action ? '<div class="box"><b>' + esc(L().act) + '</b>' + esc(t.action) + '</div>' : '') +
      '<div class="src"><span>' + esc(L().src) + ': ' + esc(s.source) + '</span><a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(L().orig) + ' →</a></div>' +
      '<p class="reader-note">' + esc(s.ai ? L().aiNote(s.source) : L().summ(s.source)) + '</p>';
    $('reader').hidden = false; document.body.style.overflow = 'hidden'; $('reader').scrollTop = 0;
    const x = document.querySelector('.reader-x'); if (x) x.focus();
  }
  function closeReader() { $('reader').hidden = true; S.openId = null; document.body.style.overflow = ''; }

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
      (upi ? '<div class="upi"><span>UPI ID</span><code>' + esc(c.donateUpi) + '</code><button type="button" data-copy="' + esc(c.donateUpi) + '">' + esc(L().dCopy) + '</button></div><a class="go" href="' + esc(upiUri(c, amt)) + '">' + esc(L().dOpen) + '</a>' : '') +
      '<p class="thanks">' + esc(L().dThanks) + '</p>';
  }
  function openDonate() { drawDonate(0); $('donate').hidden = false; document.body.style.overflow = 'hidden'; $('donate').scrollTop = 0; const x = document.querySelector('#donate .reader-x'); if (x) x.focus(); }
  function closeDonate() { $('donate').hidden = true; document.body.style.overflow = ''; }

  /* ---------- e-paper pages ---------- */
  const PW = 560, PH = 780;
  const run = (n) => '<div class="run"><span>' + esc(TITLE) + '</span><span>' + esc(S.ed ? shortDate(S.ed.date) : '') + ' · ' + esc(L().page) + ' ' + n + '</span></div>';
  const foot = (t) => '<div class="pg-foot"><span>' + esc(t || '') + '</span><span>' + esc(TITLE) + '</span></div>';
  function stHtml(s) {
    const t = T(s);
    return '<div class="st"><div class="src">' + esc(s.source) + ' · ' + esc(secName(s.section)) + '</div><h4 data-open="' + s.id + '">' + esc(t.headline) + '</h4><p>' + esc(paras(t.body).join(' ')) + '</p>' +
      (t.why ? '<p class="why"><b>' + esc(L().why) + ':</b> ' + esc(t.why) + '</p>' : '') + (t.action ? '<p class="why"><b>' + esc(L().act) + ':</b> ' + esc(t.action) + '</p>' : '') + '</div>';
  }
  function buildPages() {
    const st = stories(); const pages = []; const toc = [];
    if (!st.length) { S.pages = []; return; }
    const lead = st[0]; const lt = T(lead); const two = st.slice(1, 3); const rest = st.slice(3);
    const ordered = []; SEC_ORDER.forEach((k) => rest.filter((s) => s.section === k).forEach((s) => ordered.push(s)));
    const inner = []; for (let i = 0; i < ordered.length; i += 3) inner.push(ordered.slice(i, i + 3));
    inner.forEach((g, i) => { const k = g[0].section; if (!toc.some((t) => t.k === k)) toc.push({ k, p: 2 + i }); });
    const front = '<div class="sheet"><div class="p1-title"><h2>' + esc(TITLE) + '</h2><span>' + esc(longDate(S.ed.date)) + ' · Vol. 1 · No. ' + S.ed.no + '</span></div>' +
      '<div class="p1-lead"><span class="secname" style="border:0;margin:0">' + esc(secName(lead.section)) + ' · ' + esc(L().top) + '</span><h3 data-open="' + lead.id + '">' + esc(lt.headline) + '</h3>' + imgTag(lead, '') +
      (lt.standfirst ? '<div class="stand">' + esc(lt.standfirst) + '</div>' : '') + '<p>' + esc(words(paras(lt.body).join(' '), 80)) + '</p></div>' +
      '<div class="cols" style="flex:none;margin-top:6px">' + two.map((s) => { const t = T(s); return '<div class="st"><div class="src">' + esc(s.source) + '</div><h4 data-open="' + s.id + '">' + esc(t.headline) + '</h4><p>' + esc(words(t.standfirst || paras(t.body)[0], 28)) + '</p></div>'; }).join('') + '</div>' +
      '<div class="inside"><b>' + esc(L().inside) + '</b>' + toc.map((t) => '<div><span>' + esc(secName(t.k)) + '</span><span>' + esc(L().page) + ' ' + t.p + '</span></div>').join('') + '<div><span>' + esc(L().desk) + '</span><span>' + esc(L().page) + ' ' + (inner.length + 2) + '</span></div></div>' + foot(L().front) + '</div>';
    pages.push({ html: front, label: L().front });
    inner.forEach((g, i) => {
      const names = Array.from(new Set(g.map((s) => secName(s.section)))); const lab = names.slice(0, 2).join(' / ');
      pages.push({ html: '<div class="sheet">' + run(i + 2) + '<div class="secname">' + esc(lab) + '</div><div class="cols">' + g.map(stHtml).join('') + '</div>' + foot(lab) + '</div>', label: lab });
    });
    const tips = window.TG_TIPS || []; const d = new Date(S.ed.date + 'T00:00:00'); const tip = tips.length ? tips[Math.floor(d.getTime() / 864e5) % tips.length] : null; let n = pages.length + 1;
    pages.push({ html: '<div class="sheet">' + run(n) + '<div class="secname">' + esc(L().desk) + '</div>' + (tip ? '<div class="tipbox"><h4>' + esc(L().tip) + '</h4><p><b>' + esc(S.lang === 'en' ? tip.en : (tip.hi || tip.en)) + '</b></p></div>' : '') +
      '<div class="tipbox"><h4>' + esc(L().help) + '</h4><div class="big-num">1930</div><p>' + esc(L().helpIntro) + '</p><ol>' + L().steps.map((x) => '<li>' + x + '</li>').join('') + '</ol></div>' +
      '<div class="tipbox"><h4>' + esc(L().ahead) + '</h4><p>' + esc(L().aheadTxt) + '</p></div>' + foot(L().desk) + '</div>', label: L().desk });
    n++;
    if ((pages.length + 1) % 2 === 1) { pages.push({ html: '<div class="sheet">' + run(n) + '<div class="secname">' + esc(L().gloss) + '</div><div class="cols" style="columns:1">' + GLOSS[S.lang].map((g) => '<div class="st"><h4 style="font-size:15px;cursor:default">' + esc(g[0]) + '</h4><p>' + esc(g[1]) + '</p></div>').join('') + '</div>' + foot(L().gloss) + '</div>', label: L().gloss }); n++; }
    const srcs = Array.from(new Set(st.map((s) => s.source))).sort();
    pages.push({ html: '<div class="sheet">' + run(n) + '<div class="secname">' + esc(L().about) + '</div><div class="cols" style="columns:1"><div class="st"><h4 style="cursor:default">' + esc(TITLE) + '</h4><p>' + esc(S.site && S.site.tagline ? S.site.tagline : '') + '</p></div>' +
      '<div class="st"><h4 style="cursor:default">AI</h4><p>' + esc(S.ed.ai ? L().aiNote('the original publishers') : L().summ('the original publishers')) + '</p></div>' +
      '<div class="st"><h4 style="cursor:default">' + esc(L().src) + '</h4><p>' + esc(srcs.join(' · ')) + '</p></div></div>' + foot(L().about) + '</div>', label: L().about });
    S.pages = pages; if (S.p > Math.ceil(pages.length / 2)) S.p = 0; if (S.cur >= pages.length) S.cur = 0;
  }

  /* ---------- e-paper viewer (flip book or scroll) ---------- */
  const pageAreaH = () => (document.fullscreenElement ? window.innerHeight - 28 : Math.max(460, window.innerHeight - 64 - 64 - 28));
  function renderViewer() {
    const stage = $('ep-stage'); const pg = S.pages; if (!pg.length) return;
    const N = pg.length; const w = stage.clientWidth - 20;
    S.eff = w < 800 ? 'scroll' : S.mode;
    $('ep-mode').textContent = 'Mode: ' + (S.eff === 'flip' ? 'Flip' : 'Scroll'); $('ep-mode').disabled = w < 800;
    $('ep-jump').innerHTML = pg.map((p, i) => '<option value="' + i + '">' + esc(L().page) + ' ' + (i + 1) + ' — ' + esc(p.label) + '</option>').join('');
    if (S.eff === 'scroll') {
      const s = Math.min(1.5, w / PW) * S.zoom;
      stage.style.display = 'block';
      stage.innerHTML = '<div class="scrollpages">' + pg.map((p, i) => '<div class="sheet-wrap" data-pg="' + i + '" style="width:' + PW * s + 'px;height:' + PH * s + 'px;scroll-margin-top:140px"><div style="transform:scale(' + s + ');transform-origin:top left;width:' + PW + 'px;height:' + PH + 'px">' + p.html + '</div></div>').join('') + '</div>';
      pos(); return;
    }
    const fit = Math.min(w / (PW * 2), pageAreaH() / PH, 1.6); const s = fit * S.zoom; const L2 = Math.ceil(N / 2);
    let leaves = '';
    for (let k = 0; k < L2; k++) { const f = k < S.p; leaves += '<div class="leaf' + (f ? ' flipped' : '') + '" data-k="' + k + '" style="z-index:' + (f ? k + 1 : L2 - k) + '"><div class="face front">' + (pg[2 * k] ? pg[2 * k].html : '') + '</div><div class="face back">' + (pg[2 * k + 1] ? pg[2 * k + 1].html : '') + '</div></div>'; }
    const blank = '<div class="cover-blank"><div><img src="/favicon.png" alt=""/><b>' + esc(TITLE) + '</b><span>Cyber Crime · Security · AI · Quantum</span></div></div>';
    stage.style.display = 'flex';
    stage.innerHTML = '<div class="ep-fit" style="width:' + PW * 2 * s + 'px;height:' + PH * s + 'px"><div class="book" id="book" style="width:' + PW * 2 + 'px;height:' + PH + 'px;transform:scale(' + s + ')">' +
      '<div style="position:absolute;left:0;top:0;width:50%;height:100%;overflow:hidden">' + blank + '</div><div style="position:absolute;right:0;top:0;width:50%;height:100%;overflow:hidden">' + blank + '</div>' +
      leaves + '<div class="book-shadow"></div><div class="hot l" data-go="-1" title="Previous page"></div><div class="hot r" data-go="1" title="Next page"></div></div></div>';
    pos();
  }
  function pos() {
    const N = S.pages.length; if (!N) return; let t; let idx;
    if (S.eff === 'scroll') { idx = Math.min(S.cur, N - 1); t = L().page + ' ' + (idx + 1) + ' / ' + N; }
    else { const Lc = Math.ceil(N / 2); t = S.p === 0 ? L().front + ' · 1 / ' + N : (S.p >= Lc && N % 2 === 0 ? L().page + ' ' + N + ' / ' + N : L().page + ' ' + (2 * S.p) + '–' + (2 * S.p + 1) + ' / ' + N); idx = Math.min(2 * S.p, N - 1); }
    $('ep-pos').textContent = t; $('ep-jump').value = String(Math.max(0, Math.min(idx, N - 1)));
  }
  function turn(dir) {
    const N = S.pages.length; if (!N) return;
    if (S.eff === 'scroll') { S.cur = Math.max(0, Math.min(N - 1, S.cur + dir)); const el = document.querySelector('.sheet-wrap[data-pg="' + S.cur + '"]'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); pos(); return; }
    const Lc = Math.ceil(N / 2); const np = Math.max(0, Math.min(Lc, S.p + dir)); if (np === S.p) return;
    const k = dir > 0 ? S.p : np; const leaf = document.querySelector('.leaf[data-k="' + k + '"]'); S.p = np;
    if (leaf) { leaf.style.zIndex = Lc + 5; leaf.classList.toggle('flipped', dir > 0); setTimeout(settle, 950); } else settle();
    pos();
  }
  function settle() { const Lc = Math.ceil(S.pages.length / 2); document.querySelectorAll('.leaf').forEach((lf) => { const k = +lf.dataset.k; lf.style.zIndex = k < S.p ? k + 1 : Lc - k; }); }
  function jump(i) {
    const N = S.pages.length;
    if (S.eff === 'scroll') { S.cur = i; const el = document.querySelector('.sheet-wrap[data-pg="' + i + '"]'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); pos(); return; }
    S.p = Math.min(Math.ceil(N / 2), Math.ceil(i / 2));
    document.querySelectorAll('.leaf').forEach((lf) => { lf.classList.toggle('flipped', +lf.dataset.k < S.p); }); settle(); pos();
  }
  function toggleMode() {
    const N = S.pages.length; if (!N) return;
    if (S.eff === 'flip') { S.cur = Math.min(2 * S.p, N - 1); S.mode = 'scroll'; } else { S.p = Math.min(Math.ceil(N / 2), Math.ceil(S.cur / 2)); S.mode = 'flip'; }
    S.zoom = 1; renderViewer();
    if (S.eff === 'scroll') setTimeout(() => { const el = document.querySelector('.sheet-wrap[data-pg="' + S.cur + '"]'); if (el) el.scrollIntoView({ block: 'start' }); }, 50);
  }
  function setZoom(z) { S.zoom = Math.max(0.6, Math.min(2.2, z)); renderViewer(); }
  function printAll() {
    if (!S.pages.length) return;
    $('print-area').innerHTML = S.pages.map((p) => p.html).join('');
    const prev = document.title; document.title = 'Tech-Guardians-Times-' + (S.ed ? S.ed.date : ''); window.print(); setTimeout(() => { document.title = prev; }, 800);
  }
  function onWheel(e) {
    if (S.view !== 'paper' || S.eff !== 'flip' || S.zoom > 1.001 || !S.pages.length) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) < 6) return;
    const dir = d > 0 ? 1 : -1; const Lc = Math.ceil(S.pages.length / 2);
    if ((dir > 0 && S.p >= Lc) || (dir < 0 && S.p <= 0)) return;      // at the ends the page scrolls normally
    e.preventDefault(); const now = Date.now(); if (now - S.wheelT < 800) return; S.wheelT = now; turn(dir);
  }
  function trackScroll() {
    if (S.view !== 'paper' || S.eff !== 'scroll') return;
    const mid = window.innerHeight * 0.45; let best = 0, bd = 1e9;
    document.querySelectorAll('.sheet-wrap').forEach((el, i) => { const r = el.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
    if (best !== S.cur) { S.cur = best; pos(); }
  }

  /* ---------- album ---------- */
  function renderAlbum() {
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
  function showView(v) {
    S.view = v;
    document.querySelectorAll('#main-nav [data-view]').forEach((a) => { if (!a.dataset.helpline) { if (a.dataset.view === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    ['paper', 'stories', 'wire', 'archive'].forEach((x) => { $('v-' + x).hidden = x !== v; });
    if (v === 'paper') renderViewer();
    try { history.replaceState(null, '', '#' + v); } catch (e) { /* ignore */ }
  }
  function applySite(c) {
    S.site = c; TITLE = c.title || TITLE; C.whatsapp = c.whatsapp || C.whatsapp;
    document.title = TITLE + ' – Cyber Security News, Crime, Fraud, AI & Quantum | Daily E-Paper';
    $('m-h1').textContent = TITLE; $('m-sub').textContent = c.tagline || ''; $('d-help').textContent = c.helpline || '1930'; $('f-title').textContent = TITLE;
    const an = $('announce'); if (c.announcement) { an.textContent = c.announcement; an.hidden = false; } else an.hidden = true;
    $('c-note').textContent = c.creditNote || ''; $('c-name').textContent = c.creditName || ''; $('c-title').textContent = c.creditTitle || ''; if (!c.creditName) $('credit').hidden = true;
    ['l-wa', 'f-wa'].forEach((id) => { const a = $(id); if (a && c.whatsapp) a.href = c.whatsapp; });
    const dOn = c.donateOn !== false; $('donate-btn').hidden = !dOn; $('f-donate').hidden = !dOn; $('donate-lbl').textContent = c.donateLabel || 'Donate'; $('f-donate-lbl').textContent = c.donateLabel || 'Donate';
    if (c.tips && c.tips.length) window.TG_TIPS = c.tips.concat(window.TG_TIPS || []);
    if (c.hindi === false) { S.lang = 'en'; document.getElementById('lang').hidden = true; }
  }
  function init() {
    $('yr').textContent = new Date().getFullYear();
    ['l-wa', 'f-wa'].forEach((id) => { const a = $(id); if (a) a.href = C.whatsapp || '#'; });
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-donate]')) { e.preventDefault(); openDonate(); return; }
      const am = t.closest('[data-amt]'); if (am) { drawDonate(+am.dataset.amt); return; }
      const cp = t.closest('[data-copy]'); if (cp) { const v = cp.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => { cp.textContent = '✔'; }, () => { cp.textContent = v; }); return; }
      const o = t.closest('[data-open]'); if (o) { e.preventDefault(); openStory(o.dataset.open); return; }
      const lg = t.closest('[data-lang]'); if (lg) { setLang(lg.dataset.lang); return; }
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
      if (S.view === 'paper' && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName || '')) { if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (S.eff === 'flip') { e.preventDefault(); turn(1); } } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { if (S.eff === 'flip') { e.preventDefault(); turn(-1); } } }
    });
    $('ep-prev').addEventListener('click', () => turn(-1)); $('ep-next').addEventListener('click', () => turn(1));
    $('ep-jump').addEventListener('change', (e) => jump(+e.target.value)); $('ep-mode').addEventListener('click', toggleMode);
    $('ep-zi').addEventListener('click', () => setZoom(S.zoom + 0.2)); $('ep-zo').addEventListener('click', () => setZoom(S.zoom - 0.2)); $('ep-zf').addEventListener('click', () => setZoom(1));
    $('ep-print').addEventListener('click', printAll);
    $('ep-full').addEventListener('click', () => { const s = $('ep-stage'); if (document.fullscreenElement) document.exitFullscreen(); else if (s.requestFullscreen) s.requestFullscreen(); });
    const stage = $('ep-stage'); stage.addEventListener('wheel', onWheel, { passive: false });
    let x0 = 0; stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => { if (S.eff !== 'flip') return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1); }, { passive: true });
    let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (S.view === 'paper') renderViewer(); }, 200); });
    let st; window.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(trackScroll, 80); }, { passive: true });
    document.addEventListener('fullscreenchange', () => setTimeout(() => { if (S.view === 'paper') renderViewer(); }, 150));
    $('sq').addEventListener('input', (e) => { S.sq = e.target.value; renderPortal(); });
    $('wire-tabs').innerHTML = DESKS.map((d) => '<button type="button" role="tab" data-desk="' + d[0] + '" aria-selected="' + (d[0] === S.desk) + '">' + d[1] + '</button>').join('');
    $('wire-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-desk]'); if (!b) return; S.desk = b.dataset.desk; S.shown = 30; Array.from($('wire-tabs').children).forEach((x) => x.setAttribute('aria-selected', String(x === b))); renderWire(); });
    let qt; $('q').addEventListener('input', (e) => { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => { S.q = v; S.shown = 30; renderWire(); }, 200); });
    $('src').addEventListener('change', (e) => { S.src = e.target.value; S.shown = 30; renderWire(); });
    $('wire-more').addEventListener('click', () => { S.shown += 30; renderWire(); });
    $('theme').addEventListener('click', () => { const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', c); try { localStorage.setItem('tgn-theme', c); } catch (x) { /* ignore */ } });
    $('menu').addEventListener('click', () => { const n = $('main-nav'); const o = n.classList.toggle('open'); $('menu').setAttribute('aria-expanded', String(o)); });
    document.addEventListener('error', (e) => { const el = e.target; if (el && el.tagName === 'IMG' && el.dataset.hideOnError) el.style.display = 'none'; }, true);
    const h = (location.hash || '').slice(1); if (['paper', 'stories', 'wire', 'archive'].indexOf(h) !== -1) S.view = h;
    $('ep-stage').innerHTML = '<div class="sk" style="width:100%;margin:20px"></div>';
    applyLang(); showView(S.view);
    getJSON('/api/site.php').then(applySite).catch(() => {}).then(() => { applyLang(); loadLatest(); loadWire(); setInterval(loadWire, 5 * 60 * 1000); });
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
