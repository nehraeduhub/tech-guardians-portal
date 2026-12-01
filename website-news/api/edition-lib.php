<?php
// Edition library (used by edition.php for visitors and cron.php for the Hostinger cron job).
// The daily newspaper edition: the most important (20 by default) cyber crime, security, AI and quantum stories of the day,
// rewritten by AI in newspaper style (only from the facts in the feeds, each story links to the original report).
//   GET edition.php               -> latest edition + list of past editions (the "album") + whether today's is still being prepared
//   GET edition.php?date=YYYY-MM-DD -> one edition
//   GET edition.php?make=1        -> starts today's edition in the background (throttled; the first visitor of the day does this)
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
    'crime' => 'Cyber Crime & Fraud', 'breach' => 'Ransomware & Data Breaches', 'security' => 'Cyber Security', 'ai' => 'AI & Security',
    'alert' => 'Alerts & Vulnerabilities', 'quantum' => 'Quantum Security', 'privacy' => 'Privacy & Policy', 'india' => 'India Cyber Watch',
];
function tg_ed_section(array $it): string
{
    $t = ($it['title'] ?? '') . ' ' . ($it['summary'] ?? '') . ' ' . ($it['category'] ?? '');
    if (preg_match('/quantum|qubit|\bpqc\b/i', $t)) return 'quantum';
    if (!empty($it['severity']) || preg_match('/\bCVE-\d{4}|advisory|patch tuesday|zero[- ]day/i', $t) || in_array($it['source'] ?? '', ['CISA', 'CERT-In', 'NVD', 'NCSC UK', 'Project Zero'], true)) return 'alert';
    if (preg_match('/ransom|data breach|breached|leak(?:ed)? (?:data|database)|data leak|data theft|stolen data|hacked|exfiltrat/i', $t)) return 'breach';
    if (preg_match('/fraud|scam|digital arrest|sextort|upi|\botp\b|sim[- ]swap|loan app|arrest|police|cyber ?crime|extortion|blackmail|vishing|smishing|swindl|identity theft|honey ?trap|investment/i', $t)) return 'crime';
    if (preg_match('/privacy|dpdp|gdpr|regulat|compliance|\blaw\b|\bbill\b|court|ruling|fine[sd]? |directive|policy|rbi\b|sebi|surveillance/i', $t)) return 'privacy';
    if (preg_match('/\bai\b|a\.i\.|artificial intelligence|\bllms?\b|chatgpt|openai|anthropic|deepseek|prompt injection|jailbreak|ai agents?|generative|deepfake/i', $t)) return 'ai';
    if (($it['_feed'] ?? '') === 'india') return 'india';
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
    $block = array_filter(array_map('strval', tg_site_cfg()['blockWords']));
    $seen = [];
    $rows = [];
    foreach ($items as $it) {
        $url = (string)($it['url'] ?? '');
        $title = trim((string)($it['title'] ?? ''));
        if ($title === '' || !preg_match('#^https?://#i', $url)) continue;
        if ($block && preg_match('/' . implode('|', array_map(fn($w) => preg_quote($w, '/'), $block)) . '/iu', $title . ' ' . ($it['summary'] ?? ''))) continue;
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
    $w = ['crime' => 0.2, 'breach' => 0.15, 'security' => 0.15, 'ai' => 0.15, 'alert' => 0.1, 'quantum' => 0.08, 'privacy' => 0.07, 'india' => 0.1];
    $quota = array_map(fn($x) => max(1, (int)round($total * $x)), $w);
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
You are the news editor of "The Tech Guardians Times", an Indian cyber security newspaper. You rewrite short feed items as original newspaper copy in THREE languages.
STRICT RULES:
- Use ONLY the facts given in each item (title, summary, source, section). Never invent names, numbers, dates, quotes, victims, amounts or technical details. If a detail is not given, leave it out.
- Neutral, clear newspaper tone. Plain language that a student or shopkeeper can follow. No hype, no fear-mongering.
- Do not copy sentences from the item; rewrite in your own words. Mention the source name once in the body.
- Each story gets three versions with the SAME facts:
  "en"  = English newspaper copy.
  "hi"  = simple Hindi in Devanagari script (technical words like OTP, UPI, AI, malware may stay in English).
  "hl"  = Hinglish: Hindi written in English (Roman) letters, conversational, e.g. "Is hamle mein hackers ne ...".
- Fields of each version: "headline" (max 12 words, no clickbait), "standfirst" (one sentence, max 28 words), "body" (70 to 110 words, 2 short paragraphs separated by \n\n),
  "why" (one sentence: why this matters to ordinary people in India), "action" (one or two short practical safety steps; no invented tool names).
Return ONLY a JSON array, no markdown, one object per item in the same order:
[{"i":0,"en":{"headline":"","standfirst":"","body":"","why":"","action":""},"hi":{...same fields...},"hl":{...same fields...}}]
TXT;

function tg_ed_fields($r, int $minBody): ?array
{
    if (!is_array($r)) return null;
    $body = trim(preg_replace("/\r/", '', strip_tags((string)($r['body'] ?? ''))));
    $headline = tg_ed_clean((string)($r['headline'] ?? ''), 160);
    if ($headline === '' || mb_strlen($body) < $minBody) return null;
    return ['headline' => $headline, 'standfirst' => tg_ed_clean((string)($r['standfirst'] ?? ''), 240), 'body' => mb_substr($body, 0, 1300),
        'why' => tg_ed_clean((string)($r['why'] ?? ''), 280), 'action' => tg_ed_clean((string)($r['action'] ?? ''), 280)];
}
/** Turn the model's answer into [index => ['en' => fields, 'hi' => fields|null, 'hl' => fields|null]]. Broken parts are left out. */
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
        $en = tg_ed_fields($r['en'] ?? null, 40);
        if (!$en) continue;
        $hi = tg_ed_fields($r['hi'] ?? null, 20);
        if ($hi && !preg_match('/\p{Devanagari}/u', $hi['headline'] . $hi['body'])) $hi = null;   // must really be Devanagari
        $hl = tg_ed_fields($r['hl'] ?? null, 20);
        $out[(int)$r['i']] = ['en' => $en, 'hi' => $hi, 'hl' => $hl];
    }
    return $out;
}
function tg_ed_system(): string
{
    $c = tg_site_cfg();
    $s = TG_ED_SYSTEM;
    if (!$c['hindi']) $s .= "\nWrite ONLY the \"en\" version; leave out \"hi\" and \"hl\".";
    if (trim((string)$c['extra']) !== '') $s .= "\nEditor's extra instructions (follow them, but never break the strict rules above): " . mb_substr(trim((string)$c['extra']), 0, 800);
    return $s;
}
function tg_ed_write_batch(array $stories, array $providers): array
{
    $items = [];
    foreach ($stories as $i => $s) {
        $items[] = ['i' => $i, 'section' => TG_ED_SECTIONS[$s['_sec']] ?? 'Cyber Security', 'source' => (string)($s['source'] ?? ''),
            'title' => tg_ed_clean((string)$s['title'], 220), 'summary' => tg_ed_clean((string)($s['summary'] ?? ''), 500)];
    }
    $msgs = [['role' => 'user', 'content' => "Rewrite these " . count($items) . " items:\n" . json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]];
    for ($round = 0; $round < 2; $round++) {                       // a second round after a pause helps with free-tier rate limits
        foreach ($providers as $p) {
            [$reply, $err] = tg_ai_ask($p, tg_ed_system(), $msgs, 8000);
            if ($err !== '') { error_log('edition AI ' . ($p['id'] ?? '?') . ': ' . $err); continue; }
            $parsed = tg_ed_parse($reply);
            if ($parsed) return $parsed;
        }
        if ($round === 0) sleep(20);
    }
    return [];
}

function tg_ed_build(string $date): array
{
    $picked = tg_ed_pick(tg_ed_news(), max(10, min(30, (int)tg_site_cfg()['stories'])));
    $providers = tg_ai_providers();
    $written = [];
    if ($providers && $picked) {
        foreach (array_chunk($picked, 4, true) as $chunk) {
            $got = tg_ed_write_batch($chunk, $providers);
            foreach ($got as $i => $w) $written[$i] = $w;
            sleep(2);
        }
    }
    $stories = [];
    foreach ($picked as $i => $s) {
        $w = $written[$i] ?? null;
        $summary = tg_ed_clean((string)($s['summary'] ?? ''), 600);
        $en = $w['en'] ?? null;
        $tr = [];
        if ($w && !empty($w['hi'])) $tr['hi'] = $w['hi'];
        if ($w && !empty($w['hl'])) $tr['hl'] = $w['hl'];
        $stories[] = [
            'id' => count($stories) + 1, 'section' => $s['_sec'], 'ai' => $w !== null,
            'headline' => $en['headline'] ?? tg_ed_clean((string)$s['title'], 160), 'standfirst' => $en['standfirst'] ?? '',
            'body' => $en['body'] ?? ($summary !== '' && $summary !== $s['title'] ? $summary : 'Read the full report at ' . ($s['source'] ?? 'the source') . '.'),
            'why' => $en['why'] ?? '', 'action' => $en['action'] ?? '', 'tr' => $tr,
            'source' => (string)($s['source'] ?? ''), 'url' => (string)$s['url'], 'image' => (string)($s['image'] ?? ''), 'date' => (string)($s['date'] ?? ''),
            'severity' => (string)($s['severity'] ?? ''), 'hidden' => false,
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

