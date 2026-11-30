<?php
// The daily newspaper edition: the 20 most important cyber crime, security, AI and quantum stories of the day,
// rewritten by AI in newspaper style (only from the facts in the feeds, each story links to the original report).
//   GET edition.php               -> latest edition + list of past editions (the "album") + whether today's is still being prepared
//   GET edition.php?date=YYYY-MM-DD -> one edition
//   GET edition.php?make=1        -> starts today's edition in the background (throttled; the first visitor of the day does this)
//   GET edition.php?make=1&key=SECRET[&force=1] -> same, for a Hostinger cron job (SECRET = TG_CRON_KEY in config.php)
// Editions are stored in api/data/editions/. Without an AI key the paper is still published, using the feed summaries.
require_once __DIR__ . '/lib.php';
require_once __DIR__ . '/ai-lib.php';

const TG_ED_FIRST_DAY = '2026-12-01';   // Volume 1, Number 1
const TG_ED_KEEP_DAYS = 365;

function tg_ed_today(): string { return gmdate('Y-m-d', time() + 19800); } // India time
function tg_ed_dir(): string
{
    $d = TG_DATA_DIR . '/editions';
    if (!is_dir($d)) @mkdir($d, 0750, true);
    return $d;
}
function tg_ed_read(string $date): ?array
{
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) return null;
    $f = tg_ed_dir() . "/$date.json";
    if (!is_file($f)) return null;
    $e = json_decode((string)file_get_contents($f), true);
    return is_array($e) ? $e : null;
}
function tg_ed_index(): array
{
    $i = json_decode((string)@file_get_contents(tg_ed_dir() . '/index.json'), true);
    return is_array($i) ? $i : [];
}

/* ---------- choosing the stories ---------- */
const TG_ED_SECTIONS = [
    'crime' => 'Cyber Crime & Fraud', 'security' => 'Cyber Security', 'ai' => 'AI & Security', 'quantum' => 'Quantum Security', 'alert' => 'Alerts & Vulnerabilities',
];
function tg_ed_section(array $it): string
{
    $t = ($it['title'] ?? '') . ' ' . ($it['summary'] ?? '') . ' ' . ($it['category'] ?? '');
    if (preg_match('/quantum|qubit|\bpqc\b/i', $t)) return 'quantum';
    if (!empty($it['severity']) || preg_match('/\bCVE-\d{4}|advisory|patch tuesday|zero[- ]day/i', $t) || in_array($it['source'] ?? '', ['CISA', 'CERT-In', 'NVD', 'NCSC UK', 'Project Zero'], true)) return 'alert';
    if (preg_match('/fraud|scam|digital arrest|sextort|upi|\botp\b|sim[- ]swap|loan app|arrest|police|cyber ?crime|extortion|blackmail|vishing|smishing|swindl|identity theft|honey ?trap|investment/i', $t)) return 'crime';
    if (preg_match('/\bai\b|a\.i\.|artificial intelligence|\bllms?\b|chatgpt|openai|anthropic|deepseek|prompt injection|jailbreak|ai agents?|generative|deepfake/i', $t)) return 'ai';
    return 'security';
}
function tg_ed_news(): array
{
    if (!defined('TG_NEWS_LIB')) define('TG_NEWS_LIB', true);
    $all = [];
    foreach (['global', 'india'] as $f) {
        $GLOBALS['tg_news_feed'] = $f;
        $GLOBALS['tg_news_out'] = null;
        include __DIR__ . '/news.php';
        foreach ((array)($GLOBALS['tg_news_out']['items'] ?? []) as $it) { $it['_feed'] = $f; $all[] = $it; }
    }
    return $all;
}
/** The 20 stories: newest first, balanced between sections, no repeats. */
function tg_ed_pick(array $items, int $total = 20): array
{
    $seen = [];
    $rows = [];
    foreach ($items as $it) {
        $url = (string)($it['url'] ?? '');
        $title = trim((string)($it['title'] ?? ''));
        if ($title === '' || !preg_match('#^https?://#i', $url)) continue;
        $k = mb_substr(mb_strtolower(preg_replace('/\W+/u', ' ', $title)), 0, 70);
        if (isset($seen[$k])) continue;
        $seen[$k] = true;
        $it['_t'] = strtotime((string)($it['date'] ?? '')) ?: 0;
        $it['_sec'] = tg_ed_section($it);
        $rows[] = $it;
    }
    usort($rows, fn($a, $b) => $b['_t'] <=> $a['_t']);
    // Prefer the last 48 hours when there are enough stories.
    $fresh = array_values(array_filter($rows, fn($r) => $r['_t'] > time() - 172800));
    if (count($fresh) >= $total) $rows = $fresh;
    $quota = ['crime' => 6, 'security' => 6, 'ai' => 4, 'alert' => 2, 'quantum' => 2];
    $picked = [];
    $used = [];
    foreach ($rows as $i => $r) {
        if (($quota[$r['_sec']] ?? 0) > 0) { $picked[] = $r; $quota[$r['_sec']]--; $used[$i] = true; }
        if (count($picked) >= $total) break;
    }
    foreach ($rows as $i => $r) { // top up from what is left
        if (count($picked) >= $total) break;
        if (!isset($used[$i])) { $picked[] = $r; $used[$i] = true; }
    }
    // The lead story: the newest one that has a picture.
    usort($picked, fn($a, $b) => $b['_t'] <=> $a['_t']);
    foreach ($picked as $i => $r) {
        if (!empty($r['image'])) { array_splice($picked, $i, 1); array_unshift($picked, $r); break; }
    }
    return $picked;
}

/* ---------- AI rewriting ---------- */
function tg_ed_clean(string $s, int $max): string
{
    $s = trim(preg_replace('/\s+/u', ' ', strip_tags(html_entity_decode($s, ENT_QUOTES | ENT_HTML5, 'UTF-8'))));
    return mb_strlen($s) > $max ? rtrim(mb_substr($s, 0, $max - 1)) . '…' : $s;
}
const TG_ED_SYSTEM = <<<TXT
You are the news editor of "The Tech Guardians Times", an Indian cyber security newspaper. You rewrite short feed items as original newspaper copy.
STRICT RULES:
- Use ONLY the facts given in each item (title, summary, source, section). Never invent names, numbers, dates, quotes, victims, amounts or technical details. If a detail is not given, leave it out.
- Neutral, clear newspaper tone. Plain English that a student or shopkeeper can follow. No hype, no fear-mongering.
- Do not copy sentences from the item; rewrite in your own words. Mention the source name once in the body ("according to <source>" or similar).
- "headline": max 12 words, no clickbait. "hindi": the same headline in simple Hindi (Devanagari), technical words like UPI/OTP/AI may stay in English.
- "standfirst": one sentence (max 28 words) that sums up the story.
- "body": 70 to 110 words, 2 short paragraphs separated by \n\n.
- "why": one sentence on why this matters to ordinary people or organisations in India.
- "action": one or two short practical safety steps the reader can take (no invented tool names).
Return ONLY a JSON array, no markdown, one object per item in the same order: [{"i":0,"headline":"","hindi":"","standfirst":"","body":"","why":"","action":""}]
TXT;

/** Turn the model's answer into [index => fields]. Unknown or broken parts are simply left out. */
function tg_ed_parse(string $text): array
{
    $a = strpos($text, '[');
    $b = strrpos($text, ']');
    if ($a === false || $b === false || $b <= $a) return [];
    $rows = json_decode(substr($text, $a, $b - $a + 1), true);
    if (!is_array($rows)) return [];
    $out = [];
    foreach ($rows as $r) {
        if (!is_array($r) || !isset($r['i']) || !is_numeric($r['i'])) continue;
        $body = trim(preg_replace("/\r/", '', strip_tags((string)($r['body'] ?? ''))));
        $headline = tg_ed_clean((string)($r['headline'] ?? ''), 140);
        if ($headline === '' || mb_strlen($body) < 40) continue;
        $out[(int)$r['i']] = [
            'headline' => $headline, 'hindi' => tg_ed_clean((string)($r['hindi'] ?? ''), 160), 'standfirst' => tg_ed_clean((string)($r['standfirst'] ?? ''), 220),
            'body' => mb_substr($body, 0, 1100), 'why' => tg_ed_clean((string)($r['why'] ?? ''), 260), 'action' => tg_ed_clean((string)($r['action'] ?? ''), 260),
        ];
    }
    return $out;
}
function tg_ed_write_batch(array $stories, array $providers): array
{
    $items = [];
    foreach ($stories as $i => $s) {
        $items[] = ['i' => $i, 'section' => TG_ED_SECTIONS[$s['_sec']] ?? 'Cyber Security', 'source' => (string)($s['source'] ?? ''),
            'title' => tg_ed_clean((string)$s['title'], 220), 'summary' => tg_ed_clean((string)($s['summary'] ?? ''), 500)];
    }
    $msgs = [['role' => 'user', 'content' => "Rewrite these " . count($items) . " items:\n" . json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]];
    foreach ($providers as $p) {
        [$reply, $err] = tg_ai_ask($p, TG_ED_SYSTEM, $msgs, 4500);
        if ($err !== '') { error_log('edition AI ' . ($p['id'] ?? '?') . ': ' . $err); continue; }
        $parsed = tg_ed_parse($reply);
        if ($parsed) return $parsed;
    }
    return [];
}

function tg_ed_build(string $date): array
{
    $picked = tg_ed_pick(tg_ed_news());
    $providers = tg_ai_providers();
    $written = [];
    if ($providers && $picked) {
        foreach (array_chunk($picked, 5, true) as $chunk) {
            $got = tg_ed_write_batch($chunk, $providers);
            foreach ($got as $i => $w) $written[$i] = $w;
        }
    }
    $stories = [];
    foreach ($picked as $i => $s) {
        $w = $written[$i] ?? null;
        $summary = tg_ed_clean((string)($s['summary'] ?? ''), 600);
        $stories[] = [
            'id' => count($stories) + 1, 'section' => $s['_sec'], 'ai' => $w !== null,
            'headline' => $w['headline'] ?? tg_ed_clean((string)$s['title'], 160), 'hindi' => $w['hindi'] ?? '', 'standfirst' => $w['standfirst'] ?? '',
            'body' => $w['body'] ?? ($summary !== '' && $summary !== $s['title'] ? $summary : 'Read the full report at ' . ($s['source'] ?? 'the source') . '.'),
            'why' => $w['why'] ?? '', 'action' => $w['action'] ?? '',
            'source' => (string)($s['source'] ?? ''), 'url' => (string)$s['url'], 'image' => (string)($s['image'] ?? ''), 'date' => (string)($s['date'] ?? ''),
            'severity' => (string)($s['severity'] ?? ''),
        ];
    }
    $no = max(1, (int)floor((strtotime($date . ' 00:00:00 UTC') - strtotime(TG_ED_FIRST_DAY . ' 00:00:00 UTC')) / 86400) + 1);
    return ['date' => $date, 'no' => $no, 'generated_at' => gmdate('c'), 'ai' => count($written) > 0, 'aiCount' => count($written), 'stories' => $stories];
}
function tg_ed_save(array $e): void
{
    $dir = tg_ed_dir();
    file_put_contents("$dir/{$e['date']}.json", json_encode($e, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    $idx = array_values(array_filter(tg_ed_index(), fn($r) => ($r['date'] ?? '') !== $e['date']));
    $lead = $e['stories'][0] ?? [];
    array_unshift($idx, ['date' => $e['date'], 'no' => $e['no'], 'count' => count($e['stories']), 'ai' => $e['ai'], 'lead' => ['headline' => $lead['headline'] ?? '', 'image' => $lead['image'] ?? '', 'url' => $lead['url'] ?? '']]);
    usort($idx, fn($a, $b) => strcmp($b['date'], $a['date']));
    file_put_contents("$dir/index.json", json_encode(array_slice($idx, 0, TG_ED_KEEP_DAYS)), LOCK_EX);
    foreach (array_slice($idx, TG_ED_KEEP_DAYS) as $old) @unlink("$dir/{$old['date']}.json");
}

/* ---------- requests ---------- */
$today = tg_ed_today();
$isCron = defined('TG_CRON_KEY') && TG_CRON_KEY !== '' && hash_equals((string)TG_CRON_KEY, (string)($_GET['key'] ?? ''));

if (isset($_GET['make'])) {
    $cur = tg_ed_read($today);
    $force = $isCron && !empty($_GET['force']);
    $canUpgrade = $cur && !$cur['ai'] && tg_ai_providers();   // the paper went out without AI text and a key is available now
    if ($cur && !$canUpgrade && !$force) tg_json(['status' => 'ready']);
    if (!$isCron) tg_rate_limit('edmake', 6, 3600);
    $attemptFile = 'edition-attempt.json';
    $last = (int)(tg_read_json($attemptFile, [])['at'] ?? 0);
    if (!$isCron && time() - $last < ($cur ? 1800 : 300)) tg_json(['status' => 'wait']);
    $lock = fopen(tg_data_path('edition.lock'), 'c');
    if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) tg_json(['status' => 'busy']);
    tg_update_json($attemptFile, fn() => ['at' => time()]);
    // Answer the visitor now; keep working in the background.
    ignore_user_abort(true);
    @set_time_limit(280);
    $body = json_encode(['status' => 'started']);
    http_response_code(202);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('Connection: close');
    header('Content-Length: ' . strlen($body));
    echo $body;
    while (ob_get_level() > 0) @ob_end_flush();
    flush();
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
    elseif (function_exists('litespeed_finish_request')) litespeed_finish_request();
    try {
        $e = tg_ed_build($today);
        if (count($e['stories']) >= 3 && (!$cur || $e['ai'] || $force)) tg_ed_save($e);
    } catch (Throwable $t) {
        error_log('edition build failed: ' . $t->getMessage());
    }
    flock($lock, LOCK_UN);
    exit;
}

if (!empty($_GET['list'])) tg_json(['dates' => tg_ed_index(), 'today' => $today]);

$date = (string)($_GET['date'] ?? '');
if ($date !== '') {
    $e = tg_ed_read($date);
    if (!$e) tg_error('No edition for that date.', 404);
    tg_json(['edition' => $e]);
}

$idx = tg_ed_index();
$latest = $idx ? tg_ed_read($idx[0]['date']) : null;
tg_json([
    'edition' => $latest, 'today' => $today, 'dates' => $idx,
    'pending' => !$latest || $latest['date'] !== $today || (!$latest['ai'] && count(tg_ai_providers()) > 0),
    'aiReady' => count(tg_ai_providers()) > 0,
]);
