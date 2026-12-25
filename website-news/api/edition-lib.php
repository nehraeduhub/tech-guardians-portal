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
require_once __DIR__ . '/rank-lib.php';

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
/** The stories of the day, MOST POPULAR FIRST (see rank-lib.php for the signals), with a cap per section so one topic cannot take every place. */
function tg_ed_pick(array $items, int $total = 20, array $recent = []): array
{
    $block = array_filter(array_map('strval', tg_site_cfg()['blockWords']));
    $rows = [];
    foreach ($items as $it) {
        $url = (string)($it['url'] ?? ''); $title = trim((string)($it['title'] ?? ''));
        if ($title === '' || !preg_match('#^https?://#i', $url)) continue;
        if ($block && preg_match('/' . implode('|', array_map(fn($w) => preg_quote($w, '/'), $block)) . '/iu', $title . ' ' . ($it['summary'] ?? ''))) continue;
        $rows[] = $it;
    }
    // Stories older than 4 days are only used when there are not enough newer ones.
    $fresh = array_values(array_filter($rows, fn($r) => (strtotime((string)($r['date'] ?? '')) ?: time()) > time() - 4 * 86400));
    if (count($fresh) >= $total) $rows = $fresh;
    try { $sig = tg_signals(); } catch (Throwable $e) { $sig = []; }
    $ranked = tg_rank_items($rows, is_array($sig) ? $sig : []);
    foreach ($ranked as &$r) $r['_sec'] = tg_ed_section($r);
    unset($r);
    // ONE story once: drop repeats of the same event, and stories already printed in the last few days (kept as a last resort).
    $uniq = []; $seenUrl = []; $seenTok = []; $old = [];
    $recentUrl = array_flip((array)($recent['urls'] ?? [])); $recentTok = (array)($recent['tokens'] ?? []);
    foreach ($ranked as $r) {
        $u = strtolower(preg_replace('#^https?://(www\.)?#i', '', strtok((string)$r['url'], '?#')));
        $tok = tg_ed_tokens((string)$r['title']);
        if (isset($seenUrl[$u])) continue;
        $was = isset($recentUrl[$u]);
        if (!$was) foreach ($recentTok as $t) if (tg_ed_sim($tok, $t) >= 0.6) { $was = true; break; }
        if ($was) { $old[] = $r; continue; }
        $dup = false;
        foreach ($seenTok as $t) if (tg_ed_sim($tok, $t) >= 0.5) { $dup = true; break; }
        if ($dup) continue;
        $seenUrl[$u] = 1; $seenTok[] = $tok; $uniq[] = $r;
    }
    if (count($uniq) < $total) foreach ($old as $r) { if (count($uniq) >= $total) break; $uniq[] = $r; }
    $ranked = $uniq;
    $cap = max(2, (int)ceil($total * 0.35)); $count = []; $picked = []; $left = [];
    foreach ($ranked as $r) {
        if (count($picked) >= $total) break;
        if (($count[$r['_sec']] ?? 0) < $cap) { $picked[] = $r; $count[$r['_sec']] = ($count[$r['_sec']] ?? 0) + 1; } else $left[] = $r;
    }
    foreach ($left as $r) { if (count($picked) >= $total) break; $picked[] = $r; }
    usort($picked, fn($a, $b) => $b['_rank']['score'] <=> $a['_rank']['score']);   // final order: most popular first
    return $picked;
}

/** Significant lower-case words of a headline (for spotting the same story twice). */
function tg_ed_tokens(string $t): array
{
    $t = mb_strtolower(preg_replace('/[^\p{L}\p{N} ]+/u', ' ', $t));
    $stop = ['the','a','an','of','to','in','on','for','and','or','with','by','as','at','is','are','from','after','over','new','how','what','why','says','said','its','this','that','be','has','have'];
    $w = array_filter(preg_split('/\s+/u', $t), fn($x) => mb_strlen($x) > 2 && !in_array($x, $stop, true));
    return array_values(array_unique($w));
}
function tg_ed_sim(array $a, array $b): float
{
    if (!$a || !$b) return 0.0;
    $i = count(array_intersect($a, $b)); $u = count(array_unique(array_merge($a, $b)));
    return $u ? $i / $u : 0.0;
}
/** Read the real article (public pages only) so the AI can write a full page: returns ['text' => ..., 'image' => ...]. */
function tg_ed_article(string $url): array
{
    $out = ['text' => '', 'image' => ''];
    if (!preg_match('#^https?://#i', $url) || !tg_public_url($url)) return $out;
    if (preg_match('#^https?://(news\.google\.com|www\.google\.com)/#i', $url)) return $out;   // an aggregator page has no original photo
    $ch = curl_init($url);
    tg_curl_pin($ch, $url);
    $body = ''; $max = 700000;
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => false, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 12,
        CURLOPT_ENCODING => '', CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
        CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; CyberFoujiTimesBot/1.0)', CURLOPT_HTTPHEADER => ['Accept: text/html,application/xhtml+xml'],
        CURLOPT_WRITEFUNCTION => function ($c, $chunk) use (&$body, $max) { $body .= $chunk; return strlen($body) > $max ? 0 : strlen($chunk); },
    ]);
    curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $final = (string)curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);
    curl_close($ch);
    if ($code !== 200 || $body === '') return $out;
    if (preg_match('/<meta[^>]+(?:property|name)=["\']og:image(?::secure_url)?["\'][^>]*content=["\']([^"\']+)["\']/i', $body, $m)
        || preg_match('/<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']og:image["\']/i', $body, $m)
        || preg_match('/<meta[^>]+(?:property|name)=["\']twitter:image(?::src)?["\'][^>]*content=["\']([^"\']+)["\']/i', $body, $m)) {
        $img = trim(html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        if (strpos($img, '//') === 0) $img = 'https:' . $img;
        if (preg_match('#^https?://#i', $img) && strlen($img) < 1500) $out['image'] = $img;
    }
    $h = preg_replace('#<(script|style|nav|header|footer|aside|form|noscript|svg|iframe)\b.*?</\1>#is', ' ', $body);
    if (preg_match('#<article\b.*?</article>#is', $h, $m)) $h = $m[0];
    if ($out['image'] === '') {                                                   // no share picture: first big picture inside the article
        if (preg_match('/<link[^>]+rel=["\']image_src["\'][^>]*href=["\']([^"\']+)["\']/i', $body, $m) && preg_match('#^https?://#i', $m[1])) $out['image'] = $m[1];
        elseif (preg_match_all('/<img\b[^>]*>/i', $h, $imgs)) foreach ($imgs[0] as $tag) {
            if (!preg_match('/\s(?:data-src|data-lazy-src|src)=["\']([^"\']+)["\']/i', $tag, $m2) || !preg_match('#^https?://#i', $m2[1])) continue;
            if (preg_match('/logo|icon|avatar|sprite|pixel|blank|1x1|ads?[\/_-]|\.svg|\.gif/i', $m2[1])) continue;
            if (preg_match('/\swidth=["\']?(\d+)/i', $tag, $w) && (int)$w[1] < 300) continue;
            $out['image'] = $m2[1]; break;
        }
    }
    preg_match_all('#<p\b[^>]*>(.*?)</p>#is', $h, $mm);
    $paras = [];
    foreach ($mm[1] as $p) {
        $t = tg_ed_clean($p, 700);
        if (mb_strlen($t) < 60 || preg_match('/cookie|subscribe|newsletter|sign up|all rights reserved|privacy policy/i', $t)) continue;
        $paras[] = $t;
    }
    $out['text'] = mb_substr(implode("\n", array_slice($paras, 0, 12)), 0, 2600);
    return $out;
}

/** URLs, headline words and daily-box names of the last few editions, so today's paper does not repeat them. */
function tg_ed_recent(string $date, int $days = 4): array
{
    $urls = []; $tokens = []; $names = [];
    foreach (array_slice(array_filter(tg_ed_index(), fn($r) => ($r['date'] ?? '') < $date), 0, $days) as $row) {
        $e = tg_ed_read((string)$row['date']); if (!$e) continue;
        foreach ((array)($e['stories'] ?? []) as $st) {
            $urls[] = strtolower(preg_replace('#^https?://(www\.)?#i', '', strtok((string)($st['url'] ?? ''), '?#')));
            $tokens[] = tg_ed_tokens((string)($st['headline'] ?? ''));
        }
        $p = (array)($e['pack'] ?? []);
        foreach (['tip' => 'en', 'mobile' => 'en', 'scam' => 'en', 'quiz' => 'qEn'] as $k => $f) if (!empty($p[$k][$f])) $names[] = mb_substr((string)$p[$k][$f], 0, 60);
    }
    return ['urls' => $urls, 'tokens' => $tokens, 'names' => $names];
}
const TG_ED_PACK_SYSTEM = <<<TXT
You write the daily "Suraksha Page" (digital safety page) of an Indian cyber security newspaper, in Hindi (Devanagari) and English. Make it FRESH: never repeat anything in the "avoid" list.
Rules: practical, true, India-specific advice a student or shopkeeper can follow. Mention only real, well-known phone settings and apps (Android, iPhone, WhatsApp, Google, UPI). No invented statistics, no real person or company names in stories. The case study is an illustrative example, not a real report.
Return ONLY one JSON object, no markdown:
{"tip":{"en":"max 28 words","hi":"max 40 words"},
 "mobile":{"en":"setting name","hi":"setting name in Hindi","path":"Settings > ... > ...","whyHi":"1-2 short Hindi sentences","whyEn":"1 short sentence"},
 "scam":{"en":"scam name","hi":"scam name in Hindi","flags":[["red flag EN","red flag HI"],["..",".."],["..",".."]]},
 "case":{"hi":"60-80 word illustrative story in Hindi where an ordinary person spots a scam and saves money","en":"the same story in English, 60-80 words","mHi":"one-line moral in Hindi","mEn":"one-line moral in English"},
 "family":{"who":"seniors|women|students","hi":"one tip in Hindi, max 35 words","en":"same tip in English, max 30 words"},
 "quiz":{"qHi":"spot the fake question in Hindi","qEn":"same in English","aHi":"short answer in Hindi","aEn":"short answer in English"},
 "explainer":{"tEn":"title of a 5-minute explainer on ONE cyber concept (e.g. how SIM swap works)","tHi":"same in Hindi","en":"110 to 150 words, plain language, general knowledge only, no invented statistics","hi":"same explainer in Hindi"},
 "myth":{"mEn":"a common myth about online safety","mHi":"same in Hindi","fEn":"the fact, one or two sentences","fHi":"same in Hindi"},
 "checklist":{"tEn":"checklist title, e.g. Before you install any app","tHi":"same in Hindi","items":[["step EN","step HI"],["..",".."],["..",".."],["..",".."],["..",".."]]},
 "word":{"term":"one cyber word","en":"plain meaning in max 25 words","hi":"same in Hindi"},
 "dosdonts":{"dos":[["do EN, max 14 words","do HI"],["..",".."],["..",".."],["..",".."],["..",".."]],"donts":[["don't EN, max 14 words","don't HI"],["..",".."],["..",".."],["..",".."],["..",".."]]},
 "notice":{"tEn":"PUBLIC SAFETY NOTICE: one topic of today (e.g. festival-season shopping scams)","tHi":"same in Hindi","items":[["notice line EN, max 24 words","HI"],["..",".."],["..",".."],["..",".."]]}}
Every day the tip, scam, explainer, myth, checklist, word, do's and don'ts and the notice must be about DIFFERENT topics than anything in the avoid list.
TXT;
function tg_ed_pack_ok($p): ?array
{
    if (!is_array($p)) return null;
    $s = fn($v, $m) => tg_ed_clean(is_scalar($v) ? (string)$v : '', $m);
    $hiOk = fn($t) => (bool)preg_match('/\p{Devanagari}/u', $t);
    $out = [];
    $t = $p['tip'] ?? null; if (is_array($t) && ($a = $s($t['en'] ?? '', 260)) !== '' && $hiOk($b = $s($t['hi'] ?? '', 360))) $out['tip'] = ['en' => $a, 'hi' => $b];
    $m = $p['mobile'] ?? null; if (is_array($m) && ($a = $s($m['en'] ?? '', 80)) !== '' && $hiOk($b = $s($m['hi'] ?? '', 90)) && stripos((string)($m['path'] ?? ''), '>') !== false && $hiOk($w = $s($m['whyHi'] ?? '', 300)))
        $out['mobile'] = ['en' => $a, 'hi' => $b, 'path' => $s($m['path'], 160), 'whyHi' => $w, 'whyEn' => $s($m['whyEn'] ?? '', 220)];
    $c = $p['scam'] ?? null; if (is_array($c) && ($a = $s($c['en'] ?? '', 80)) !== '' && $hiOk($b = $s($c['hi'] ?? '', 90)) && is_array($c['flags'] ?? null) && count($c['flags']) >= 3) {
        $fl = []; foreach (array_slice($c['flags'], 0, 3) as $f) { if (!is_array($f) || count($f) < 2) { $fl = []; break; } $fl[] = [$s($f[0], 120), $s($f[1], 140)]; }
        if (count($fl) === 3) $out['scam'] = ['en' => $a, 'hi' => $b, 'flags' => $fl];
    }
    $c = $p['case'] ?? null; if (is_array($c) && $hiOk($a = $s($c['hi'] ?? '', 700)) && mb_strlen($a) > 60) $out['case'] = ['hi' => $a, 'en' => $s($c['en'] ?? '', 700), 'mHi' => $s($c['mHi'] ?? '', 160), 'mEn' => $s($c['mEn'] ?? '', 160)];
    $c = $p['family'] ?? null; if (is_array($c) && $hiOk($a = $s($c['hi'] ?? '', 300)) && ($b = $s($c['en'] ?? '', 260)) !== '') $out['family'] = ['who' => in_array($c['who'] ?? '', ['seniors', 'women', 'students'], true) ? $c['who'] : 'seniors', 'hi' => $a, 'en' => $b];
    $c = $p['quiz'] ?? null; if (is_array($c) && $hiOk($a = $s($c['qHi'] ?? '', 260)) && ($b = $s($c['qEn'] ?? '', 240)) !== '' && ($d = $s($c['aEn'] ?? '', 200)) !== '') $out['quiz'] = ['qHi' => $a, 'qEn' => $b, 'aHi' => $s($c['aHi'] ?? '', 200), 'aEn' => $d];
    $c = $p['explainer'] ?? null; if (is_array($c) && ($a = $s($c['en'] ?? '', 1100)) !== '' && mb_strlen($a) > 200 && $hiOk($b = $s($c['hi'] ?? '', 1500))) $out['explainer'] = ['tEn' => $s($c['tEn'] ?? '', 90), 'tHi' => $s($c['tHi'] ?? '', 110), 'en' => $a, 'hi' => $b];
    $c = $p['myth'] ?? null; if (is_array($c) && ($a = $s($c['mEn'] ?? '', 200)) !== '' && ($b = $s($c['fEn'] ?? '', 320)) !== '' && $hiOk($d = $s($c['mHi'] ?? '', 260)) && $hiOk($e = $s($c['fHi'] ?? '', 420))) $out['myth'] = ['mEn' => $a, 'fEn' => $b, 'mHi' => $d, 'fHi' => $e];
    $c = $p['checklist'] ?? null; if (is_array($c) && is_array($c['items'] ?? null) && count($c['items']) >= 4 && $hiOk($t = $s($c['tHi'] ?? '', 110))) { $it = []; foreach (array_slice($c['items'], 0, 6) as $x) { if (is_array($x) && count($x) >= 2) $it[] = [$s($x[0], 130), $s($x[1], 170)]; } if (count($it) >= 4) $out['checklist'] = ['tEn' => $s($c['tEn'] ?? '', 90), 'tHi' => $t, 'items' => $it]; }
    $c = $p['word'] ?? null; if (is_array($c) && ($a = $s($c['term'] ?? '', 40)) !== '' && ($b = $s($c['en'] ?? '', 200)) !== '' && $hiOk($d = $s($c['hi'] ?? '', 260))) $out['word'] = ['term' => $a, 'en' => $b, 'hi' => $d];
    $c = $p['dosdonts'] ?? null; if (is_array($c)) { $pair = function ($arr) use ($s, $hiOk) { $r = []; foreach (array_slice((array)$arr, 0, 6) as $x) { if (is_array($x) && count($x) >= 2 && ($a = $s($x[0], 140)) !== '' && $hiOk($b = $s($x[1], 190))) $r[] = [$a, $b]; } return $r; }; $d1 = $pair($c['dos'] ?? []); $d2 = $pair($c['donts'] ?? []); if (count($d1) >= 4 && count($d2) >= 4) $out['dosdonts'] = ['dos' => $d1, 'donts' => $d2]; }
    $c = $p['notice'] ?? null; if (is_array($c) && is_array($c['items'] ?? null) && $hiOk($t = $s($c['tHi'] ?? '', 130)) && ($te = $s($c['tEn'] ?? '', 110)) !== '') { $it = []; foreach (array_slice($c['items'], 0, 6) as $x) { if (is_array($x) && count($x) >= 2 && ($a = $s($x[0], 200)) !== '' && $hiOk($b = $s($x[1], 260))) $it[] = [$a, $b]; } if (count($it) >= 3) $out['notice'] = ['tEn' => $te, 'tHi' => $t, 'items' => $it]; }
    return $out ?: null;
}
/** One extra AI request: fresh tip, mobile setting, scam, case, family tip and quiz for the Suraksha page. */
/** What the daily pack said in the last 10 editions, so the AI never repeats a tip, scam, explainer, myth, checklist or word. */
function tg_ed_pack_avoid(string $date): array
{
    $files = glob(TG_DATA_DIR . '/editions/20*.json') ?: []; rsort($files); $out = [];
    foreach (array_slice($files, 0, 10) as $f) {
        if (basename($f, '.json') >= $date) continue;
        $pk = (json_decode((string)@file_get_contents($f), true)['pack'] ?? []);
        foreach ([['tip', 'en'], ['scam', 'en'], ['mobile', 'en'], ['explainer', 'tEn'], ['myth', 'mEn'], ['checklist', 'tEn'], ['word', 'term'], ['quiz', 'qEn'], ['family', 'en'], ['notice', 'tEn']] as [$k, $f2]) {
            $v = $pk[$k][$f2] ?? ''; if (is_string($v) && $v !== '') $out[] = mb_substr($v, 0, 70);
        }
    }
    return $out;
}
function tg_ed_pack(array $providers, array $avoid): ?array
{
    $msgs = [['role' => 'user', 'content' => 'Write today\'s pack. Date: ' . tg_ed_today() . '. avoid: ' . json_encode(array_slice($avoid, 0, 70), JSON_UNESCAPED_UNICODE)]];
    foreach ($providers as $p) {
        [$reply, $err] = tg_ai_ask($p, TG_ED_PACK_SYSTEM, $msgs, 7000);
        if ($err !== '') { error_log('pack AI ' . ($p['id'] ?? '?') . ': ' . $err); continue; }
        $a = strpos($reply, '{'); $b = strrpos($reply, '}');
        if ($a === false || $b === false) continue;
        $ok = tg_ed_pack_ok(json_decode(substr($reply, $a, $b - $a + 1), true));
        if ($ok) return $ok;
    }
    return null;
}

/* ---------- AI rewriting ---------- */
function tg_ed_clean(string $s, int $max): string
{
    $s = trim(preg_replace('/\s+/u', ' ', strip_tags(html_entity_decode($s, ENT_QUOTES | ENT_HTML5, 'UTF-8'))));
    return mb_strlen($s) > $max ? rtrim(mb_substr($s, 0, $max - 1)) . '…' : $s;
}
const TG_ED_SYSTEM = <<<TXT
You are the news editor of "Cyber Fouji Samachar", an Indian cyber security newspaper. Every story fills a large block of a newspaper page: headline, photo, a long article, a diagram and a conclusion. Write so that a reader who starts the story wants to finish it: open with the most striking real fact (a hook), then tell it like a story in clear steps (what happened, how it happened, who is affected, what it means for ordinary people, what to do), keep paragraphs short, explain every technical word in plain language, and close the loop in the last line. You rewrite feed items as original newspaper copy in THREE languages.
STRICT RULES:
- Use ONLY the facts given in each item (title, summary, article text, source, section) for anything about THIS incident. Never invent names, numbers, dates, quotes, victims, amounts or technical details. You MAY add well-known general background (how phishing, ransomware, UPI fraud, malware or a CVE works, why attackers do it, common safe habits) in plain words, clearly as general explanation, never as a claim about this incident.
- Neutral, clear newspaper tone. Plain language that a student or shopkeeper can follow. No hype, no fear-mongering.
- Do not copy sentences from the item; rewrite in your own words. Mention the source name once in the body.
- Each item is a DIFFERENT story. Never reuse sentences between items.
- Each story gets three versions with the SAME facts:
  "en"  = English newspaper copy.
  "hi"  = simple Hindi in Devanagari script (technical words like OTP, UPI, AI, malware may stay in English).
  "hl"  = Hinglish: Hindi written in English (Roman) letters, conversational, e.g. "Is hamle mein hackers ne ...".
- Fields of each version:
  "headline" (max 12 words, no clickbait),
  "standfirst" (one sentence, max 28 words),
  "body" (220 to 300 words, 4 or 5 short paragraphs separated by \n\n: a hook with the most striking fact; what happened; how it happened, step by step, with technical terms explained; who is affected and why it matters to ordinary people; what to watch next),
  "inshort" (one sentence, max 22 words, the whole news in a nutshell),
  "why" (one sentence: why this matters to ordinary people in India),
  "action" (two or three short practical safety steps; no invented tool names),
  "conclusion" (a COMPLETE paragraph of 70 to 130 words that covers the WHOLE news on its own: what happened, who or what is affected, how it happened, why it matters and what readers should do; never fewer than 50 words; it must end with a full stop),
  "diagram" = {"title": "short label such as How the attack works / What to do now", "steps": [3 to 5 very short steps, max 9 words each, in order, showing how it happened or the safe way to respond; only facts from the item or general safety steps]}.
Return ONLY a JSON array, no markdown, one object per item in the same order:
[{"i":0,"en":{"headline":"","standfirst":"","body":"","inshort":"","why":"","action":"","conclusion":"","diagram":{"title":"","steps":["","",""]}},"hi":{...same fields...},"hl":{...same fields...}}]
TXT;

function tg_ed_fields($r, int $minBody): ?array
{
    if (!is_array($r)) return null;
    $flat = fn($v) => is_array($v) ? implode(' ', array_map(fn($x) => is_scalar($x) ? (string)$x : '', $v)) : (string)$v;
    foreach (['standfirst', 'why', 'action', 'conclusion', 'inshort', 'headline'] as $k) if (isset($r[$k])) $r[$k] = $flat($r[$k]);
    $body = trim(preg_replace("/\r/", '', strip_tags((string)($r['body'] ?? ''))));
    $headline = tg_ed_clean((string)($r['headline'] ?? ''), 160);
    if ($headline === '' || mb_strlen($body) < $minBody) return null;
    $steps = [];
    $d = is_array($r['diagram'] ?? null) ? $r['diagram'] : [];
    foreach ((array)($d['steps'] ?? []) as $st) { $st = tg_ed_clean((string)(is_array($st) ? '' : $st), 80); if ($st !== '') $steps[] = $st; }
    $diagram = count($steps) >= 2 ? ['title' => tg_ed_clean((string)($d['title'] ?? ''), 60), 'steps' => array_slice($steps, 0, 5)] : null;
    return ['headline' => $headline, 'standfirst' => tg_ed_clean((string)($r['standfirst'] ?? ''), 240), 'body' => mb_substr($body, 0, 3600), 'inshort' => tg_ed_clean((string)($r['inshort'] ?? ''), 200),
        'why' => tg_ed_clean((string)($r['why'] ?? ''), 280), 'action' => tg_ed_clean((string)($r['action'] ?? ''), 360),
        'conclusion' => tg_ed_clean((string)($r['conclusion'] ?? ''), 1100), 'diagram' => $diagram];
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
        $en = tg_ed_fields($r['en'] ?? null, 400);
        if (!$en) continue;
        $hi = tg_ed_fields($r['hi'] ?? null, 300);
        if ($hi && !preg_match('/\p{Devanagari}/u', $hi['headline'] . $hi['body'])) $hi = null;   // must really be Devanagari
        $hl = tg_ed_fields($r['hl'] ?? null, 300);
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
            'title' => tg_ed_clean((string)$s['title'], 220), 'summary' => tg_ed_clean((string)($s['summary'] ?? ''), 500),
            'article' => (string)($s['_text'] ?? '')];
    }
    $msgs = [['role' => 'user', 'content' => "Rewrite these " . count($items) . " items:\n" . json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]];
    for ($round = 0; $round < 2; $round++) {                       // a second round after a pause helps with free-tier rate limits
        foreach ($providers as $p) {
            [$reply, $err] = tg_ai_ask($p, tg_ed_system(), $msgs, 12000);
            if ($err !== '') { error_log('edition AI ' . ($p['id'] ?? '?') . ': ' . $err); continue; }
            $parsed = tg_ed_parse($reply);
            if ($parsed) return $parsed;
        }
        if ($round === 0) sleep(20);
    }
    return [];
}

/** One free-licence photo from Wikimedia Commons for a search phrase ($skip = how many good ones to pass over, so each day can pick another). */
function tg_ed_commons(string $q, int $skip = 0): ?array
{
    $url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=1000&format=json&gsrsearch=' . rawurlencode($q . ' filetype:bitmap');
    if (!tg_public_url($url)) return null;
    $ch = curl_init($url); tg_curl_pin($ch, $url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'CyberFoujiTimes/1.0 (https://techguardians.in; news photo lookup)']);
    $r = curl_exec($ch); curl_close($ch);
    $d = is_string($r) ? json_decode($r, true) : null; $pages = is_array($d) ? ($d['query']['pages'] ?? []) : [];
    $good = [];
    foreach ($pages as $pg) {
        $ii = $pg['imageinfo'][0] ?? null; if (!$ii) continue;
        if (!in_array($ii['mime'] ?? '', ['image/jpeg', 'image/png'], true) || ($ii['width'] ?? 0) < 700 || ($ii['height'] ?? 0) < 400) continue;
        $thumb = (string)($ii['thumburl'] ?? ''); if (!preg_match('#^https://upload\.wikimedia\.org/#', $thumb)) continue;
        $m = $ii['extmetadata'] ?? []; $lic = strip_tags((string)($m['LicenseShortName']['value'] ?? '')); $who = trim(strip_tags((string)($m['Artist']['value'] ?? '')));
        $good[] = ['url' => $thumb, 'credit' => 'Representative photo · Wikimedia Commons' . ($who !== '' ? ' / ' . mb_substr($who, 0, 40) : '') . ($lic !== '' ? ' (' . mb_substr($lic, 0, 20) . ')' : '')];
    }
    return $good ? $good[$skip % count($good)] : null;
}
/** Photos for the pages that are not one news story (Suraksha page, Careers page); another one each day. */
function tg_ed_page_photos(string $date): array
{
    $u = []; $lp = []; foreach (['sura' => 'security', 'careers' => 'students'] as $k => $tp) { $ph = tg_lib_pick(['_sec' => 'security', 'title' => $k === 'careers' ? 'job interview career students' : 'cyber security awareness'], $u, $date); if ($ph) $lp[$k] = $ph; }
    if (count($lp) === 2) return $lp;
    $day = (int)floor(strtotime($date . ' 00:00:00 UTC') / 86400); $out = [];
    $sets = ['sura' => ['cyber security awareness', 'online fraud', 'password security', 'smartphone security', 'data protection', 'phishing'], 'careers' => ['computer programmer working', 'job interview', 'career fair', 'cybersecurity professional', 'students computer lab', 'software engineers office']];
    foreach ($sets as $k => $qs) {
        for ($t = 0; $t < 3; $t++) { $ph = tg_ed_commons($qs[($day + $t) % count($qs)], $day % 5); if ($ph) { $out[$k] = $ph; break; } }
    }
    return $out;
}
/** A related photo when the article has none: searches Wikimedia Commons (free licences) with the story's key words, then with the section's topic. Returns ['url' =>, 'credit' =>] or null. */
function tg_ed_photo(array $s): ?array
{
    static $topic = ['crime' => 'cybercrime', 'breach' => 'data breach', 'security' => 'cyber security', 'ai' => 'artificial intelligence', 'alert' => 'computer security', 'quantum' => 'quantum computer', 'privacy' => 'data privacy', 'india' => 'India technology'];
    $stop = ['the', 'a', 'an', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'are', 'by', 'with', 'as', 'at', 'from', 'that', 'this', 'new', 'how', 'why', 'what', 'after', 'over', 'into', 'its', 'has', 'have', 'says', 'warns', 'cyber', 'attack', 'attacks', 'hackers', 'hacker'];
    $words = array_values(array_filter(preg_split('/[^A-Za-z0-9]+/', (string)($s['title'] ?? '')), fn($w) => strlen($w) > 3 && !in_array(strtolower($w), $stop, true)));
    $queries = [];
    if (count($words) >= 2) $queries[] = implode(' ', array_slice($words, 0, 3));
    $queries[] = $topic[$s['_sec'] ?? ''] ?? 'cyber security';
    foreach ($queries as $q) {
        $url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=1000&format=json&gsrsearch=' . rawurlencode($q . ' filetype:bitmap');
        if (!tg_public_url($url)) return null;
        $ch = curl_init($url); tg_curl_pin($ch, $url);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'CyberFoujiTimes/1.0 (https://techguardians.in; news photo lookup)']);
        $r = curl_exec($ch); curl_close($ch);
        $d = is_string($r) ? json_decode($r, true) : null; $pages = is_array($d) ? ($d['query']['pages'] ?? []) : [];
        foreach ($pages as $pg) {
            $ii = $pg['imageinfo'][0] ?? null; if (!$ii) continue;
            if (!in_array($ii['mime'] ?? '', ['image/jpeg', 'image/png'], true) || ($ii['width'] ?? 0) < 700 || ($ii['height'] ?? 0) < 400) continue;
            $thumb = (string)($ii['thumburl'] ?? ''); if (!preg_match('#^https://upload\.wikimedia\.org/#', $thumb)) continue;
            $m = $ii['extmetadata'] ?? []; $lic = strip_tags((string)($m['LicenseShortName']['value'] ?? '')); $who = trim(strip_tags((string)($m['Artist']['value'] ?? '')));
            $credit = 'Representative photo · Wikimedia Commons' . ($who !== '' ? ' / ' . mb_substr($who, 0, 40) : '') . ($lic !== '' ? ' (' . mb_substr($lic, 0, 20) . ')' : '');
            return ['url' => $thumb, 'credit' => $credit];
        }
    }
    return null;
}

define('TG_JOBS_LIB', true); require_once __DIR__ . '/jobs.php'; require_once __DIR__ . '/photolib.php';
function tg_ed_build(string $date): array
{
    $recent = tg_ed_recent($date);
    $picked = tg_ed_pick(tg_ed_news(), max(20, min(50, (int)tg_site_cfg()['stories'])), $recent);
    $providers = tg_ai_providers();
    $written = [];
    foreach ($picked as $i => $s) {                       // read each article: more facts = a full page, plus a real photo
        $a = tg_ed_article((string)$s['url']);
        $picked[$i]['_text'] = $a['text'];
        if ($a['image'] !== '') $picked[$i]['image'] = $a['image'];   // the article's own photo beats the feed thumbnail
    }
    if (tg_lib_count() < 100) tg_lib_fill(24);                          // the photo library grows a little with every edition
    $usedPh = [];
    foreach ($picked as $i => $s2) {                                     // no article photo: a free-licence library photo of the same topic
        if (!empty($picked[$i]['image'])) continue;
        $ph = tg_lib_pick($picked[$i], $usedPh, $date);
        if (!$ph) $ph = tg_ed_photo($picked[$i]);
        if ($ph) { $picked[$i]['image'] = $ph['url']; $picked[$i]['_credit'] = $ph['credit']; }
    }
    if ($providers && $picked) {
        foreach (array_chunk($picked, 1, true) as $chunk) {       // one story per request: long articles in three languages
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
            'inshort' => $en['inshort'] ?? '', 'why' => $en['why'] ?? '', 'action' => $en['action'] ?? '', 'conclusion' => $en['conclusion'] ?? '', 'diagram' => $en['diagram'] ?? null, 'tr' => $tr,
            'source' => (string)($s['source'] ?? ''), 'url' => (string)$s['url'], 'image' => (string)($s['image'] ?? ''), 'imageCredit' => (string)($s['_credit'] ?? ''), 'date' => (string)($s['date'] ?? ''),
            'severity' => (string)($s['severity'] ?? ''), 'hidden' => false,
            'rank' => $s['_rank'] ?? null,
        ];
    }
    $no = max(1, (int)floor((strtotime($date . ' 00:00:00 UTC') - strtotime(TG_ED_FIRST_DAY . ' 00:00:00 UTC')) / 86400) + 1);
    $e = ['date' => $date, 'no' => $no, 'generated_at' => gmdate('c'), 'ai' => count($written) > 0, 'aiCount' => count($written), 'stories' => $stories];
    $pp = tg_ed_page_photos($date); if ($pp) $e['photos'] = $pp;
    $jb = tg_jobs_get(true); if ($jb) $e['jobs'] = array_slice($jb, 0, 16);       // today's open vacancies, kept with the issue
    if ($providers && tg_site_cfg()['aiEnabled']) { $pack = tg_ed_pack($providers, array_merge(tg_ed_pack_avoid($date), $recent['names'])); if ($pack) $e['pack'] = $pack; }
    return $e;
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

