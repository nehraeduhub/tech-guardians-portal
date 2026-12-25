<?php
// Admin API for /admin/ (manage the whole newspaper). Everything except me/login needs the admin session.
//   GET  me | dashboard | editions | edition&date= | ai | sources | site | log | backup
//   POST login | logout | change_password | edition_save | edition_delete | edition_make | ai_save | ai_test | sources_save | site_save | cache_clear
require_once __DIR__ . '/admin-lib.php';
require_once __DIR__ . '/edition-lib.php';

$action = (string)($_GET['action'] ?? 'me');
$isPost = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';

if ($action === 'me') tg_json(['admin' => tg_adm_is(), 'mustChange' => tg_adm_is() && tg_adm_must_change(), 'https' => tg_adm_https()]);

if ($action === 'login') {
    $b = tg_adm_post();
    tg_rate_limit('adminlogin', 8, 900);
    $ok = hash_equals(TG_ADMIN_USERNAME, strtolower(trim((string)($b['username'] ?? '')))) & password_verify((string)($b['password'] ?? ''), tg_adm_hash());
    if (!$ok) { tg_adm_log('FAILED sign-in'); usleep(random_int(600000, 1200000)); tg_error('Wrong user name or password.', 401); }
    tg_adm_start();
    session_regenerate_id(true);
    $_SESSION = ['adm' => 1, 'at' => time(), 'seen' => time(), 'fp' => tg_adm_fp(), 'csrf' => bin2hex(random_bytes(16))];
    tg_adm_log('sign-in');
    tg_json(['admin' => true, 'mustChange' => tg_adm_must_change()]);
}

tg_adm_require();
if (in_array($action, ['logout', 'change_password', 'edition_save', 'edition_delete', 'edition_make', 'ai_save', 'ai_test', 'sources_save', 'site_save', 'cache_clear', 'donate_qr', 'ads_save', 'ad_media', 'community_save', 'sub_set', 'photolib_fill'], true) && !$isPost) tg_error('POST required.', 405);
if ($isPost) $body = tg_adm_post($action === 'ad_media' ? 9000000 : 2000000);

/* ---------- account ---------- */
if ($action === 'logout') { tg_adm_log('sign-out'); $_SESSION = []; session_destroy(); tg_json(['ok' => true]); }
if ($action === 'change_password') {
    $cur = (string)($body['current'] ?? ''); $new = (string)($body['next'] ?? '');
    if (!password_verify($cur, tg_adm_hash())) tg_error('The current password is wrong.', 403);
    if (strlen($new) < 12 || !preg_match('/[a-z]/', $new) || !preg_match('/[A-Z]/', $new) || !preg_match('/\d/', $new)) tg_error('Use at least 12 characters with a small letter, a capital letter and a number.');
    if (hash_equals($cur, $new)) tg_error('Choose a different password.');
    tg_update_json('admin.json', fn($a) => ['password_hash' => password_hash($new, PASSWORD_BCRYPT, ['cost' => 12]), 'changed_at' => gmdate('c')]);
    $_SESSION['fp'] = hash('sha256', ($_SERVER['HTTP_USER_AGENT'] ?? '') . '|' . TG_ADMIN_PASSWORD_HASH);
    tg_adm_log('password changed');
    tg_json(['ok' => true]);
}
// Until the temporary password is replaced nothing else works.
if (tg_adm_must_change()) tg_error('Please choose a new password first.', 403);

/* ---------- helpers ---------- */
/** Plain SVG only: no scripts, no links, no embedded objects. Returns the cleaned SVG text, or null when it is not safe. */
function tg_adm_clean_svg(string $svg): ?string
{
    if (preg_match('/<!(DOCTYPE|ENTITY)|<\?xml-stylesheet|javascript:|data:|@import|expression\(|url\(\s*[\'"]?(?!#)/i', $svg)) return null;
    $prev = libxml_use_internal_errors(true);
    $dom = new DOMDocument(); $ok = $dom->loadXML($svg, LIBXML_NONET | LIBXML_NOBLANKS); libxml_clear_errors(); libxml_use_internal_errors($prev);
    if (!$ok || !$dom->documentElement || strtolower($dom->documentElement->localName) !== 'svg') return null;
    $bad = ['script', 'foreignobject', 'iframe', 'object', 'embed', 'audio', 'video', 'canvas', 'a', 'animate', 'set', 'animatemotion', 'animatetransform', 'image', 'use', 'link', 'meta'];
    foreach ($dom->getElementsByTagName('*') as $el) {
        if (in_array(strtolower($el->localName), $bad, true)) return null;
        foreach ($el->attributes as $at) {
            $n = strtolower($at->name); $v = (string)$at->value;
            if (strpos($n, 'on') === 0 || $n === 'href' || substr($n, -5) === ':href' || $n === 'xlink:href') return null;
            if (preg_match('/javascript:|data:|https?:/i', $v) && $n !== 'xmlns' && strpos($n, 'xmlns') !== 0) return null;
        }
    }
    return $dom->saveXML($dom->documentElement);
}

function tg_adm_clear_news_cache(): void { foreach (['news-global.json', 'news-india.json'] as $f) @unlink(TG_DATA_DIR . '/' . $f); }
function tg_adm_str($v, int $max): string { return mb_substr(trim(strip_tags((string)$v)), 0, $max); }
/** Flow diagram of a story: {title, steps[2..5]} or null. */
function tg_adm_diagram($d): ?array
{
    if (!is_array($d)) return null;
    $steps = [];
    foreach ((array)($d['steps'] ?? []) as $st) { $st = tg_adm_str(is_array($st) ? '' : $st, 80); if ($st !== '') $steps[] = $st; }
    return count($steps) >= 2 ? ['title' => tg_adm_str($d['title'] ?? '', 60), 'steps' => array_slice($steps, 0, 5)] : null;
}
/** Hindi (hi) and Hinglish (hl) versions of a story. */
function tg_adm_tr($t): array
{
    $out = [];
    foreach (['hi', 'hl'] as $l) {
        $x = is_array($t) && is_array($t[$l] ?? null) ? $t[$l] : null; if (!$x) continue;
        $f = ['headline' => tg_adm_str($x['headline'] ?? '', 200), 'standfirst' => tg_adm_str($x['standfirst'] ?? '', 300), 'body' => mb_substr(trim(preg_replace("/\r/", '', strip_tags((string)($x['body'] ?? '')))), 0, 3000), 'why' => tg_adm_str($x['why'] ?? '', 400), 'action' => tg_adm_str($x['action'] ?? '', 400), 'conclusion' => tg_adm_str($x['conclusion'] ?? '', 1200), 'diagram' => tg_adm_diagram($x['diagram'] ?? null)];
        if ($f['headline'] !== '' && $f['body'] !== '') $out[$l] = $f;
    }
    return $out;
}
/** Popularity signals shown under a story (kept when you edit it). */
function tg_adm_rank($r): ?array
{
    if (!is_array($r)) return null; $m = fn($x) => is_array($x) ? ['p' => max(0, (int)($x['p'] ?? 0)), 'c' => max(0, (int)($x['c'] ?? 0))] : null;
    return ['score' => round((float)($r['score'] ?? 0), 1), 'coverage' => max(1, (int)($r['coverage'] ?? 1)), 'sources' => array_slice(array_map(fn($x) => tg_adm_str($x, 60), (array)($r['sources'] ?? [])), 0, 8),
        'hn' => $m($r['hn'] ?? null), 'reddit' => $m($r['reddit'] ?? null), 'trend' => tg_adm_str($r['trend'] ?? '', 80), 'age' => round((float)($r['age'] ?? 0), 1),
        'refs' => array_slice(array_values(array_filter(array_map(fn($x) => is_array($x) && tg_adm_url($x['u'] ?? '') !== '' ? ['n' => tg_adm_str($x['n'] ?? '', 60), 'u' => tg_adm_url($x['u'])] : null, (array)($r['refs'] ?? [])))), 0, 5)];
}
function tg_adm_url($v): string { $v = trim((string)$v); return preg_match('#^https?://[^\s"<>]+$#i', $v) && strlen($v) <= 1000 ? $v : ''; }

/* ---------- dashboard ---------- */
if ($action === 'dashboard') {
    $idx = tg_ed_index(); $today = tg_ed_today(); $cur = tg_ed_read($today);
    $cron = json_decode((string)@file_get_contents(TG_DATA_DIR . '/cron-last.json'), true);
    $att = (int)(tg_read_json('edition-attempt.json', [])['at'] ?? 0);
    $log = [];
    foreach (array_slice(array_reverse(array_filter(explode("\n", (string)@file_get_contents(TG_DATA_DIR . '/admin-log.jsonl')))), 0, 8) as $l) { $r = json_decode($l, true); if ($r) $log[] = $r; }
    tg_json([
        'today' => $today, 'todayEdition' => $cur ? ['no' => $cur['no'], 'ai' => $cur['ai'], 'aiCount' => $cur['aiCount'] ?? 0, 'stories' => count($cur['stories']), 'generated_at' => $cur['generated_at']] : null,
        'editions' => count($idx), 'aiProviders' => count(tg_ai_providers()), 'aiEnabled' => (bool)tg_site_cfg()['aiEnabled'],
        'lastAttempt' => $att ? gmdate('c', $att) : '', 'cron' => $cron ?: null, 'cronCommand' => 'php ' . __DIR__ . '/cron.php',
        'signals' => (function () { $x = tg_read_json('signals.json', null); return is_array($x) ? ['at' => gmdate('c', (int)$x['at']), 'ok' => $x['ok'] ?? [], 'hn' => count((array)($x['hn'] ?? [])), 'reddit' => count((array)($x['reddit'] ?? [])), 'trends' => count((array)($x['trends'] ?? []))] : null; })(),
        'php' => PHP_VERSION, 'curl' => function_exists('curl_init'), 'zip' => class_exists('ZipArchive'), 'writable' => is_writable(TG_DATA_DIR), 'https' => tg_adm_https(), 'log' => $log,
    ]);
}

/* ---------- editions ---------- */
if ($action === 'editions') tg_json(['dates' => tg_ed_index(), 'today' => tg_ed_today(), 'sections' => TG_ED_SECTIONS]);
if ($action === 'edition') { $e = tg_ed_read((string)($_GET['date'] ?? '')); if (!$e) tg_error('No edition for that date.', 404); tg_json(['edition' => $e, 'sections' => TG_ED_SECTIONS]); }
if ($action === 'edition_save') {
    $in = (array)($body['edition'] ?? []); $date = (string)($in['date'] ?? '');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) tg_error('Bad date.');
    $old = tg_ed_read($date);
    $stories = []; $secs = array_keys(TG_ED_SECTIONS);
    foreach (array_slice((array)($in['stories'] ?? []), 0, 40) as $s) {
        if (!is_array($s)) continue;
        $head = tg_adm_str($s['headline'] ?? '', 200); if ($head === '') continue;
        $stories[] = [
            'id' => count($stories) + 1, 'section' => in_array($s['section'] ?? '', $secs, true) ? $s['section'] : 'security', 'ai' => !empty($s['ai']),
            'headline' => $head, 'standfirst' => tg_adm_str($s['standfirst'] ?? '', 300),
            'body' => mb_substr(trim(preg_replace("/\r/", '', strip_tags((string)($s['body'] ?? '')))), 0, 3000), 'why' => tg_adm_str($s['why'] ?? '', 400), 'action' => tg_adm_str($s['action'] ?? '', 400),
            'conclusion' => tg_adm_str($s['conclusion'] ?? '', 1200), 'diagram' => tg_adm_diagram($s['diagram'] ?? null),
            'tr' => tg_adm_tr($s['tr'] ?? []), 'source' => tg_adm_str($s['source'] ?? '', 80), 'url' => tg_adm_url($s['url'] ?? ''), 'image' => tg_adm_url($s['image'] ?? ''), 'imageCredit' => tg_adm_str($s['imageCredit'] ?? '', 120), 'inshort' => tg_adm_str($s['inshort'] ?? '', 200), 'date' => tg_adm_str($s['date'] ?? '', 60),
            'severity' => tg_adm_str($s['severity'] ?? '', 20), 'hidden' => !empty($s['hidden']), 'rank' => tg_adm_rank($s['rank'] ?? null),
        ];
    }
    if (count($stories) < 1) tg_error('An edition needs at least one story.');
    $e = ['date' => $date, 'no' => $old['no'] ?? max(1, (int)floor((strtotime("$date 00:00:00 UTC") - strtotime(TG_ED_FIRST_DAY . ' 00:00:00 UTC')) / 86400) + 1),
        'generated_at' => $old['generated_at'] ?? gmdate('c'), 'edited_at' => gmdate('c'), 'ai' => (bool)($old['ai'] ?? false) || count(array_filter($stories, fn($x) => $x['ai'])) > 0,
        'aiCount' => count(array_filter($stories, fn($x) => $x['ai'])), 'stories' => $stories];
    if (!empty($old['pack'])) $e['pack'] = $old['pack'];
    foreach (['jobs', 'photos'] as $keep) if (!empty($old[$keep])) $e[$keep] = $old[$keep];
    tg_ed_save($e); tg_adm_log("edited edition $date");
    tg_json(['ok' => true, 'edition' => $e]);
}
if ($action === 'edition_delete') {
    $date = (string)($body['date'] ?? ''); if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) tg_error('Bad date.');
    @unlink(tg_ed_dir() . "/$date.json");
    file_put_contents(tg_ed_dir() . '/index.json', json_encode(array_values(array_filter(tg_ed_index(), fn($r) => ($r['date'] ?? '') !== $date))), LOCK_EX);
    tg_adm_log("deleted edition $date"); tg_json(['ok' => true]);
}
if ($action === 'edition_make') {
    $lock = fopen(tg_data_path('edition.lock'), 'c');
    if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) tg_json(['status' => 'busy'], 409);
    tg_adm_log('rebuild of today\'s edition started');
    tg_update_json('edition-attempt.json', fn() => ['at' => time()]);
    ignore_user_abort(true); @set_time_limit(280);
    $out = json_encode(['status' => 'started']);
    http_response_code(202); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('Connection: close'); header('Content-Length: ' . strlen($out));
    echo $out; while (ob_get_level() > 0) @ob_end_flush(); flush();
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request(); elseif (function_exists('litespeed_finish_request')) litespeed_finish_request();
    try { $e = tg_ed_build(tg_ed_today()); if (count($e['stories']) >= 3) tg_ed_save($e); } catch (Throwable $t) { error_log('admin rebuild failed: ' . $t->getMessage()); }
    flock($lock, LOCK_UN); exit;
}

/* ---------- AI providers ---------- */
$PRESETS = [
    'gemini' => ['type' => 'gemini', 'baseUrl' => 'https://generativelanguage.googleapis.com/v1beta', 'model' => 'gemini-2.5-flash'], 'groq' => ['type' => 'openai', 'baseUrl' => 'https://api.groq.com/openai/v1', 'model' => 'llama-3.3-70b-versatile'],
    'openai' => ['type' => 'openai', 'baseUrl' => 'https://api.openai.com/v1'], 'anthropic' => ['type' => 'anthropic', 'baseUrl' => 'https://api.anthropic.com/v1'],
    'openrouter' => ['type' => 'openai', 'baseUrl' => 'https://openrouter.ai/api/v1'], 'mistral' => ['type' => 'openai', 'baseUrl' => 'https://api.mistral.ai/v1'], 'deepseek' => ['type' => 'openai', 'baseUrl' => 'https://api.deepseek.com'],
];
function tg_adm_ai_public(): array
{
    $c = tg_read_json('ai-config.json', []); $out = [];
    foreach ((array)($c['providers'] ?? []) as $p) {
        if (!is_array($p)) continue;
        $k = (string)($p['apiKey'] ?? '');
        $out[] = ['id' => (string)($p['id'] ?? ''), 'type' => (string)($p['type'] ?? 'openai'), 'baseUrl' => (string)($p['baseUrl'] ?? ''), 'model' => (string)($p['model'] ?? ''), 'enabled' => ($p['enabled'] ?? true) !== false, 'hasKey' => $k !== '', 'keyEnd' => $k !== '' ? substr($k, -4) : ''];
    }
    return $out;
}
if ($action === 'ai') tg_json(['providers' => tg_adm_ai_public(), 'presets' => $PRESETS]);
if ($action === 'ai_save') {
    $old = []; foreach ((array)(tg_read_json('ai-config.json', [])['providers'] ?? []) as $p) if (is_array($p)) $old[(string)($p['id'] ?? '')] = $p;
    $new = [];
    foreach (array_slice((array)($body['providers'] ?? []), 0, 6) as $i => $p) {
        if (!is_array($p)) continue;
        $id = preg_match('/^[a-z0-9_-]{1,20}$/i', (string)($p['id'] ?? '')) ? (string)$p['id'] : 'p' . ($i + 1);
        $key = trim((string)($p['apiKey'] ?? '')); if ($key === '' && isset($old[$id])) $key = (string)($old[$id]['apiKey'] ?? '');
        $base = rtrim(trim((string)($p['baseUrl'] ?? '')), '/');
        if ($base !== '' && !preg_match('#^https://[^\s]+$#i', $base)) tg_error('The provider address must start with https://');
        $new[] = ['id' => $id, 'type' => in_array($p['type'] ?? '', ['gemini', 'openai', 'anthropic'], true) ? $p['type'] : 'openai', 'baseUrl' => $base, 'model' => tg_adm_str($p['model'] ?? '', 120), 'apiKey' => mb_substr($key, 0, 300), 'enabled' => ($p['enabled'] ?? true) !== false];
    }
    tg_update_json('ai-config.json', fn() => ['providers' => $new]); tg_adm_log('AI providers saved');
    tg_json(['ok' => true, 'providers' => tg_adm_ai_public()]);
}
if ($action === 'ai_test') {
    $id = (string)($body['id'] ?? ''); $found = null;
    foreach ((array)(tg_read_json('ai-config.json', [])['providers'] ?? []) as $p) if (is_array($p) && (string)($p['id'] ?? '') === $id) $found = $p;
    if (!$found) tg_error('Save the provider first, then test it.');
    tg_rate_limit('aitest', 10, 600);
    [$reply, $err] = tg_ai_ask($found, 'Reply with one short sentence.', [['role' => 'user', 'content' => 'Say: Cyber Fouji Samachar AI desk is ready.']], 60);
    tg_json($err === '' ? ['ok' => true, 'reply' => mb_substr($reply, 0, 200)] : ['ok' => false, 'error' => mb_substr($err, 0, 300)]);
}

/* ---------- news sources ---------- */
if ($action === 'sources') {
    if (!defined('TG_NEWS_LIB')) define('TG_NEWS_LIB', true);
    $GLOBALS['tg_news_feed'] = 'global'; $GLOBALS['tg_news_want'] = 'sources'; $GLOBALS['tg_news_out'] = null;
    include __DIR__ . '/news.php';
    $cfg = tg_read_json('settings.json', [])['tg_news_sources']['value'] ?? [];
    tg_json(['builtin' => (array)$GLOBALS['tg_news_out'], 'disabled' => array_values((array)($cfg['disabled'] ?? [])), 'custom' => array_values((array)($cfg['custom'] ?? []))]);
}
if ($action === 'sources_save') {
    $disabled = array_values(array_unique(array_filter(array_map(fn($x) => mb_substr((string)$x, 0, 520), (array)($body['disabled'] ?? [])), fn($x) => preg_match('#^(global|india)\|https?://#', $x))));
    $custom = [];
    foreach (array_slice((array)($body['custom'] ?? []), 0, 40) as $c) {
        if (!is_array($c)) continue; $u = tg_adm_url($c['url'] ?? ''); if ($u === '') continue;
        $custom[] = ['feed' => ($c['feed'] ?? '') === 'india' ? 'india' : 'global', 'url' => $u, 'name' => tg_adm_str($c['name'] ?? '', 60), 'category' => tg_adm_str($c['category'] ?? '', 40), 'enabled' => ($c['enabled'] ?? true) !== false];
    }
    tg_update_json('settings.json', function ($all) use ($disabled, $custom) { $all['tg_news_sources'] = ['value' => ['disabled' => $disabled, 'custom' => $custom], 'updated_at' => gmdate('c')]; return $all; });
    tg_adm_clear_news_cache(); tg_adm_log('news sources saved');
    tg_json(['ok' => true]);
}
if ($action === 'photolib') { require_once __DIR__ . '/photolib.php'; $i = tg_lib_index(); tg_json(['count' => tg_lib_count($i), 'topics' => array_map('count', $i['topics']), 'writable' => is_writable(dirname(TG_LIB_DIR . '/x')) || is_writable(TG_LIB_DIR)]); }
if ($action === 'photolib_fill') { require_once __DIR__ . '/photolib.php'; @set_time_limit(90); $n = tg_lib_fill(30, 55); tg_adm_log('photo library +' . $n); tg_json(['added' => $n, 'count' => tg_lib_count()]); }
if ($action === 'cache_clear') { tg_adm_clear_news_cache(); tg_adm_log('news cache cleared'); tg_json(['ok' => true]); }

/* ---------- site settings ---------- */
if ($action === 'site') tg_json(['site' => tg_site_cfg(), 'defaults' => TG_SITE_DEFAULTS]);
if ($action === 'site_save') {
    $in = $body; $d = TG_SITE_DEFAULTS;
    $tips = [];
    foreach (array_slice((array)($in['tips'] ?? []), 0, 100) as $t) { if (is_array($t) && trim((string)($t['en'] ?? '')) !== '') $tips[] = ['en' => tg_adm_str($t['en'], 400), 'hi' => tg_adm_str($t['hi'] ?? '', 400), 'tag' => tg_adm_str($t['tag'] ?? '', 40)]; }
    $block = array_values(array_unique(array_filter(array_map(fn($w) => tg_adm_str($w, 40), (array)($in['blockWords'] ?? [])))));
    $upi = trim((string)($in['donateUpi'] ?? '')); if ($upi !== '' && !preg_match('/^[A-Za-z0-9._-]{2,64}@[A-Za-z0-9.-]{2,40}$/', $upi)) tg_error('The UPI id looks wrong. It should look like name@bank.');
    $amts = array_values(array_unique(array_filter(array_map('intval', array_slice((array)($in['donateAmounts'] ?? []), 0, 8)), fn($a) => $a >= 1 && $a <= 100000)));
    $links = []; foreach (['learnUrl', 'instagram', 'youtube'] as $k) { $v = trim((string)($in[$k] ?? '')); if ($v !== '' && !preg_match('#^https://[^\s"<>]+$#i', $v)) tg_error('The ' . $k . ' link must start with https://'); $links[$k] = $v; }
    $wa = trim((string)($in['whatsapp'] ?? '')); if ($wa !== '' && !preg_match('#^https://[^\s"<>]+$#i', $wa)) tg_error('The WhatsApp link must start with https://');
    $c = [
        'title' => tg_adm_str($in['title'] ?? '', 60) ?: $d['title'], 'tagline' => tg_adm_str($in['tagline'] ?? '', 140), 'announcement' => tg_adm_str($in['announcement'] ?? '', 240), 'publishAt' => tg_adm_str($in['publishAt'] ?? '', 30) ?: $d['publishAt'], 'adzunaId' => tg_adm_str($in['adzunaId'] ?? '', 40), 'adzunaKey' => tg_adm_str($in['adzunaKey'] ?? '', 80), 'paperAds' => !empty($in['paperAds']), 'paperPhoto' => !empty($in['paperPhoto']),
        'whatsapp' => $wa, 'helpline' => tg_adm_str($in['helpline'] ?? '', 20) ?: $d['helpline'], 'creditNote' => tg_adm_str($in['creditNote'] ?? '', 60), 'creditName' => tg_adm_str($in['creditName'] ?? '', 60),
        'creditTitle' => tg_adm_str($in['creditTitle'] ?? '', 80), 'stories' => max(20, min(50, (int)($in['stories'] ?? 24))), 'aiEnabled' => !empty($in['aiEnabled']), 'hindi' => !empty($in['hindi']),
        'extra' => tg_adm_str($in['extra'] ?? '', 800), 'blockWords' => $block, 'tips' => $tips,
        'learnUrl' => $links['learnUrl'], 'instagram' => $links['instagram'], 'youtube' => $links['youtube'],
        'donateOn' => !empty($in['donateOn']), 'donateLabel' => tg_adm_str($in['donateLabel'] ?? '', 20) ?: 'Donate', 'donateHeading' => tg_adm_str($in['donateHeading'] ?? '', 90),
        'donateMessage' => tg_adm_str($in['donateMessage'] ?? '', 400), 'donateShowUpi' => !empty($in['donateShowUpi']), 'donateUpi' => $upi, 'donatePayee' => tg_adm_str($in['donatePayee'] ?? '', 50) ?: 'Cyber Fouji',
        'donateQr' => tg_site_cfg()['donateQr'], 'donateAmounts' => $amts,
    ];
    file_put_contents(TG_DATA_DIR . '/site-config.json', json_encode($c, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    tg_adm_clear_news_cache(); tg_adm_log('site settings saved');
    tg_json(['ok' => true]);
}

/* ---------- donate QR picture ---------- */
if ($action === 'donate_qr') {
    $dir = dirname(__DIR__) . '/uploads';
    $c = tg_site_cfg(); $old = (string)$c['donateQr'];
    $save = function (string $url) use ($c) { $c['donateQr'] = $url; file_put_contents(TG_DATA_DIR . '/site-config.json', json_encode($c, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX); };
    if (!empty($body['remove'])) {
        if (preg_match('#^/uploads/donate-qr-\d+\.png$#', $old)) @unlink(dirname(__DIR__) . $old);
        $save(''); tg_adm_log('donate QR reset'); tg_json(['ok' => true, 'url' => '']);
    }
    if (!extension_loaded('gd')) tg_error('This server has no image library (GD). Ask Hostinger to enable it, or replace img/donate-qr.jpg by File Manager.', 501);
    if (!preg_match('#^data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$#', (string)($body['image'] ?? ''), $m)) tg_error('Choose a PNG, JPG or WEBP picture.');
    $bin = base64_decode($m[2], true); if ($bin === false || strlen($bin) > 1500000) tg_error('The picture is too big (max about 1.4 MB).');
    $img = @imagecreatefromstring($bin); if (!$img) tg_error('That file is not a valid picture.');
    $w = imagesx($img); $h = imagesy($img); if ($w < 50 || $h < 50 || $w > 4000 || $h > 4000) tg_error('The picture size is not suitable.');
    $r = min(1, 700 / max($w, $h)); if ($r < 1) { $n = imagescale($img, (int)round($w * $r), (int)round($h * $r)); if ($n) $img = $n; }
    if (!is_dir($dir)) @mkdir($dir, 0755, true); if (!is_writable($dir)) tg_error('The folder uploads/ is not writable. Set its permission to 755 or 775.', 500);
    $name = 'donate-qr-' . time() . '.png'; if (!imagepng($img, "$dir/$name", 6)) tg_error('Could not save the picture.', 500);
    if (preg_match('#^/uploads/donate-qr-\d+\.png$#', $old)) @unlink(dirname(__DIR__) . $old);
    $save('/uploads/' . $name); tg_adm_log('donate QR uploaded'); tg_json(['ok' => true, 'url' => '/uploads/' . $name]);
}


/* ---------- your own advertisements ---------- */
if ($action === 'ads') { tg_json(tg_custom_ads()); }
if ($action === 'ads_save') {
    $in = (array)($body['ads'] ?? []);
    $keep = [];
    foreach (array_slice($in, 0, 24) as $x) { if (is_array($x)) $keep[] = $x; }
    $file = ['builtin' => !empty($body['builtin']), 'ads' => $keep];
    tg_update_json('ads.json', fn($o) => $file, []);
    $clean = tg_custom_ads();
    // Remove uploaded ad files that no ad uses any more.
    $used = []; foreach ($clean['ads'] as $x) { $used[basename($x['media'])] = 1; $used[basename($x['poster'])] = 1; }
    foreach (glob(dirname(__DIR__) . '/uploads/ads-*') ?: [] as $f) { if (!isset($used[basename($f)]) && filemtime($f) < time() - 3600) @unlink($f); }
    tg_adm_log('ads saved (' . count($clean['ads']) . ')'); tg_json(['ok' => true] + $clean);
}
if ($action === 'ad_media') {
    $dir = dirname(__DIR__) . '/uploads';
    if (!is_dir($dir)) @mkdir($dir, 0755, true); if (!is_writable($dir)) tg_error('The folder uploads/ is not writable. Set its permission to 755 or 775.', 500);
    if (!preg_match('#^data:(image/(?:png|jpeg|webp|svg\+xml)|video/(?:mp4|webm));base64,([A-Za-z0-9+/=]+)$#', (string)($body['data'] ?? ''), $m)) tg_error('Choose a PNG, JPG, WEBP, SVG, MP4 or WEBM file.');
    $bin = base64_decode($m[2], true); if ($bin === false || $bin === '') tg_error('That file could not be read.');
    $mime = $m[1]; $rand = bin2hex(random_bytes(4));
    if (strpos($mime, 'video/') === 0) {
        if (strlen($bin) > 6500000) tg_error('The video is too big for the admin upload (max about 6 MB). Make it shorter, or upload it with File Manager into the uploads/ folder and type its address.');
        $ok = $mime === 'video/mp4' ? substr($bin, 4, 4) === 'ftyp' : substr($bin, 0, 4) === "\x1A\x45\xDF\xA3";
        if (!$ok) tg_error('That file is not a valid ' . ($mime === 'video/mp4' ? 'MP4' : 'WEBM') . ' video.');
        $name = 'ads-' . time() . $rand . ($mime === 'video/mp4' ? '.mp4' : '.webm'); file_put_contents("$dir/$name", $bin, LOCK_EX);
    } elseif ($mime === 'image/svg+xml') {
        if (strlen($bin) > 300000) tg_error('The SVG is too big (max about 300 KB).');
        $clean = tg_adm_clean_svg($bin); if ($clean === null) tg_error('This SVG contains scripts, links or other unsafe parts. Export a plain SVG (shapes and text only).');
        $name = 'ads-' . time() . $rand . '.svg'; file_put_contents("$dir/$name", $clean, LOCK_EX);
    } else {
        if (strlen($bin) > 1500000) tg_error('The picture is too big (max about 1.4 MB).');
        if (!extension_loaded('gd')) tg_error('This server has no image library (GD). Ask Hostinger to enable it.', 501);
        $img = @imagecreatefromstring($bin); if (!$img) tg_error('That file is not a valid picture.');
        $w = imagesx($img); $h = imagesy($img); if ($w < 40 || $h < 40 || $w > 5000 || $h > 5000) tg_error('The picture size is not suitable.');
        $r = min(1, 900 / max($w, $h)); if ($r < 1) { $n = imagescale($img, (int)round($w * $r), (int)round($h * $r)); if ($n) $img = $n; }
        $name = 'ads-' . time() . $rand . ($mime === 'image/png' ? '.png' : ($mime === 'image/webp' ? '.webp' : '.jpg'));
        $okSave = $mime === 'image/png' ? imagepng($img, "$dir/$name", 6) : ($mime === 'image/webp' && function_exists('imagewebp') ? imagewebp($img, "$dir/$name", 82) : imagejpeg($img, "$dir/$name", 84));
        if (!$okSave) tg_error('Could not save the picture.', 500);
        if ($mime === 'image/webp' && !function_exists('imagewebp')) { $name2 = preg_replace('/\.webp$/', '.jpg', $name); @rename("$dir/$name", "$dir/$name2"); $name = $name2; }
    }
    tg_adm_log('ad file uploaded'); tg_json(['ok' => true, 'url' => '/uploads/' . $name]);
}


/* ---------- community: interviews, careers & learning, reader contributions ---------- */
if ($action === 'community') {
    tg_json(['interviews' => tg_comm_interviews(), 'opps' => tg_comm_opps(), 'subs' => array_reverse(tg_comm_subs()), 'kinds' => TG_OPP_KINDS]);
}
if ($action === 'community_save') {
    // The editor sends the whole list; tg_comm_* clean every field when it is read back, so the raw lists are stored after a light check.
    $iv = array_slice(array_values(array_filter((array)($body['interviews'] ?? []), 'is_array')), 0, 200);
    $op = array_slice(array_values(array_filter((array)($body['opps'] ?? []), 'is_array')), 0, 400);
    foreach ($iv as &$x) { if (empty($x['id'])) $x['id'] = substr(bin2hex(random_bytes(4)), 0, 8); } unset($x);
    foreach ($op as &$x) { if (empty($x['id'])) $x['id'] = substr(bin2hex(random_bytes(4)), 0, 8); } unset($x);
    if (isset($body['interviews'])) tg_update_json('interviews.json', fn($o) => $iv, []);
    if (isset($body['opps'])) tg_update_json('opps.json', fn($o) => $op, []);
    tg_adm_log('community lists saved');
    tg_json(['ok' => true, 'interviews' => tg_comm_interviews(), 'opps' => tg_comm_opps()]);
}
if ($action === 'sub_set') {
    $id = preg_replace('/[^a-f0-9]/', '', (string)($body['id'] ?? '')); $st = (string)($body['status'] ?? '');
    if ($id === '' || !in_array($st, ['approved', 'rejected', 'pending', 'delete'], true)) tg_error('Bad request.');
    $edit = (array)($body['edit'] ?? []);
    tg_update_json('submissions.json', function ($all) use ($id, $st, $edit) {
        $all = is_array($all) ? array_values(array_filter($all, 'is_array')) : []; $out = [];
        foreach ($all as $s) {
            if (($s['id'] ?? '') !== $id) { $out[] = $s; continue; }
            if ($st === 'delete') continue;
            if (isset($edit['title'])) $s['title'] = tg_comm_str($edit['title'], 140) ?: $s['title'];
            if (isset($edit['body'])) $s['body'] = tg_comm_text($edit['body'], 6000) ?: $s['body'];
            if (isset($edit['name'])) $s['name'] = tg_comm_str($edit['name'], 80) ?: $s['name'];
            if (isset($edit['org'])) $s['org'] = tg_comm_str($edit['org'], 120);
            $s['status'] = $st; if ($st === 'approved' && empty($s['published'])) $s['published'] = tg_comm_today();
            $out[] = $s;
        }
        return $out;
    }, []);
    tg_adm_log('contribution ' . $id . ' -> ' . $st);
    tg_json(['ok' => true, 'subs' => array_reverse(tg_comm_subs())]);
}

/* ---------- log and backup ---------- */
if ($action === 'log') {
    $rows = [];
    foreach (array_slice(array_reverse(array_filter(explode("\n", (string)@file_get_contents(TG_DATA_DIR . '/admin-log.jsonl')))), 0, 200) as $l) { $r = json_decode($l, true); if ($r) $rows[] = $r; }
    tg_json(['rows' => $rows]);
}
if ($action === 'backup') {
    if (!class_exists('ZipArchive')) tg_error('This server cannot make zip files. Download api/data with the File Manager instead.', 501);
    tg_rate_limit('backup', 10, 3600);
    $tmp = tempnam(sys_get_temp_dir(), 'tgn'); $zip = new ZipArchive();
    if ($zip->open($tmp, ZipArchive::OVERWRITE) !== true) tg_error('Could not create the backup.', 500);
    $root = realpath(TG_DATA_DIR);
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS)) as $f) {
        if (!$f->isFile() || $f->isLink()) continue;
        $rel = str_replace('\\', '/', substr($f->getPathname(), strlen($root) + 1));
        if (preg_match('#^(sessions/|news-img/|rate-|news-global|news-india|edition\.lock)#', $rel) || $f->getSize() > 20000000) continue;
        $zip->addFile($f->getPathname(), 'api/data/' . $rel);
    }
    $zip->close(); tg_adm_log('data backup downloaded');
    header('Content-Type: application/zip'); header('Content-Disposition: attachment; filename="times-backup-' . gmdate('Y-m-d-His') . '.zip"'); header('Content-Length: ' . filesize($tmp)); header('Cache-Control: no-store');
    readfile($tmp); @unlink($tmp); exit;
}
tg_error('Unknown action.', 404);
