/* The Tech Guardians Times - front end (no inline scripts, strict CSP). */
(function () {
  'use strict';
  const C = window.TG_NEWS || {};
  const SEC = { crime: 'Cyber Crime & Fraud', security: 'Cyber Security', ai: 'AI & Security', alert: 'Alerts & Vulnerabilities', quantum: 'Quantum Security' };
  const SEC_ORDER = ['crime', 'security', 'ai', 'alert', 'quantum'];
  const $ = (id) => document.getElementById(id);
  let TITLE = 'The Tech Guardians Times';
  const S = { site: null, ed: null, dates: [], today: '', aiReady: false, wire: [], desk: 'all', q: '', src: '', shown: 30, view: 'front', pages: [], p: 0, mode: 'book', polls: 0 };

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^https?:\/\/[^\s"'<>]+$/i.test(u || '') ? u : '');
  const imgOf = (s) => { const u = s.image || s.url; return u ? '/api/news-img.php?u=' + encodeURIComponent(u) : ''; };
  const imgTag = (s, cls) => { const u = imgOf(s); return u ? '<img class="' + cls + '" loading="lazy" alt="" src="' + esc(u) + '" data-hide-on-error="1"/>' : ''; };
  const tsOf = (it) => { const t = Date.parse(it.date || ''); return isNaN(t) ? 0 : t; };
  const ago = (it) => { const t = tsOf(it); if (!t) return 'recent'; const m = Math.floor((Date.now() - t) / 60000); if (m < 60) return Math.max(m, 1) + ' min ago'; const h = Math.floor(m / 60); if (h < 24) return h + ' hr ago'; const d = Math.floor(h / 24); return d < 30 ? d + ' d ago' : new Date(t).toLocaleDateString('en-IN'); };
  const longDate = (d) => { const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  const shortDate = (d) => { const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const paras = (t) => String(t || '').split(/\n{2,}|\n/).map((x) => x.trim()).filter(Boolean);
  const words = (t, n) => { const w = String(t || '').split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : String(t || ''); };
  const getJSON = (url) => fetch(url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  const stories = () => (S.ed ? S.ed.stories : []);
  const byId = (id) => stories().find((s) => String(s.id) === String(id));

  /* ---------- notice ---------- */
  function notice(html) { const n = $('notice'); if (!html) { n.hidden = true; return; } n.hidden = false; n.innerHTML = html; }

  /* ---------- edition loading ---------- */
  function setEdition(ed) {
    ed = Object.assign({}, ed, { stories: (ed.stories || []).filter((s) => !s.hidden) });
    S.ed = ed;
    $('d-date').textContent = longDate(ed.date);
    $('d-vol').textContent = 'Vol. 1 · No. ' + ed.no;
    renderFront(); buildPages(); if (S.view === 'epaper') renderEpaper(); renderAlbum();
    if (!S.wire.length) renderTickerFromEdition();
  }
  function loadLatest() {
    getJSON('/api/edition.php').then((d) => {
      S.dates = d.dates || []; S.today = d.today; S.aiReady = !!d.aiReady;
      if (d.edition) setEdition(d.edition); else $('v-front').innerHTML = '<div class="empty">Preparing the first edition… this takes about a minute. The page will fill itself.</div>';
      renderAlbum();
      if (d.pending) kick(d);
    }).catch(() => { $('v-front').innerHTML = '<div class="empty">The edition could not be loaded. Check your connection and try again. The Live Wire tab still works.</div>'; });
  }
  function kick(d) {
    notice(d.edition ? '📰 Today’s edition is being written by our AI desk. You are reading the edition of <b>' + esc(shortDate(d.edition.date)) + '</b>; the new one appears here automatically in a minute or two.'
      : '📰 Today’s first edition is being written by our AI desk — it appears here automatically in a minute or two.');
    fetch('/api/edition.php?make=1', { cache: 'no-store' }).catch(() => {});
    poll();
  }
  function poll() {
    if (S.polls++ > 16) { notice(''); return; }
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
      showView(view || 'front'); window.scrollTo({ top: 0 });
    }).catch(() => notice('That edition could not be opened.'));
  }

  /* ---------- front page ---------- */
  function tipHtml() {
    const tips = window.TG_TIPS || []; if (!tips.length) return '';
    const d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), t = tips[day % tips.length];
    return '<div class="side-box"><h5>💡 Cyber tip of the day</h5><p>' + esc(t.en) + '</p>' + (t.hi ? '<p class="hi">' + esc(t.hi) + '</p>' : '') + '</div>';
  }
  function storyCard(s, withImg) {
    return '<article class="story">' + (withImg ? imgTag(s, 'th') : '') + '<div class="meta">' + esc(s.source) + (s.ai ? '<span class="ai-badge">AI-WRITTEN</span>' : '') + '</div>' +
      '<h4 data-open="' + s.id + '" tabindex="0" role="link">' + esc(s.headline) + '</h4>' + (s.hindi ? '<p class="hi">' + esc(s.hindi) + '</p>' : '') +
      '<p class="stand">' + esc(s.standfirst || words(paras(s.body)[0] || '', 28)) + '</p><button class="more" type="button" data-open="' + s.id + '">Read full story →</button></article>';
  }
  function renderFront() {
    const st = stories(); const root = $('v-front');
    if (!st.length) { root.innerHTML = '<div class="empty">No stories yet.</div>'; return; }
    const lead = st[0]; const rest = st.slice(1);
    const lp = paras(lead.body);
    let main = '<article class="lead"><span class="tagline">' + esc(SEC[lead.section] || 'Top story') + ' · Top story</span><h2 data-open="' + lead.id + '" tabindex="0" role="link">' + esc(lead.headline) + '</h2>' +
      (lead.hindi ? '<p class="hi">' + esc(lead.hindi) + '</p>' : '') + (lead.standfirst ? '<p class="stand">' + esc(lead.standfirst) + '</p>' : '') +
      (imgOf(lead) ? '<figure>' + imgTag(lead, '') + '<figcaption>Source: ' + esc(lead.source) + '</figcaption></figure>' : '') +
      '<div class="txt">' + lp.map((p, i) => '<p' + (i === 0 ? ' class="dropcap"' : '') + '>' + esc(p) + '</p>').join('') + '</div>' +
      (lead.why ? '<p class="stand"><b>Why it matters:</b> ' + esc(lead.why) + '</p>' : '') + '<button class="more" type="button" data-open="' + lead.id + '">Read the full story and what to do →</button></article>';
    SEC_ORDER.forEach((k) => {
      const rows = rest.filter((s) => s.section === k); if (!rows.length) return;
      main += '<section class="sec-block"><h3>' + esc(SEC[k]) + '</h3><div class="story-grid">' + rows.map((s, i) => storyCard(s, i === 0)).join('') + '</div></section>';
    });
    const wire = S.wire.slice(0, 8).map((w) => '<div class="brief"><a href="' + esc(safeUrl(w.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(w.title) + '</a><small>' + esc(w.source) + ' · ' + esc(ago(w)) + '</small></div>').join('');
    const side = tipHtml() +
      '<div class="side-box dark"><h5>🚨 Citizen’s helpline</h5><p><b style="font-size:30px;font-family:\'Playfair Display\',serif">1930</b></p><p>Lost money to online fraud? Call within the first hour and report at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a>. Keep screenshots and transaction IDs.</p></div>' +
      '<div class="side-box"><h5>⚡ Live wire</h5>' + (wire || '<p class="muted">Loading the latest headlines…</p>') + '<button class="more" type="button" data-view="wire">All live headlines →</button></div>' +
      '<div class="side-box"><h5>📖 Read the full paper</h5><p>All 20 stories as a flip-book, with “Save as PDF”.</p><button class="more" type="button" data-view="epaper">Open the E-Paper →</button></div>';
    root.innerHTML = '<div class="front"><div class="col-main">' + main + '</div><aside class="col-side">' + side + '</aside></div>';
  }
  function renderTickerFromEdition() { $('ticker').innerHTML = stories().slice(0, 10).map((s) => '<a data-open="' + s.id + '" href="#">' + esc(s.headline) + '</a>').join(''); }
  function renderTicker() { if (!S.wire.length) return; $('ticker').innerHTML = S.wire.slice(0, 14).map((w) => '<a href="' + esc(safeUrl(w.url)) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(w.title) + '</a>').join(''); }

  /* ---------- story reader ---------- */
  function openStory(id) {
    const s = byId(id); if (!s) return;
    $('reader-in').innerHTML = '<button class="reader-x" type="button" data-close="1" aria-label="Close">×</button><span class="tagline">' + esc(SEC[s.section] || '') + (s.severity ? ' · ' + esc(s.severity) : '') + '</span><h2>' + esc(s.headline) + '</h2>' +
      (s.hindi ? '<p class="hi">' + esc(s.hindi) + '</p>' : '') + (s.standfirst ? '<p class="stand">' + esc(s.standfirst) + '</p>' : '') + imgTag(s, '') +
      '<div class="body">' + paras(s.body).map((p) => '<p>' + esc(p) + '</p>').join('') + '</div>' +
      (s.why ? '<div class="box"><b>Why it matters</b>' + esc(s.why) + '</div>' : '') + (s.action ? '<div class="box"><b>What you can do</b>' + esc(s.action) + '</div>' : '') +
      '<div class="src"><span>Source: ' + esc(s.source) + (s.date ? ' · ' + esc(new Date(s.date).toString() === 'Invalid Date' ? '' : new Date(s.date).toLocaleDateString('en-IN')) : '') + '</span><a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer nofollow">Read the original report →</a></div>' +
      '<p class="reader-note">' + (s.ai ? 'Written by the Tech Guardians AI desk from the report published by ' + esc(s.source) + '. AI can make mistakes — please check the original report before you act.' : 'Summary of the report published by ' + esc(s.source) + '.') + '</p>';
    $('reader').hidden = false; document.body.style.overflow = 'hidden'; $('reader').scrollTop = 0;
    const x = document.querySelector('.reader-x'); if (x) x.focus();
  }
  function closeReader() { $('reader').hidden = true; document.body.style.overflow = ''; }

  /* ---------- e-paper pages ---------- */
  const run = (n) => '<div class="run"><span>' + esc(TITLE) + '</span><span>' + esc(S.ed ? shortDate(S.ed.date) : '') + ' · Page ' + n + '</span></div>';
  const foot = (t) => '<div class="pg-foot"><span>' + esc(t || 'Cyber Crime · Security · AI · Quantum') + '</span><span>' + esc(TITLE) + '</span></div>';
  const stHtml = (s) => '<div class="st"><div class="src">' + esc(s.source) + '</div><h4 data-open="' + s.id + '">' + esc(s.headline) + '</h4>' + (s.hindi ? '<div class="hi">' + esc(s.hindi) + '</div>' : '') +
    '<p>' + esc(paras(s.body).join(' ')) + '</p>' + (s.why ? '<p class="why"><b>Why it matters:</b> ' + esc(s.why) + '</p>' : '') + (s.action ? '<p class="why"><b>What to do:</b> ' + esc(s.action) + '</p>' : '') + '</div>';
  const GLOSS = [['Phishing', 'A fake message or website that tricks you into giving passwords, OTPs or card details.'], ['Ransomware', 'Malware that locks your files and demands money to unlock them.'], ['Deepfake', 'AI-made fake voice, photo or video of a real person.'],
    ['Prompt injection', 'Hidden instructions that make an AI tool do something its owner did not intend.'], ['Zero-day', 'A security hole that attackers use before a fix exists.'], ['Post-quantum', 'New encryption designed to stay safe even against future quantum computers.'],
    ['SIM swap', 'A criminal moves your number to their SIM to steal OTPs.'], ['Digital arrest', 'A scam where fraudsters pretend to be police on video call. No such thing exists in law.']];
  function buildPages() {
    const st = stories(); const pages = []; const toc = [];
    if (!st.length) { S.pages = []; return; }
    const lead = st[0], two = st.slice(1, 3), rest = st.slice(3);
    const ordered = []; SEC_ORDER.forEach((k) => rest.filter((s) => s.section === k).forEach((s) => ordered.push(s)));
    const inner = []; for (let i = 0; i < ordered.length; i += 4) inner.push(ordered.slice(i, i + 4));
    inner.forEach((g, i) => { const k = g[0].section; if (!toc.some((t) => t.k === k)) toc.push({ k, p: 2 + i }); });
    const front = '<div class="sheet"><div class="p1-title"><h2>' + esc(TITLE) + '</h2><span>' + esc(longDate(S.ed.date)) + ' · Vol. 1 · No. ' + S.ed.no + ' · Free Digital Edition</span></div>' +
      '<div class="p1-lead"><span class="secname" style="border:0;margin:0">' + esc(SEC[lead.section] || '') + ' · Top story</span><h3 data-open="' + lead.id + '">' + esc(lead.headline) + '</h3>' + (lead.hindi ? '<div class="hi" style="font:500 11px \'Noto Sans Devanagari\',sans-serif;color:var(--ink2)">' + esc(lead.hindi) + '</div>' : '') +
      imgTag(lead, '') + (lead.standfirst ? '<div class="stand">' + esc(lead.standfirst) + '</div>' : '') + '<p>' + esc(words(paras(lead.body).join(' '), 75)) + '</p></div>' +
      '<div class="cols" style="flex:none;margin-top:6px">' + two.map((s) => '<div class="st"><div class="src">' + esc(s.source) + '</div><h4 data-open="' + s.id + '">' + esc(s.headline) + '</h4><p>' + esc(words(s.standfirst || paras(s.body)[0], 26)) + '</p></div>').join('') + '</div>' +
      '<div class="inside"><b>Inside this edition</b>' + toc.map((t) => '<div><span>' + esc(SEC[t.k]) + '</span><span>Page ' + t.p + '</span></div>').join('') + '<div><span>Cyber safety desk &amp; helpline</span><span>Page ' + (inner.length + 2) + '</span></div></div>' + foot() + '</div>';
    pages.push({ html: front, label: 'Front page' });
    inner.forEach((g, i) => { const n = i + 2; pages.push({ html: '<div class="sheet">' + run(n) + '<div class="secname">' + esc(SEC[g[0].section]) + '</div><div class="cols">' + g.map(stHtml).join('') + '</div>' + foot(SEC[g[0].section]) + '</div>', label: SEC[g[0].section] }); });
    const t = (window.TG_TIPS || []); const d = new Date(S.ed.date + 'T00:00:00'); const tip = t.length ? t[Math.floor(d.getTime() / 864e5) % t.length] : null; let n = pages.length + 1;
    pages.push({ html: '<div class="sheet">' + run(n) + '<div class="secname">Cyber safety desk</div>' + (tip ? '<div class="tipbox"><h4>Cyber tip of the day</h4><p><b>' + esc(tip.en) + '</b></p><p>' + esc(tip.hi || '') + '</p></div>' : '') +
      '<div class="tipbox"><h4>Citizen’s helpline</h4><div class="big-num">1930</div><p>If you lose money to online fraud, act in the first hour:</p><ol><li>Call <b>1930</b> (National Cyber Crime Helpline).</li><li>Report at <b>cybercrime.gov.in</b>.</li><li>Tell your bank and block the card / UPI.</li><li>Keep screenshots, numbers and transaction IDs. Do not delete chats.</li><li>Never share OTP, PIN or passwords — nobody genuine asks.</li></ol></div>' +
      '<div class="tipbox"><h4>Stay a step ahead</h4><p>Pause before you click. Verify before you pay. Report before it spreads. Share this paper with one family member who is not tech-savvy.</p></div>' + foot('Cyber safety desk') + '</div>', label: 'Cyber safety desk' });
    n++;
    if ((pages.length + 1) % 2 === 1) { pages.push({ html: '<div class="sheet">' + run(n) + '<div class="secname">Glossary — words in the news</div><div class="cols" style="columns:1">' + GLOSS.map((g) => '<div class="st"><h4 style="font-size:14px">' + esc(g[0]) + '</h4><p>' + esc(g[1]) + '</p></div>').join('') + '</div>' + foot('Glossary') + '</div>', label: 'Glossary' }); n++; }
    const srcs = Array.from(new Set(st.map((s) => s.source))).sort();
    pages.push({ html: '<div class="sheet">' + run(n) + '<div class="secname">About this edition</div><div class="cols" style="columns:1"><div class="st"><h4>How this paper is made</h4><p>Every day our system collects cyber crime, fraud, cyber security, AI security and quantum security reports from trusted publishers worldwide and in India. ' +
      (S.ed.ai ? 'The Tech Guardians AI desk rewrites the top 20 stories in simple language, using only the facts in those reports.' : 'This edition shows short summaries of the reports.') + ' Every story links to the original publisher.</p></div>' +
      '<div class="st"><h4>Please note</h4><p>AI can make mistakes. Check the original report before you act, and report errors to us on WhatsApp. This paper is for awareness and is not legal advice.</p></div>' +
      '<div class="st"><h4>Reports in this edition came from</h4><p>' + esc(srcs.join(' · ')) + '</p></div><div class="st"><h4>Tech Guardians</h4><p>Cyber safety education for India. Questions or corrections? Message us on WhatsApp.</p></div></div>' + foot('About') + '</div>', label: 'About this edition' });
    S.pages = pages; if (S.p > pages.length) S.p = 0;
  }

  /* ---------- e-paper viewer ---------- */
  const PW = 560, PH = 780;
  function renderEpaper() {
    const stage = $('ep-stage'); if (!S.pages.length) { stage.innerHTML = '<div class="empty" style="margin:20px">The edition is not ready yet.</div>'; return; }
    const avail = stage.clientWidth - 24; S.mode = avail < 760 ? 'slide' : 'book';
    const pg = S.pages; const N = pg.length;
    $('ep-jump').innerHTML = pg.map((p, i) => '<option value="' + i + '">Page ' + (i + 1) + ' — ' + esc(p.label) + '</option>').join('');
    if (S.mode === 'slide') {
      const s = Math.min(1, avail / PW);
      stage.innerHTML = '<div class="slider" id="slider">' + pg.map((p) => '<div class="sheet-wrap" style="width:' + PW * s + 'px;height:' + PH * s + 'px;overflow:hidden"><div style="transform:scale(' + s + ');transform-origin:top left;width:' + PW + 'px">' + p.html + '</div></div>').join('') + '</div>';
      const sl = $('slider'); sl.addEventListener('scroll', () => { const w = sl.firstChild.offsetWidth + 14; S.p = Math.round(sl.scrollLeft / w); pos(); }, { passive: true });
      pos(); return;
    }
    const s = Math.min(1, avail / (PW * 2)); const L = Math.ceil(N / 2);
    let leaves = '';
    for (let k = 0; k < L; k++) {
      const flipped = k < S.p;
      leaves += '<div class="leaf' + (flipped ? ' flipped' : '') + '" data-k="' + k + '" style="z-index:' + (flipped ? k + 1 : L - k) + '"><div class="face front">' + (pg[2 * k] ? pg[2 * k].html : '') + '</div><div class="face back">' + (pg[2 * k + 1] ? pg[2 * k + 1].html : '') + '</div></div>';
    }
    const blank = '<div class="cover-blank"><div><img src="/favicon.png" alt=""/><b>' + esc(TITLE) + '</b><span>Cyber Crime · Security · AI · Quantum</span></div></div>';
    stage.innerHTML = '<div class="ep-fit" style="width:' + PW * 2 * s + 'px;height:' + PH * s + 'px"><div class="book" id="book" style="width:' + PW * 2 + 'px;height:' + PH + 'px;transform:scale(' + s + ')">' +
      '<div style="position:absolute;left:0;top:0;width:50%;height:100%;overflow:hidden">' + blank + '</div><div style="position:absolute;right:0;top:0;width:50%;height:100%;overflow:hidden">' + blank + '</div>' +
      leaves + '<div class="book-shadow"></div><div class="hot l" data-go="-1" title="Previous page"></div><div class="hot r" data-go="1" title="Next page"></div></div></div>';
    pos();
  }
  function pos() {
    const N = S.pages.length; if (!N) return;
    let t;
    if (S.mode === 'slide') t = 'Page ' + (Math.min(S.p, N - 1) + 1) + ' of ' + N;
    else { const L = Math.ceil(N / 2); t = S.p === 0 ? 'Front page · 1 of ' + N : (S.p >= L && N % 2 === 0 ? 'Page ' + N + ' of ' + N : 'Pages ' + (2 * S.p) + '–' + (2 * S.p + 1) + ' of ' + N); }
    $('ep-pos').textContent = t;
    const idx = S.mode === 'slide' ? S.p : Math.min(2 * S.p, N - 1); $('ep-jump').value = String(Math.max(0, Math.min(idx, N - 1)));
  }
  function turn(dir) {
    const N = S.pages.length; if (!N) return;
    if (S.mode === 'slide') { const sl = $('slider'); if (!sl) return; const w = sl.firstChild.offsetWidth + 14; S.p = Math.max(0, Math.min(N - 1, S.p + dir)); sl.scrollTo({ left: S.p * w, behavior: 'smooth' }); pos(); return; }
    const L = Math.ceil(N / 2); const np = Math.max(0, Math.min(L, S.p + dir)); if (np === S.p) return;
    const k = dir > 0 ? S.p : np; const leaf = document.querySelector('.leaf[data-k="' + k + '"]'); S.p = np;
    if (leaf) { leaf.style.zIndex = L + 5; leaf.classList.toggle('flipped', dir > 0); setTimeout(() => settle(), 900); } else settle();
    pos();
  }
  function settle() { const N = S.pages.length, L = Math.ceil(N / 2); document.querySelectorAll('.leaf').forEach((lf) => { const k = +lf.dataset.k; lf.style.zIndex = k < S.p ? k + 1 : L - k; }); }
  function jump(i) {
    const N = S.pages.length;
    if (S.mode === 'slide') { S.p = i; const sl = $('slider'); sl.scrollTo({ left: i * (sl.firstChild.offsetWidth + 14), behavior: 'smooth' }); pos(); return; }
    const L = Math.ceil(N / 2); S.p = Math.min(L, i % 2 === 0 ? i / 2 : (i + 1) / 2);
    document.querySelectorAll('.leaf').forEach((lf) => { lf.classList.toggle('flipped', +lf.dataset.k < S.p); }); settle(); pos();
  }
  function printAll() {
    if (!S.pages.length) return;
    $('print-area').innerHTML = S.pages.map((p) => p.html).join('');
    const prev = document.title; document.title = 'Tech-Guardians-Times-' + (S.ed ? S.ed.date : '');
    window.print(); setTimeout(() => { document.title = prev; }, 800);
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
      renderTicker(); renderWire(); if (S.ed) renderFront();
    });
  }

  /* ---------- views and wiring ---------- */
  function showView(v) {
    S.view = v;
    document.querySelectorAll('#views [data-view]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    ['front', 'epaper', 'wire', 'archive'].forEach((x) => { $('v-' + x).hidden = x !== v; });
    if (v === 'epaper') renderEpaper();
    try { history.replaceState(null, '', '#' + v); } catch (e) { /* ignore */ }
  }
  function applySite(c) {
    S.site = c; TITLE = c.title || TITLE; C.whatsapp = c.whatsapp || C.whatsapp;
    document.title = TITLE + ' – Cyber Crime, Security, AI & Quantum News Daily';
    $('m-h1').textContent = TITLE; $('m-sub').textContent = c.tagline || ''; $('d-help').textContent = c.helpline || '1930';
    const an = $('announce'); if (c.announcement) { an.textContent = c.announcement; an.hidden = false; } else an.hidden = true;
    $('c-note').textContent = c.creditNote || ''; $('c-name').textContent = c.creditName || ''; $('c-title').textContent = '🛡 ' + (c.creditTitle || '');
    if (!c.creditName) $('credit-wrap').hidden = true;
    ['l-wa', 'f-wa'].forEach((id) => { const a = $(id); if (a && c.whatsapp) a.href = c.whatsapp; });
    if (c.tips && c.tips.length) window.TG_TIPS = c.tips.concat(window.TG_TIPS || []);
    if (c.hindi === false) document.body.classList.add('no-hindi');
  }
  function init() {
    ['l-wa', 'f-wa'].forEach((id) => { const a = $(id); if (a) a.href = C.whatsapp || '#'; });
    $('views').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) showView(b.dataset.view); });
    document.addEventListener('click', (e) => {
      const t = e.target;
      const o = t.closest('[data-open]'); if (o) { e.preventDefault(); openStory(o.dataset.open); return; }
      const v = t.closest('[data-view]'); if (v && !v.closest('#views')) { e.preventDefault(); showView(v.dataset.view); $('main-nav').classList.remove('open'); if (v.dataset.helpline) { const hb = document.querySelector('.side-box.dark'); if (hb) hb.scrollIntoView({ behavior: 'smooth', block: 'center' }); } else window.scrollTo({ top: 0 }); return; }
      const ed = t.closest('[data-edition]'); if (ed) { openEdition(ed.dataset.edition, 'epaper'); return; }
      if (t.closest('[data-latest]')) { e.preventDefault(); notice(''); const l = S.dates[0]; if (l) openEdition(l.date, 'front'); return; }
      const g = t.closest('[data-go]'); if (g) { turn(+g.dataset.go); return; }
      if (t.closest('[data-close]') || t === $('reader')) closeReader();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeReader();
      if (!$('reader').hidden) return;
      if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-open]')) openStory(e.target.dataset.open);
      if (S.view === 'epaper' && !/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); }
    });
    $('ep-prev').addEventListener('click', () => turn(-1)); $('ep-next').addEventListener('click', () => turn(1));
    $('ep-jump').addEventListener('change', (e) => jump(+e.target.value));
    $('ep-print').addEventListener('click', printAll);
    $('ep-full').addEventListener('click', () => { const s = $('ep-stage'); if (document.fullscreenElement) document.exitFullscreen(); else if (s.requestFullscreen) s.requestFullscreen(); });
    let ts0 = 0; $('ep-stage').addEventListener('touchstart', (e) => { ts0 = e.touches[0].clientX; }, { passive: true });
    $('ep-stage').addEventListener('touchend', (e) => { if (S.mode !== 'book') return; const dx = e.changedTouches[0].clientX - ts0; if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1); }, { passive: true });
    let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (S.view === 'epaper') renderEpaper(); }, 200); });
    document.addEventListener('fullscreenchange', () => setTimeout(() => { if (S.view === 'epaper') renderEpaper(); }, 150));
    // wire
    $('wire-tabs').innerHTML = DESKS.map((d) => '<button type="button" role="tab" data-desk="' + d[0] + '" aria-selected="' + (d[0] === S.desk) + '">' + d[1] + '</button>').join('');
    $('wire-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-desk]'); if (!b) return; S.desk = b.dataset.desk; S.shown = 30; Array.from($('wire-tabs').children).forEach((x) => x.setAttribute('aria-selected', String(x === b))); renderWire(); });
    let qt; $('q').addEventListener('input', (e) => { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => { S.q = v; S.shown = 30; renderWire(); }, 200); });
    $('src').addEventListener('change', (e) => { S.src = e.target.value; S.shown = 30; renderWire(); });
    $('wire-more').addEventListener('click', () => { S.shown += 30; renderWire(); });
    // chrome
    $('theme').addEventListener('click', () => { const c = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', c); try { localStorage.setItem('tgn-theme', c); } catch (x) { /* ignore */ } });
    $('menu').addEventListener('click', () => { const n = $('main-nav'); const o = n.classList.toggle('open'); $('menu').setAttribute('aria-expanded', String(o)); });
    document.addEventListener('error', (e) => { const el = e.target; if (el && el.tagName === 'IMG' && el.dataset.hideOnError) el.style.display = 'none'; }, true);
    const h = (location.hash || '').slice(1); if (['front', 'epaper', 'wire', 'archive'].indexOf(h) !== -1) showView(h);
    $('v-front').innerHTML = '<div class="sk"></div><div class="sk"></div>';
    getJSON('/api/site.php').then(applySite).catch(() => {}).then(() => { loadLatest(); loadWire(); setInterval(loadWire, 5 * 60 * 1000); });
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
