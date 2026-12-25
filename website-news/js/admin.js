/* Times Admin - manage the whole newspaper. No inline scripts (strict CSP). */
(function () {
  'use strict';
  const app = document.getElementById('app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let SEC = { crime: 'Cyber Crime & Fraud', breach: 'Ransomware & Data Breaches', security: 'Cyber Security', ai: 'AI & Security', alert: 'Alerts & Vulnerabilities', quantum: 'Quantum Security', privacy: 'Privacy & Policy', india: 'India Cyber Watch' };
  const S = { tab: 'dash', mustChange: false, ed: null, dates: [], today: '', site: null, ai: null, src: null, toastT: 0 };

  /* ---------- api ---------- */
  async function api(action, body) {
    const opt = { credentials: 'same-origin', cache: 'no-store' };
    if (body !== undefined) { opt.method = 'POST'; opt.headers = { 'Content-Type': 'application/json', 'X-Requested-With': 'tgn-admin' }; opt.body = JSON.stringify(body); }
    const r = await fetch('/api/admin.php?action=' + action, opt);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'Request failed (' + r.status + ')'); e.status = r.status; throw e; }
    return d;
  }
  function toast(msg, bad) {
    let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.className = 'toast' + (bad ? ' err' : ''); t.textContent = msg; t.hidden = false; clearTimeout(S.toastT); S.toastT = setTimeout(() => { t.hidden = true; }, 3200);
  }
  const run = async (fn, okMsg) => { try { const r = await fn(); if (okMsg) toast(okMsg); return r; } catch (e) { if (e.status === 401) { start(); return; } toast(e.message, true); } };
  const val = (id) => { const e = document.getElementById(id); return e ? e.value : ''; };
  const chk = (id) => { const e = document.getElementById(id); return !!(e && e.checked); };
  const fmt = (iso) => { if (!iso) return '—'; const d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); };

  /* ---------- entry ---------- */
  async function start() {
    try { const me = await api('me'); if (!me.admin) return loginView(); S.mustChange = me.mustChange; if (me.mustChange) return changePwView(true); shell(); } catch (e) { app.innerHTML = '<p class="boot">The admin API could not be reached.</p>'; }
  }
  function loginView(msg) {
    app.innerHTML = '<div class="login"><div class="brand" style="margin-bottom:16px"><img src="/favicon.png" alt=""/><span>Times Admin<small>Cyber Fouji Samachar</small></span></div><form class="card" id="f-login" autocomplete="on"><h2>Sign in</h2>' +
      '<label for="u">User name</label><input id="u" type="text" autocomplete="username" value="admin" required/><label for="p">Password</label><input id="p" type="password" autocomplete="current-password" required/>' +
      '<p class="bad" id="le">' + esc(msg || '') + '</p><button class="btn" type="submit">Sign in</button></form><p class="mut">Too many wrong tries block this address for 15 minutes.</p></div>';
    document.getElementById('f-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      try { const d = await api('login', { username: val('u'), password: val('p') }); S.mustChange = d.mustChange; if (d.mustChange) changePwView(true); else shell(); } catch (er) { document.getElementById('le').textContent = er.message; }
    });
  }
  function changePwView(forced, target) {
    const form = '<form class="card" id="f-pw"><h2>' + (forced ? 'Choose your own password' : 'Change password') + '</h2>' + (forced ? '<p class="warn">You signed in with the temporary password. Set a new one now.</p>' : '') +
      '<label for="c">Current password</label><input id="c" type="password" autocomplete="current-password" required/><label for="n">New password (12+ characters, a-z, A-Z, 0-9)</label><input id="n" type="password" autocomplete="new-password" required/>' +
      '<label for="n2">New password again</label><input id="n2" type="password" autocomplete="new-password" required/><p class="bad" id="pe"></p><button class="btn" type="submit">Save new password</button></form>';
    if (forced) app.innerHTML = '<div class="login">' + form + '</div>'; else target.innerHTML = form;
    document.getElementById('f-pw').addEventListener('submit', async (e) => {
      e.preventDefault(); if (val('n') !== val('n2')) { document.getElementById('pe').textContent = 'The two new passwords do not match.'; return; }
      try { await api('change_password', { current: val('c'), next: val('n') }); toast('Password changed.'); S.mustChange = false; shell(); } catch (er) { document.getElementById('pe').textContent = er.message; }
    });
  }

  /* ---------- shell ---------- */
  const TABS = [['dash', '📊 Dashboard'], ['eds', '📰 Editions'], ['ai', '🤖 AI setup'], ['src', '📡 News sources'], ['ads', '📣 Ads'], ['experts', '🎙️ Interviews'], ['opps', '💼 Careers & learning'], ['subs', '✍️ Contributions'], ['site', '🎨 Site & footer'], ['sec', '🔐 Security & backup']];
  function shell() {
    app.innerHTML = '<div class="top"><div class="brand"><img src="/favicon.png" alt=""/><span>Times Admin<small>Manage the newspaper</small></span></div><span class="sp"></span><a class="btn ghost sm" href="/" target="_blank" rel="noopener">View paper ↗</a><button class="btn ghost sm" id="out" type="button">Sign out</button></div>' +
      '<div class="shell"><nav class="nav" id="nav">' + TABS.map((t) => '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</nav><main id="panel"></main></div>';
    document.getElementById('nav').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
    document.getElementById('panel').addEventListener('click', (e) => { if (S.tab === 'ai') aiClick(e); else if (S.tab === 'eds') onStory(e); });
    document.getElementById('out').addEventListener('click', async () => { await api('logout', {}).catch(() => {}); start(); });
    go(S.tab);
  }
  function go(t) {
    S.tab = t; document.querySelectorAll('#nav [data-tab]').forEach((b) => (b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    ({ dash, eds, ai, src, ads, experts, opps, subs, site, sec }[t])();
  }
  const panel = () => document.getElementById('panel');
  const loading = () => { panel().innerHTML = '<p class="mut">Loading…</p>'; };

  /* ---------- dashboard ---------- */
  async function dash() {
    loading(); const d = await run(() => api('dashboard')); if (!d) return;
    const e = d.todayEdition; const ok = (b) => (b ? '<span class="ok">✔ OK</span>' : '<span class="bad">✘ Problem</span>');
    panel().innerHTML = '<h1>Dashboard</h1><p class="mut">Today (India): ' + esc(d.today) + '</p>' +
      '<div class="grid g4"><div class="card stat"><b>' + (e ? 'Published' : 'Not yet') + '</b><span>Today’s edition' + (e ? ' · No. ' + e.no + ' · ' + e.stories + ' stories' : '') + '</span></div>' +
      '<div class="card stat"><b>' + (e ? (e.ai ? e.aiCount + ' AI' : 'No AI') : '—') + '</b><span>stories written by AI today</span></div><div class="card stat"><b>' + d.editions + '</b><span>editions in the album</span></div>' +
      '<div class="card stat"><b>' + d.aiProviders + '</b><span>AI providers ready' + (d.aiEnabled ? '' : ' (AI switched off)') + '</span></div></div>' +
      '<div class="card"><h2>Actions</h2><div class="row"><button class="btn" id="mk">⚡ Write today’s edition now (AI)</button><button class="btn ghost" id="cc">Refresh news now</button></div><p class="mut" id="mkm">Writing takes 1–3 minutes in the background. Come back to Editions to check.</p></div>' +
      '<div class="card"><h2>Daily cron job</h2><p class="mut">Last run: ' + (d.cron ? esc(fmt(d.cron.at)) + ' — ' + esc(d.cron.message || '') : 'never (set up the cron job in hPanel)') + '</p><p class="mut">Command for hPanel → Advanced → Cron Jobs (once a day, 6–8 AM India time):</p><code class="code">' + esc(d.cronCommand) + '</code></div>' +
      '<div class="card"><h2>Popularity ranking signals</h2><p class="mut">Stories are ordered by how many outlets cover them, Hacker News and Reddit activity, Google Trends searches, freshness and severity.</p>' + (d.signals ? '<table><tr><td>Hacker News</td><td>' + ok(d.signals.ok.hn) + ' · ' + d.signals.hn + ' stories</td></tr><tr><td>Reddit</td><td>' + ok(d.signals.ok.reddit) + ' · ' + d.signals.reddit + ' posts</td></tr><tr><td>Google Trends</td><td>' + ok(d.signals.ok.trends) + ' · ' + d.signals.trends + ' cyber searches</td></tr></table><p class="mut">Last fetched: ' + esc(fmt(d.signals.at)) + '. If a source shows Problem, ranking still works with the other signals.</p>' : '<p class="mut">Not fetched yet — they are fetched when the next edition is written.</p>') + '</div>' +
      '<div class="card"><h2>Server health</h2><table><tr><td>PHP ' + esc(d.php) + '</td><td>' + ok(true) + '</td></tr><tr><td>curl (needed to fetch news and call AI)</td><td>' + ok(d.curl) + '</td></tr><tr><td>Folder api/data writable</td><td>' + ok(d.writable) + '</td></tr><tr><td>Zip (for backups)</td><td>' + ok(d.zip) + '</td></tr><tr><td>HTTPS</td><td>' + ok(d.https) + '</td></tr></table></div>' +
      '<div class="card"><h2>Recent admin activity</h2><table>' + d.log.map((r) => '<tr><td>' + esc(fmt(r.t)) + '</td><td>' + esc(r.ip) + '</td><td>' + esc(r.what) + '</td></tr>').join('') + '</table></div>';
    document.getElementById('mk').addEventListener('click', () => run(async () => { await api('edition_make', {}); document.getElementById('mkm').textContent = 'Started. Check Editions in 1–3 minutes.'; }, 'Started'));
    document.getElementById('cc').addEventListener('click', () => run(() => api('cache_clear', {}), 'News will be fetched fresh'));
  }

  /* ---------- editions ---------- */
  async function eds() {
    loading(); const d = await run(() => api('editions')); if (!d) return; S.dates = d.dates; S.today = d.today; if (d.sections) SEC = d.sections;
    panel().innerHTML = '<h1>Editions</h1><p class="mut">Edit any edition: headlines, text, order, hide or delete stories. The first story is the lead.</p><div class="card"><div class="dates" id="dates">' +
      (S.dates.length ? S.dates.map((x) => '<button type="button" data-date="' + esc(x.date) + '">' + esc(x.date) + (x.ai ? ' · AI' : '') + '</button>').join('') : '<span class="mut">No editions yet. Use “Write today’s edition now” on the Dashboard.</span>') + '</div></div><div id="ed"></div>';
    document.getElementById('dates').addEventListener('click', (e) => { const b = e.target.closest('[data-date]'); if (b) openEd(b.dataset.date); });
    if (S.dates[0]) openEd(S.ed ? S.ed.date : S.dates[0].date);
  }
  async function openEd(date) {
    const d = await run(() => api('edition&date=' + encodeURIComponent(date))); if (!d) return; S.ed = d.edition;
    document.querySelectorAll('#dates [data-date]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.date === date))); drawEd();
  }
  function trForm(s, l, name) {
    const t = (s.tr && s.tr[l]) || {};
    const f = (k, lab, rows) => '<label>' + lab + '</label>' + (rows ? '<textarea data-tr="' + l + '" data-f="' + k + '" rows="' + rows + '">' + esc(t[k] || '') + '</textarea>' : '<input type="text" data-tr="' + l + '" data-f="' + k + '" value="' + esc(t[k] || '') + '"/>');
    return '<details style="margin-top:8px"><summary class="mut" style="cursor:pointer">' + name + (t.headline ? ' ✔' : ' (empty)') + '</summary>' + f('headline', 'Headline') + f('standfirst', 'Standfirst') + f('body', 'Story text', 5) + f('why', 'Why it matters', 2) + f('action', 'What you can do', 2) + f('conclusion', 'Conclusion', 3) + '<label>Diagram title</label><input type="text" data-tr="' + l + '" data-f="dtitle" value="' + esc((t.diagram && t.diagram.title) || '') + '"/><label>Diagram steps (one per line, 2 to 5)</label><textarea data-tr="' + l + '" data-f="dsteps" rows="4">' + esc(((t.diagram && t.diagram.steps) || []).join('\n')) + '</textarea></details>';
  }
  function storyForm(s, i, n) {
    return '<div class="story' + (s.hidden ? ' hid' : '') + '" data-i="' + i + '"><div class="head"><b>#' + (i + 1) + (i === 0 ? ' · LEAD' : '') + '</b><span class="pill">' + esc(s.source || 'manual') + '</span>' + (s.ai ? '<span class="pill ok">AI</span>' : '') +
      '<span class="sp"></span><button class="btn ghost sm" data-act="up">↑</button><button class="btn ghost sm" data-act="down">↓</button><button class="btn ghost sm" data-act="lead">Make lead</button><button class="btn ghost sm" data-act="hide">' + (s.hidden ? 'Show' : 'Hide') + '</button><button class="btn red sm" data-act="del">Delete</button></div>' +
      '<label>Headline (English)</label><input type="text" data-f="headline" value="' + esc(s.headline) + '"/>' +
      '<label>Standfirst (one line)</label><input type="text" data-f="standfirst" value="' + esc(s.standfirst) + '"/><label>Story text (blank line between paragraphs)</label><textarea data-f="body" rows="6">' + esc(s.body) + '</textarea>' +
      '<div class="grid g2"><div><label>Why it matters</label><textarea data-f="why" rows="2">' + esc(s.why) + '</textarea></div><div><label>What you can do</label><textarea data-f="action" rows="2">' + esc(s.action) + '</textarea></div></div>' +
      '<label>Conclusion (complete closing paragraph)</label><textarea data-f="conclusion" rows="3">' + esc(s.conclusion || '') + '</textarea><div class="grid g2"><div><label>Diagram title</label><input type="text" data-f="dtitle" value="' + esc((s.diagram && s.diagram.title) || '') + '"/></div><div><label>Diagram steps (one per line, 2 to 5)</label><textarea data-f="dsteps" rows="3">' + esc(((s.diagram && s.diagram.steps) || []).join('\n')) + '</textarea></div></div>' +
      '<div class="grid g2"><div><label>Section</label><select data-f="section">' + Object.keys(SEC).map((k) => '<option value="' + k + '"' + (s.section === k ? ' selected' : '') + '>' + SEC[k] + '</option>').join('') + '</select></div><div><label>Source name</label><input type="text" data-f="source" value="' + esc(s.source) + '"/></div></div>' +
      '<div class="grid g2"><div><label>Original report link</label><input type="url" data-f="url" value="' + esc(s.url) + '"/></div><div><label>Picture link (optional)</label><input type="url" data-f="image" value="' + esc(s.image) + '"/></div></div>' + trForm(s, 'hi', 'हिन्दी (Hindi, Devanagari)') + trForm(s, 'hl', 'Hinglish') + '</div>';
  }
  function setF(o, k, v) {
    if (k === 'dtitle') { o.diagram = o.diagram || { title: '', steps: [] }; o.diagram.title = v; }
    else if (k === 'dsteps') { o.diagram = o.diagram || { title: '', steps: [] }; o.diagram.steps = v.split('\n').map((x) => x.trim()).filter(Boolean); }
    else o[k] = v;
  }
  function collect() {
    document.querySelectorAll('#ed .story').forEach((box) => { const s = S.ed.stories[+box.dataset.i]; if (!s) return; box.querySelectorAll('[data-f]').forEach((f) => { if (f.dataset.tr) { s.tr = s.tr || {}; s.tr[f.dataset.tr] = s.tr[f.dataset.tr] || {}; setF(s.tr[f.dataset.tr], f.dataset.f, f.value); } else setF(s, f.dataset.f, f.value); }); });
  }
  function drawEd() {
    const e = S.ed; const box = document.getElementById('ed');
    box.innerHTML = '<div class="card"><div class="row"><h2 style="margin:0">Edition ' + esc(e.date) + ' · No. ' + e.no + '</h2><span class="sp"></span><button class="btn" id="sv">Save changes</button><button class="btn ghost" id="ad">+ Add story</button><button class="btn red" id="dl">Delete edition</button></div><p class="mut">' + e.stories.length + ' stories' + (e.edited_at ? ' · last edited ' + esc(fmt(e.edited_at)) : '') + (e.date === S.today ? '' : '') + '</p></div>' + e.stories.map((s, i) => storyForm(s, i, e.stories.length)).join('');
    const pl = document.getElementById('pl-fill'); if (pl) { run(async () => { const d = await api('photolib'); document.getElementById('pl-n').textContent = d.count; }); pl.addEventListener('click', () => { pl.disabled = true; run(async () => { const d = await api('photolib_fill', {}); document.getElementById('pl-n').textContent = d.count; pl.disabled = false; }, 'Photos downloaded. Press again for more (about 30 each time).').then(() => { pl.disabled = false; }); }); }
    document.getElementById('sv').addEventListener('click', () => { collect(); run(async () => { const d = await api('edition_save', { edition: S.ed }); S.ed = d.edition; drawEd(); }, 'Saved. The paper is updated.'); });
    document.getElementById('ad').addEventListener('click', () => { collect(); S.ed.stories.push({ headline: 'New story', tr: {}, standfirst: '', body: '', why: '', action: '', section: 'security', source: 'Cyber Fouji', url: '', image: '', date: '', severity: '', hidden: false, ai: false }); drawEd(); });
    document.getElementById('dl').addEventListener('click', () => { if (confirm('Delete the edition of ' + e.date + ' from the album? This cannot be undone.')) run(async () => { await api('edition_delete', { date: e.date }); S.ed = null; eds(); }, 'Deleted'); });
  }
  function onStory(ev) {
    const b = ev.target.closest('[data-act]'); if (!b) return; const box = b.closest('.story'); if (!box || !S.ed) return; const i = +box.dataset.i; collect(); const a = S.ed.stories; const act = b.dataset.act;
    if (act === 'up' && i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]];
    else if (act === 'down' && i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]];
    else if (act === 'lead') a.unshift(a.splice(i, 1)[0]);
    else if (act === 'hide') a[i].hidden = !a[i].hidden;
    else if (act === 'del') { if (!confirm('Delete this story?')) return; a.splice(i, 1); }
    drawEd();
  }

  /* ---------- AI ---------- */
  async function ai() {
    loading(); const d = await run(() => api('ai')); if (!d) return; S.ai = d; drawAi();
  }
  function drawAi() {
    const d = S.ai;
    panel().innerHTML = '<h1>AI setup</h1><p class="mut">The AI desk rewrites the top stories each day. Add one or more providers; they are tried in order. Keys are stored on your server only and never shown again.</p>' +
      d.providers.map((p, i) => '<div class="card" data-p="' + i + '"><div class="row"><h2 style="margin:0">Provider ' + (i + 1) + '</h2><span class="sp"></span><label class="chk" style="margin:0"><input type="checkbox" data-f="enabled"' + (p.enabled ? ' checked' : '') + '/> On</label><button class="btn ghost sm" data-act="test">Test</button><button class="btn red sm" data-act="rm">Remove</button></div>' +
        '<div class="grid g2"><div><label>Kind</label><select data-f="type"><option value="gemini"' + (p.type === 'gemini' ? ' selected' : '') + '>Google Gemini</option><option value="openai"' + (p.type === 'openai' ? ' selected' : '') + '>OpenAI-compatible (Groq, OpenAI, OpenRouter, Mistral, DeepSeek…)</option><option value="anthropic"' + (p.type === 'anthropic' ? ' selected' : '') + '>Anthropic Claude</option></select></div>' +
        '<div><label>Address (https://…)</label><input type="url" data-f="baseUrl" value="' + esc(p.baseUrl) + '"/></div><div><label>Model id</label><input type="text" data-f="model" value="' + esc(p.model) + '"/></div>' +
        '<div><label>API key ' + (p.hasKey ? '(saved, ends in ' + esc(p.keyEnd) + ' — leave empty to keep)' : '(not saved yet)') + '</label><input type="password" data-f="apiKey" autocomplete="off" placeholder="paste key"/></div></div><p class="mut" id="t' + i + '"></p></div>').join('') +
      '<div class="card"><div class="row"><select id="preset"><option value="">Add a provider…</option>' + Object.keys(d.presets).map((k) => '<option value="' + k + '">' + k + '</option>').join('') + '<option value="custom">custom</option></select><button class="btn" id="save">Save providers</button></div><p class="mut"><b>Free setup:</b> add <b>gemini</b> first (free key from aistudio.google.com), then <b>groq</b> as a back-up (free key from console.groq.com). Paste the key, press Save, then Test. If a model name stops working, copy the current model id from the provider’s model list.</p></div>';
    document.getElementById('preset').addEventListener('change', (e) => { const k = e.target.value; if (!k) return; collectAi(); const pr = d.presets[k] || { type: 'openai', baseUrl: '' }; d.providers.push({ id: 'p' + (Date.now() % 100000), type: pr.type, baseUrl: pr.baseUrl, model: pr.model || '', enabled: true, hasKey: false, keyEnd: '' }); drawAi(); });
    document.getElementById('save').addEventListener('click', () => { collectAi(); run(async () => { const r = await api('ai_save', { providers: d.providers }); d.providers = r.providers; drawAi(); }, 'Saved'); });
  }
  function collectAi() { S.ai.providers.forEach((p, i) => { const c = document.querySelector('[data-p="' + i + '"]'); if (!c) return; c.querySelectorAll('[data-f]').forEach((f) => { p[f.dataset.f] = f.type === 'checkbox' ? f.checked : f.value; }); }); }
  function aiClick(ev) {
    const b = ev.target.closest('[data-act]'); const c = ev.target.closest('[data-p]'); if (!b || !c || S.tab !== 'ai') return; const i = +c.dataset.p;
    if (b.dataset.act === 'rm') { collectAi(); S.ai.providers.splice(i, 1); drawAi(); }
    if (b.dataset.act === 'test') { collectAi(); const el = document.getElementById('t' + i); el.textContent = 'Testing… (save first if you changed anything)'; run(async () => { const r = await api('ai_test', { id: S.ai.providers[i].id }); el.innerHTML = r.ok ? '<span class="ok">✔ Works: ' + esc(r.reply) + '</span>' : '<span class="bad">✘ ' + esc(r.error) + '</span>'; }); }
  }

  /* ---------- sources ---------- */

  /* ---------- your own advertisements ---------- */
  const AD_KINDS = [['course', 'Course'], ['pdf', 'PDF handbook'], ['tool', 'Tool'], ['ctf', 'CTF / lab'], ['site', 'Website / page']];
  const isVid = (u) => /\.(mp4|webm)(\?|$)/i.test(u || '');
  async function ads() { loading(); const d = await run(() => api('ads')); if (!d) return; S.ads = d; drawAds(); }
  const mediaPrev = (u, poster) => (u ? (isVid(u) ? '<video src="' + esc(u) + '"' + (poster ? ' poster="' + esc(poster) + '"' : '') + ' muted loop playsinline controls style="max-width:200px;max-height:130px;border-radius:8px"></video>' : '<img src="' + esc(u) + '" alt="" style="max-width:200px;max-height:130px;border-radius:8px;background:#0b2045"/>') : '<span class="mut">No file yet</span>');
  function adRow(a, i) {
    const t = (k, lab, v) => '<div><label>' + lab + '</label><input type="text" data-ad="' + i + '" data-k="' + k + '" value="' + esc(v || '') + '"/></div>';
    return '<div class="card" data-adrow="' + i + '"><div class="row"><b>Ad ' + (i + 1) + '</b><label class="chk" style="margin:0 0 0 10px"><input type="checkbox" data-ad="' + i + '" data-k="on"' + (a.on !== false ? ' checked' : '') + '/> Show this ad</label><span class="sp"></span><button class="btn red sm" data-adrm="' + i + '">Delete</button></div>' +
      '<div class="grid g2"><div><label>Kind</label><select data-ad="' + i + '" data-k="k">' + AD_KINDS.map((k) => '<option value="' + k[0] + '"' + (a.k === k[0] ? ' selected' : '') + '>' + k[1] + '</option>').join('') + '</select></div>' + t('path', 'Link (a page like /training/ai-agent on techguardians.in, or a full https:// address)', a.path || '/') + '</div>' +
      '<div class="grid g2">' + t('en0', 'Headline (English)', a.en && a.en[0]) + t('hi0', 'Headline (Hindi)', a.hi && a.hi[0]) + t('en1', 'Text (English, one or two short lines)', a.en && a.en[1]) + t('hi1', 'Text (Hindi)', a.hi && a.hi[1]) + '</div>' +
      '<div class="grid g2"><div><label>Picture, SVG or video</label><div class="row">' + mediaPrev(a.media, a.poster) + '</div><div class="row" style="margin-top:6px"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,video/mp4,video/webm" data-adfile="' + i + '" data-kind="media"/></div><input type="text" data-ad="' + i + '" data-k="media" value="' + esc(a.media || '') + '" placeholder="/uploads/… or /img/ads/…"/></div>' +
      '<div><label>Poster picture (for a video: shown while loading and in the PDF)</label><div class="row">' + (a.poster ? '<img src="' + esc(a.poster) + '" alt="" style="max-width:200px;max-height:130px;border-radius:8px"/>' : '<span class="mut">Optional</span>') + '</div><div class="row" style="margin-top:6px"><input type="file" accept="image/png,image/jpeg,image/webp" data-adfile="' + i + '" data-kind="poster"/></div><input type="text" data-ad="' + i + '" data-k="poster" value="' + esc(a.poster || '') + '"/></div></div></div>';
  }
  function collectAds() {
    const out = []; (S.ads.ads || []).forEach((a, i) => { const g = (k) => { const e = document.querySelector('[data-ad="' + i + '"][data-k="' + k + '"]'); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };
      out.push({ on: g('on'), k: g('k') || 'site', path: g('path') || '/', media: g('media'), poster: g('poster'), en: [g('en0'), g('en1')], hi: [g('hi0'), g('hi1')] }); });
    S.ads.ads = out; S.ads.builtin = chk('ad-builtin');
  }
  function drawAds() {
    const d = S.ads;
    panel().innerHTML = '<h1>Ads</h1><p class="mut">Your own Tech Guardians advertisements. They are shown in the newspaper (every page, in turn, never repeated in one paper) and on the website. Pictures (PNG, JPG, WEBP), plain SVG and short MP4 / WEBM videos all work. A video plays by itself (muted, looping) on the screen; the PDF uses its poster picture.</p>' +
      '<div class="card"><label class="chk"><input id="ad-builtin" type="checkbox"' + (d.builtin !== false ? ' checked' : '') + '/> Also show the built-in Tech Guardians ads (courses, handbooks, tools, CTF labs, website pages)</label></div>' +
      '<div id="adl">' + (d.ads || []).map(adRow).join('') + '</div><div class="row"><button class="btn ghost" id="ad-add">+ Add ad</button><button class="btn" id="ad-save">Save ads</button></div>' +
      '<p class="mut">Videos: the admin upload takes files up to about 6 MB. For a bigger video, upload it with File Manager into the <b>uploads</b> folder and type its address (like /uploads/my-ad.mp4) in the box. SVG files are checked: scripts, links and embedded content are refused.</p>';
    document.getElementById('ad-add').addEventListener('click', () => { collectAds(); if (d.ads.length >= 24) { toast('Up to 24 ads.', true); return; } d.ads.push({ on: true, k: 'course', path: '/', media: '', poster: '', en: ['', ''], hi: ['', ''] }); drawAds(); });
    document.getElementById('ad-save').addEventListener('click', () => { collectAds(); run(async () => { const r = await api('ads_save', { builtin: d.builtin, ads: d.ads }); S.ads = r; drawAds(); }, 'Saved. The ads are live now.'); });
    document.getElementById('adl').addEventListener('click', (e) => { const b = e.target.closest('[data-adrm]'); if (b && confirm('Delete this ad?')) { collectAds(); d.ads.splice(+b.dataset.adrm, 1); drawAds(); } });
    document.getElementById('adl').addEventListener('change', (e) => {
      const f = e.target.closest('[data-adfile]'); if (!f || !f.files[0]) return; const file = f.files[0]; const i = +f.dataset.adfile; const kind = f.dataset.kind;
      if (file.size > 6500000) { toast('That file is too big for the admin upload (max about 6 MB).', true); return; }
      const rd = new FileReader(); rd.onload = () => run(async () => { const r = await api('ad_media', { data: rd.result }); collectAds(); d.ads[i][kind] = r.url; drawAds(); }, 'File uploaded. Press Save ads to publish.'); rd.readAsDataURL(file);
    });
  }

  /* ---------- interviews, careers & learning, student contributions ---------- */
  async function loadComm() { const d = await run(() => api('community')); if (d) S.comm = d; return d; }
  const qaText = (qa) => (qa || []).map((x) => 'Q: ' + x.q + '\nA: ' + x.a).join('\n\n');
  const qaParse = (t) => String(t || '').split(/\n\s*\n/).map((b) => { const m = b.match(/^\s*Q:\s*([\s\S]*?)\n\s*A:\s*([\s\S]*)$/i); return m ? { q: m[1].trim(), a: m[2].trim() } : null; }).filter((x) => x && x.q && x.a);
  const fld = (kind, i, k, lab, v, type) => '<div><label>' + lab + '</label><input type="' + (type || 'text') + '" data-' + kind + '="' + i + '" data-k="' + k + '" value="' + esc(v || '') + '"/></div>';
  const gv = (kind, i, k) => { const e = document.querySelector('[data-' + kind + '="' + i + '"][data-k="' + k + '"]'); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };
  const IV_SAFE = '<p class="mut"><b>Only real interviews.</b> Write down what the expert really said and take their permission to publish. Never invent an interview or a quote. Each issue shows the newest published interview automatically.</p>';
  async function experts() { loading(); if (!(await loadComm())) return; drawIv(); }
  function ivRow(a, i) {
    return '<div class="card" data-ivrow="' + i + '"><div class="row"><b>Interview ' + (i + 1) + '</b><label class="chk" style="margin:0 0 0 10px"><input type="checkbox" data-iv="' + i + '" data-k="on"' + (a.on !== false ? ' checked' : '') + '/> Published</label><span class="sp"></span><button class="btn red sm" data-ivrm="' + i + '">Delete</button></div>' +
      '<div class="grid g2">' + fld('iv', i, 'name', 'Expert name', a.name) + fld('iv', i, 'date', 'Date (YYYY-MM-DD)', a.date) + fld('iv', i, 'role', 'Role / designation', a.role) + fld('iv', i, 'org', 'Organisation', a.org) + fld('iv', i, 'topic', 'Topic (English)', a.topic) + fld('iv', i, 'topicHi', 'Topic (Hindi, optional)', a.topicHi) + '</div>' +
      '<label>Introduction (English)</label><textarea rows="3" data-iv="' + i + '" data-k="intro">' + esc(a.intro || '') + '</textarea><label>Introduction (Hindi, optional)</label><textarea rows="3" data-iv="' + i + '" data-k="introHi">' + esc(a.introHi || '') + '</textarea>' +
      '<label>Questions and answers — write <b>Q: …</b> then on the next line <b>A: …</b>, leave a blank line between pairs</label><textarea rows="8" data-iv="' + i + '" data-k="qa">' + esc(qaText(a.qa)) + '</textarea>' +
      '<div class="grid g2"><div><label>Photo of the expert (PNG / JPG / WEBP)</label><div class="row">' + (a.photo ? '<img src="' + esc(a.photo) + '" alt="" style="max-width:110px;border-radius:50%"/>' : '<span class="mut">None</span>') + '</div><input type="file" accept="image/png,image/jpeg,image/webp" data-ivfile="' + i + '"/><input type="text" data-iv="' + i + '" data-k="photo" value="' + esc(a.photo || '') + '"/></div>' + fld('iv', i, 'link', 'Full interview link (https://, optional)', a.link) + '</div></div>';
  }
  function collectIv() { S.comm.interviews = (S.comm.interviews || []).map((a, i) => ({ id: a.id, on: gv('iv', i, 'on'), name: gv('iv', i, 'name'), date: gv('iv', i, 'date'), role: gv('iv', i, 'role'), org: gv('iv', i, 'org'), topic: gv('iv', i, 'topic'), topicHi: gv('iv', i, 'topicHi'), intro: gv('iv', i, 'intro'), introHi: gv('iv', i, 'introHi'), qa: qaParse(gv('iv', i, 'qa')), photo: gv('iv', i, 'photo'), link: gv('iv', i, 'link') })); }
  function drawIv() {
    const d = S.comm;
    panel().innerHTML = '<h1>Expert interviews</h1>' + IV_SAFE + '<div id="ivl">' + (d.interviews || []).map(ivRow).join('') + '</div><div class="row"><button class="btn ghost" id="iv-add">+ Add interview</button><button class="btn" id="iv-save">Save interviews</button></div>';
    document.getElementById('iv-add').addEventListener('click', () => { collectIv(); d.interviews.unshift({ on: true, date: new Date().toISOString().slice(0, 10), name: '', role: '', org: '', topic: '', intro: '', qa: [] }); drawIv(); });
    document.getElementById('iv-save').addEventListener('click', () => { collectIv(); run(async () => { await api('community_save', { interviews: d.interviews, opps: d.opps }); await loadComm(); drawIv(); }, 'Saved. The interviews are live now.'); });
    const l = document.getElementById('ivl');
    l.addEventListener('click', (e) => { const b = e.target.closest('[data-ivrm]'); if (b && confirm('Delete this interview?')) { collectIv(); d.interviews.splice(+b.dataset.ivrm, 1); drawIv(); } });
    l.addEventListener('change', (e) => { const f = e.target.closest('[data-ivfile]'); if (!f || !f.files[0]) return; const i = +f.dataset.ivfile; if (f.files[0].size > 3000000) { toast('Photo too big (max 3 MB).', true); return; } const rd = new FileReader(); rd.onload = () => run(async () => { const r = await api('ad_media', { data: rd.result }); collectIv(); d.interviews[i].photo = r.url; drawIv(); }, 'Photo uploaded. Press Save to publish.'); rd.readAsDataURL(f.files[0]); });
  }
  async function opps() { loading(); if (!(await loadComm())) return; drawOpp(); }
  const OPP_LAB = { job: 'Job', internship: 'Internship', career: 'Career opportunity', course: 'Course', cert: 'Certification', ctf: 'CTF', workshop: 'Workshop', conference: 'Conference', webinar: 'Webinar', scholarship: 'Scholarship / fellowship' };
  function oppRow(a, i) {
    return '<div class="card" data-oprow="' + i + '"><div class="row"><b>' + (i + 1) + '.</b><label class="chk" style="margin:0 0 0 10px"><input type="checkbox" data-op="' + i + '" data-k="on"' + (a.on !== false ? ' checked' : '') + '/> Show</label><label class="chk" style="margin:0 0 0 10px"><input type="checkbox" data-op="' + i + '" data-k="featured"' + (a.featured ? ' checked' : '') + '/> Pin on top</label><span class="sp"></span><button class="btn red sm" data-oprm="' + i + '">Delete</button></div>' +
      '<div class="grid g2"><div><label>Sector (for jobs)</label><select data-op="' + i + '" data-k="sector"><option value="">—</option><option value="govt"' + (a.sector === 'govt' ? ' selected' : '') + '>Government / PSU</option><option value="pvt"' + (a.sector === 'pvt' ? ' selected' : '') + '>Private</option></select></div><div><label>Type</label><select data-op="' + i + '" data-k="kind">' + (S.comm.kinds || Object.keys(OPP_LAB)).map((k) => '<option value="' + k + '"' + (a.kind === k ? ' selected' : '') + '>' + (OPP_LAB[k] || k) + '</option>').join('') + '</select></div>' + fld('op', i, 'title', 'Title', a.title) + fld('op', i, 'org', 'Organisation', a.org) + fld('op', i, 'place', 'Location (city, state / Remote)', a.place) + fld('op', i, 'date', 'Date (YYYY-MM-DD, optional)', a.date) +
      '<div><label>The date is a…</label><select data-op="' + i + '" data-k="dateType"><option value="deadline"' + (a.dateType !== 'on' ? ' selected' : '') + '>Last date to apply</option><option value="on"' + (a.dateType === 'on' ? ' selected' : '') + '>Event date</option></select></div>' + fld('op', i, 'cost', 'Cost (Free / ₹… / Stipend)', a.cost) + fld('op', i, 'link', 'Official link (https://)', a.link) + '</div><label>Short note (what, who can apply)</label><input type="text" data-op="' + i + '" data-k="note" value="' + esc(a.note || '') + '"/></div>';
  }
  function collectOpp() { S.comm.opps = (S.comm.opps || []).map((a, i) => ({ id: a.id, on: gv('op', i, 'on'), featured: gv('op', i, 'featured'), kind: gv('op', i, 'kind') || 'job', sector: gv('op', i, 'sector'), title: gv('op', i, 'title'), org: gv('op', i, 'org'), place: gv('op', i, 'place'), date: gv('op', i, 'date'), dateType: gv('op', i, 'dateType') || 'deadline', cost: gv('op', i, 'cost'), link: gv('op', i, 'link'), note: gv('op', i, 'note') })); }
  function drawOpp() {
    const d = S.comm;
    panel().innerHTML = '<h1>Careers & learning</h1><p class="mut">Jobs, internships, courses, certifications, CTFs, workshops, conferences, webinars. Add only openings you have checked on the official site, and always give the official link. Old items disappear by themselves after their date. The website also shows a built-in list of free programmes below yours.</p><div id="opl">' + (d.opps || []).map(oppRow).join('') + '</div><div class="row"><button class="btn ghost" id="op-add">+ Add entry</button><button class="btn" id="op-save">Save</button></div>';
    document.getElementById('op-add').addEventListener('click', () => { collectOpp(); d.opps.unshift({ on: true, kind: 'job', dateType: 'deadline' }); drawOpp(); });
    document.getElementById('op-save').addEventListener('click', () => { collectOpp(); run(async () => { await api('community_save', { interviews: d.interviews, opps: d.opps }); await loadComm(); drawOpp(); }, 'Saved. Live now.'); });
    document.getElementById('opl').addEventListener('click', (e) => { const b = e.target.closest('[data-oprm]'); if (b && confirm('Delete this entry?')) { collectOpp(); d.opps.splice(+b.dataset.oprm, 1); drawOpp(); } });
  }
  async function subs() { loading(); if (!(await loadComm())) return; drawSubs(); }
  function drawSubs() {
    const d = S.comm; const st = { pending: '🟡 Waiting', approved: '🟢 Published', rejected: '🔴 Rejected' };
    panel().innerHTML = '<h1>Student contributions</h1><p class="mut">Articles sent from the “Write for us” page. Read each one, check the facts and links, then publish or reject. Nothing is shown to readers until you approve it. Emails are kept private (shown only here).</p>' +
      ((d.subs || []).length ? d.subs.map((x) => '<div class="card" data-sub="' + esc(x.id) + '"><div class="row"><b>' + esc(x.title) + '</b><span class="sp"></span><span>' + (st[x.status] || x.status) + '</span></div><p class="mut">' + esc(x.name) + (x.org ? ' · ' + esc(x.org) : '') + ' · ' + esc(x.email) + ' · ' + esc(x.kind) + ' · ' + esc(x.date) + '</p><label>Title</label><input type="text" data-s="title" value="' + esc(x.title) + '"/><label>Text (you can fix typos before publishing)</label><textarea rows="8" data-s="body">' + esc(x.body) + '</textarea>' + ((x.links || []).length ? '<p class="mut">Links: ' + x.links.map((l) => '<a href="' + esc(l) + '" target="_blank" rel="noopener noreferrer">' + esc(l) + '</a>').join(' · ') + '</p>' : '') +
        '<div class="row"><button class="btn sm" data-set="approved">Publish</button><button class="btn ghost sm" data-set="rejected">Reject</button><button class="btn ghost sm" data-set="pending">Back to waiting</button><button class="btn red sm" data-set="delete">Delete</button></div></div>').join('') : '<div class="card"><p class="mut">Nothing yet.</p></div>');
    panel().onclick = (e) => { const b = e.target.closest('[data-set]'); if (!b) return; const c = b.closest('[data-sub]'); const id = c.dataset.sub; if (b.dataset.set === 'delete' && !confirm('Delete this contribution for good?')) return;
      run(async () => { await api('sub_set', { id, status: b.dataset.set, edit: { title: c.querySelector('[data-s="title"]').value, body: c.querySelector('[data-s="body"]').value } }); await loadComm(); drawSubs(); }, 'Done.'); };
  }

  async function src() {
    loading(); const d = await run(() => api('sources')); if (!d) return; S.src = d; drawSrc();
  }
  function drawSrc() {
    const d = S.src; const off = new Set(d.disabled);
    const grp = (f) => d.builtin.filter((s) => s.feed === f).map((s) => '<label class="chk"><input type="checkbox" data-b="' + esc(s.feed + '|' + s.url) + '"' + (off.has(s.feed + '|' + s.url) ? '' : ' checked') + '/> ' + esc(s.name) + (s.category ? ' <span class="mut">· ' + esc(s.category) + '</span>' : '') + '</label>').join('');
    panel().innerHTML = '<h1>News sources</h1><p class="mut">Switch built-in sources on or off and add your own RSS/Atom feeds. Only cyber security, fraud, crime, AI-security and quantum-security stories pass the topic filter.</p>' +
      '<div class="grid g2"><div class="card"><h2>🌍 Global</h2>' + grp('global') + '</div><div class="card"><h2>🇮🇳 India</h2>' + grp('india') + '</div></div>' +
      '<div class="card"><h2>Your own feeds</h2><div id="cust">' + d.custom.map((c, i) => custRow(c, i)).join('') + '</div><div class="row"><button class="btn ghost" id="addc">+ Add feed</button><button class="btn" id="sv">Save sources</button></div></div>';
    document.getElementById('addc').addEventListener('click', () => { collectSrc(); d.custom.push({ feed: 'global', url: '', name: '', category: '', enabled: true }); drawSrc(); });
    document.getElementById('sv').addEventListener('click', () => { collectSrc(); run(() => api('sources_save', { disabled: d.disabled, custom: d.custom.filter((c) => c.url) }), 'Saved. Fresh news will be fetched.'); });
    document.getElementById('cust').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { collectSrc(); d.custom.splice(+b.dataset.rm, 1); drawSrc(); } });
  }
  const custRow = (c, i) => '<div class="grid g2" style="grid-template-columns:2fr 1fr 1fr 1fr auto;align-items:end;margin-bottom:8px" data-c="' + i + '"><div><label>Feed address</label><input type="url" data-f="url" value="' + esc(c.url) + '"/></div><div><label>Name</label><input type="text" data-f="name" value="' + esc(c.name) + '"/></div><div><label>Desk</label><select data-f="feed"><option value="global"' + (c.feed === 'global' ? ' selected' : '') + '>Global</option><option value="india"' + (c.feed === 'india' ? ' selected' : '') + '>India</option></select></div><div><label>Label</label><input type="text" data-f="category" value="' + esc(c.category) + '"/></div><button class="btn red sm" data-rm="' + i + '">×</button></div>';
  function collectSrc() {
    const d = S.src; d.disabled = []; document.querySelectorAll('[data-b]').forEach((cb) => { if (!cb.checked) d.disabled.push(cb.dataset.b); });
    document.querySelectorAll('[data-c]').forEach((row) => { const c = d.custom[+row.dataset.c]; if (c) row.querySelectorAll('[data-f]').forEach((f) => { c[f.dataset.f] = f.value; }); });
  }

  /* ---------- site & footer ---------- */
  async function site() {
    loading(); const d = await run(() => api('site')); if (!d) return; S.site = d.site; drawSite();
  }
  function creditPrev() {
    const c = S.site; return '<div class="credit-prev"><span class="by"><img src="/img/rj-nehra.jpg" alt=""/><span>' + esc(c.creditNote) + ' <b>' + esc(c.creditName) + '</b> — ' + esc(c.creditTitle) + '</span></span></div>';
  }
  function drawSite() {
    const c = S.site;
    panel().innerHTML = '<h1>Site & footer</h1><div class="card"><h2>Paper</h2><div class="grid g2"><div><label for="s-title">Newspaper name</label><input id="s-title" type="text" value="' + esc(c.title) + '"/></div><div><label for="s-tag">Tagline</label><input id="s-tag" type="text" value="' + esc(c.tagline) + '"/></div>' +
      '<div><label for="s-wa">WhatsApp link (https://…)</label><input id="s-wa" type="url" value="' + esc(c.whatsapp) + '"/></div><div><label for="s-hl">Helpline number shown</label><input id="s-hl" type="text" value="' + esc(c.helpline) + '"/></div></div>' +
      '<div class="grid g2"><div><label for="s-lu">Learn Cyber Security link (full website)</label><input id="s-lu" type="url" value="' + esc(c.learnUrl) + '"/></div><div><label for="s-ig">Instagram link</label><input id="s-ig" type="url" value="' + esc(c.instagram) + '"/></div><div><label for="s-yt">YouTube link</label><input id="s-yt" type="url" value="' + esc(c.youtube) + '"/></div></div>' +
      '<div class="card"><h2>Photo library (free-licence photos for the newspaper)</h2><p class="mut">Photos from Wikimedia Commons (CC0, public domain, CC BY, CC BY-SA) are saved on this server and reused, so every story gets a photo. The library also grows by itself with every edition. Photos in library now: <b id="pl-n">…</b></p><button class="btn" id="pl-fill" type="button">Download more photos</button></div>' +
      '<div class="card"><h2>India jobs feed (optional)</h2><p class="mut">Free key from developer.adzuna.com (India). With it the paper lists private cyber-security jobs by post, company and city. Government notices come from public RSS feeds and need no key.</p><div class="grid g2"><div><label for="s-azid">Adzuna app id</label><input id="s-azid" type="text" value="' + esc(c.adzunaId || '') + '"/></div><div><label for="s-azk">Adzuna app key</label><input id="s-azk" type="password" value="' + esc(c.adzunaKey || '') + '"/></div></div></div>' +
      '<div class="card"><h2>Newspaper options</h2><label class="chk"><input id="s-pads" type="checkbox"' + (c.paperAds ? ' checked' : '') + '/> Show advertisements in the newspaper (when off, those places show helpful notices instead)</label><label class="chk"><input id="s-pph" type="checkbox"' + (c.paperPhoto ? ' checked' : '') + '/> Show my photo / logo badge in the newspaper (footer and Suraksha banner)</label></div>' +
      '<label for="s-pub">New issue published daily at (shown to readers)</label><input id="s-pub" type="text" value="' + esc(c.publishAt || '5:30 AM IST') + '"/>' +
      '<label for="s-an">Announcement bar (shows above the paper; empty = hidden)</label><input id="s-an" type="text" value="' + esc(c.announcement) + '"/></div>' +
      '<div class="card"><h2>Footer credit (shown in the copyright line)</h2><div class="grid g2"><div><label for="s-cn">Small line</label><input id="s-cn" type="text" value="' + esc(c.creditNote) + '"/></div><div><label for="s-cm">Name</label><input id="s-cm" type="text" value="' + esc(c.creditName) + '"/></div><div><label for="s-ct">Title</label><input id="s-ct" type="text" value="' + esc(c.creditTitle) + '"/></div></div><p class="mut">Preview (updates after Save):</p><div id="cp">' + creditPrev() + '</div></div>' +
      '<div class="card"><h2>❤ Donate button (QR for donations to improve the website)</h2><label class="chk"><input id="d-on" type="checkbox"' + (c.donateOn ? ' checked' : '') + '/> Show the Donate button at the top of the site</label>' +
      '<div class="grid g2"><div><label for="d-lbl">Button text</label><input id="d-lbl" type="text" value="' + esc(c.donateLabel) + '"/></div><div><label for="d-payee">Payee name (shown in the UPI app)</label><input id="d-payee" type="text" value="' + esc(c.donatePayee) + '"/></div>' +
      '<div><label for="d-upi">UPI ID (optional, e.g. name@bank) — with it the QR is made fresh with the amount filled in, and a "Pay with a UPI app" button appears</label><input id="d-upi" type="text" value="' + esc(c.donateUpi) + '" placeholder="name@bank"/></div>' +
      '<div><label class="chk"><input id="d-showupi" type="checkbox"' + (c.donateShowUpi ? ' checked' : '') + '/> Show the UPI ID on the public donate window (leave OFF to keep it private — the QR code and the Pay button still work)</label></div><div><label for="d-amts">Quick amounts in ₹ (comma separated, used only with a UPI ID)</label><input id="d-amts" type="text" value="' + esc((c.donateAmounts || []).join(', ')) + '"/></div></div>' +
      '<label for="d-head">Heading (empty = built-in text in English, Hindi and Hinglish)</label><input id="d-head" type="text" value="' + esc(c.donateHeading) + '"/>' +
      '<label for="d-msg">Message (empty = built-in text)</label><textarea id="d-msg" rows="2">' + esc(c.donateMessage) + '</textarea>' +
      '<label>QR picture shown when no UPI ID is set</label><div class="row"><img id="d-prev" src="' + esc(c.donateQr || '/img/donate-qr.jpg') + '" alt="QR" style="width:120px;height:120px;object-fit:contain;background:#fff;border-radius:10px;padding:4px"/>' +
      '<div><input id="d-file" type="file" accept="image/png,image/jpeg,image/webp"/><div class="row" style="margin-top:8px"><button class="btn ghost sm" id="d-up" type="button">Upload this QR</button><button class="btn ghost sm" id="d-reset" type="button">Use the default Cyber Fouji QR</button></div><p class="mut">Upload a clear picture of your UPI QR (PNG/JPG, up to about 1.4 MB). It is saved immediately.</p></div></div></div>' +
      '<div class="card"><h2>Daily edition</h2><div class="grid g2"><div><label for="s-n">Stories per edition (at least 20, up to 50)</label><input id="s-n" type="number" min="20" max="50" value="' + esc(c.stories) + '"/></div></div>' +
      '<label class="chk"><input id="s-ai" type="checkbox"' + (c.aiEnabled ? ' checked' : '') + '/> Use AI to write the stories (off = short report summaries only)</label><label class="chk"><input id="s-hi" type="checkbox"' + (c.hindi ? ' checked' : '') + '/> Write Hindi (Devanagari) and Hinglish versions of every story (shows the language switch)</label>' +
      '<label for="s-ex">Your instructions for the AI editor (tone, style…)</label><textarea id="s-ex" placeholder="Example: Use very simple words. Mention Indian laws only if the report does.">' + esc(c.extra) + '</textarea>' +
      '<label for="s-bw">Block words — stories containing any of these are never used (comma separated)</label><input id="s-bw" type="text" value="' + esc((c.blockWords || []).join(', ')) + '"/></div>' +
      '<div class="card"><h2>Cyber tips of the day</h2><p class="mut">Your tips join the daily rotation together with the built-in ones.</p><div id="tips">' + (c.tips || []).map((t, i) => tipRow(t, i)).join('') + '</div><button class="btn ghost" id="addt">+ Add tip</button></div>' +
      '<button class="btn" id="sv">Save everything</button>';
    document.getElementById('d-up').addEventListener('click', () => {
      const f = document.getElementById('d-file').files[0]; if (!f) { toast('Choose a picture first.', true); return; }
      const rd = new FileReader(); rd.onload = () => run(async () => { const r = await api('donate_qr', { image: rd.result }); S.site.donateQr = r.url; document.getElementById('d-prev').src = r.url + '?' + Date.now(); }, 'QR uploaded'); rd.readAsDataURL(f);
    });
    document.getElementById('d-reset').addEventListener('click', () => run(async () => { await api('donate_qr', { remove: true }); S.site.donateQr = ''; document.getElementById('d-prev').src = '/img/donate-qr.jpg'; }, 'Default QR restored'));
    document.getElementById('addt').addEventListener('click', () => { collectSite(); S.site.tips.push({ en: '', hi: '', tag: '' }); drawSite(); });
    document.getElementById('tips').addEventListener('click', (e) => { const b = e.target.closest('[data-rt]'); if (b) { collectSite(); S.site.tips.splice(+b.dataset.rt, 1); drawSite(); } });
    document.getElementById('sv').addEventListener('click', () => { collectSite(); run(async () => { await api('site_save', S.site); drawSite(); }, 'Saved'); });
  }
  const tipRow = (t, i) => '<div class="grid g2" data-t="' + i + '" style="grid-template-columns:2fr 2fr 1fr auto;align-items:end;margin-bottom:8px"><div><label>Tip (English)</label><textarea data-f="en" rows="2">' + esc(t.en) + '</textarea></div><div><label>Hindi / Hinglish</label><textarea data-f="hi" rows="2">' + esc(t.hi) + '</textarea></div><div><label>Topic</label><input type="text" data-f="tag" value="' + esc(t.tag || '') + '"/></div><button class="btn red sm" data-rt="' + i + '">×</button></div>';
  function collectSite() {
    const c = S.site; c.title = val('s-title'); c.tagline = val('s-tag'); c.whatsapp = val('s-wa'); c.helpline = val('s-hl'); c.announcement = val('s-an'); c.publishAt = val('s-pub'); c.adzunaId = val('s-azid'); c.adzunaKey = val('s-azk'); c.paperAds = chk('s-pads'); c.paperPhoto = chk('s-pph'); c.creditNote = val('s-cn'); c.creditName = val('s-cm'); c.creditTitle = val('s-ct');
    c.donateOn = chk('d-on'); c.donateLabel = val('d-lbl'); c.donatePayee = val('d-payee'); c.donateUpi = val('d-upi').trim(); c.donateShowUpi = chk('d-showupi'); c.donateHeading = val('d-head'); c.donateMessage = val('d-msg'); c.donateAmounts = val('d-amts').split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0);
    c.stories = Math.max(20, Math.min(50, +val('s-n') || 24)); c.learnUrl = val('s-lu').trim(); c.instagram = val('s-ig').trim(); c.youtube = val('s-yt').trim(); c.aiEnabled = chk('s-ai'); c.hindi = chk('s-hi'); c.extra = val('s-ex'); c.blockWords = val('s-bw').split(',').map((x) => x.trim()).filter(Boolean);
    document.querySelectorAll('[data-t]').forEach((row) => { const t = c.tips[+row.dataset.t]; if (t) row.querySelectorAll('[data-f]').forEach((f) => { t[f.dataset.f] = f.value; }); });
  }

  /* ---------- security & backup ---------- */
  async function sec() {
    loading(); const d = await run(() => api('log')); if (!d) return;
    panel().innerHTML = '<h1>Security & backup</h1><div id="pwbox"></div><div class="card"><h2>Backup</h2><p class="mut">A zip with all editions, settings, AI keys and the album. Do this before every website update and keep it safe — it contains private data.</p><a class="btn" href="/api/admin.php?action=backup">⬇ Download backup</a></div>' +
      '<div class="card"><h2>Sign-in and activity log</h2><table>' + d.rows.map((r) => '<tr><td>' + esc(fmt(r.t)) + '</td><td>' + esc(r.ip) + '</td><td>' + esc(r.what) + '</td></tr>').join('') + '</table></div>' +
      '<div class="card"><h2>Tips</h2><ul class="mut"><li>Use a long unique password. Failed sign-ins are logged above.</li><li>Put Cloudflare in front of the site for extra protection against bots and attacks.</li><li>Never share the /admin/ link or your backup file.</li></ul></div>';
    changePwView(false, document.getElementById('pwbox'));
  }

  start();
})();
