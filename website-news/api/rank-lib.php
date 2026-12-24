<?php
// Popularity ranking for the daily edition: the stories that the internet is talking about most come first.
//
// Real signals used (public data; failures are ignored and the other signals still work):
//   1. COVERAGE  - how many different outlets report the same story (big stories are covered everywhere)
//   2. HACKER NEWS - points and comments on the story (hn.algolia.com public API)
//   3. REDDIT   - score and comments on r/cybersecurity, r/netsec and r/technology (public JSON)
//   4. GOOGLE TRENDS - cyber-related searches that are trending in India and the USA (public RSS)
//   5. RECENCY and SEVERITY (critical / actively exploited) and the authority of the publisher
// No website publishes exact "most viewed" counts for other sites, so these signals are the honest best proxy.
require_once __DIR__ . '/lib.php';

const TG_SIGNALS_TTL = 1800;   // seconds

function tg_rk_tokens(string $t): array
{
    static $stop = ['the','and','for','with','that','this','from','into','over','after','before','about','have','has','had','are','was','were','will','been','its','their','new','says','said','how','why','what','who','you','your','can','may','not','but','out','all','more','than','amid','against','been','also','just','now','get','gets','via','use','uses','using','report','reports'];
    $t = mb_strtolower(html_entity_decode(strip_tags($t), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    $t = preg_replace('/[^\p{L}\p{N}\s]+/u', ' ', $t);
    $out = [];
    foreach (preg_split('/\s+/u', $t, -1, PREG_SPLIT_NO_EMPTY) as $w) {
        if (mb_strlen($w) < 3 || in_array($w, $stop, true)) continue;
        $out[$w] = true;
    }
    return array_keys($out);
}
function tg_rk_jaccard(array $a, array $b): float
{
    if (!$a || !$b) return 0.0;
    $i = count(array_intersect($a, $b));
    return $i / max(1, count(array_unique(array_merge($a, $b))));
}
function tg_rk_urlkey(string $u): string
{
    $p = parse_url(trim($u));
    if (empty($p['host'])) return '';
    return preg_replace('/^www\./', '', mb_strtolower($p['host'])) . rtrim(mb_strtolower($p['path'] ?? ''), '/');
}
function tg_rk_num(string $s): int { return (int)preg_replace('/\D/', '', $s); }

/* ---------- fetching the public signals ---------- */
function tg_rk_fetch_all(array $jobs): array
{
    $mh = curl_multi_init(); $h = [];
    foreach ($jobs as $k => $url) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 2, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 9,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; CyberFoujiTimesBot/1.0)', CURLOPT_HTTPHEADER => ['Accept: application/json, application/xml, text/xml, */*']]);
        curl_multi_add_handle($mh, $ch); $h[$k] = $ch;
    }
    do { $st = curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1.0); } while ($run && $st === CURLM_OK);
    $out = [];
    foreach ($h as $k => $ch) { $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE); $body = (string)curl_multi_getcontent($ch); $out[$k] = $code === 200 ? $body : ''; curl_multi_remove_handle($mh, $ch); curl_close($ch); }
    curl_multi_close($mh);
    return $out;
}
function tg_rk_cyber_text(string $t): bool
{
    return (bool)preg_match('/cyber|hack|scam|fraud|breach|ransom|malware|phish|\bai\b|artificial intelligence|openai|chatgpt|\bupi\b|\botp\b|data leak|security|vulnerab|exploit|quantum|deepfake|whatsapp|telegram|crypto/i', $t);
}
/** Public popularity signals, cached for 30 minutes. */
function tg_signals(bool $force = false): array
{
    $f = 'signals.json'; $c = tg_read_json($f, null);
    if (!$force && is_array($c) && ($c['at'] ?? 0) > time() - TG_SIGNALS_TTL) return $c;
    $since = time() - 2 * 86400; $jobs = [];
    foreach (['cybersecurity', 'ransomware', 'data breach', 'vulnerability exploit', 'AI security', 'quantum encryption', 'scam fraud hackers'] as $i => $q) {
        $jobs["hn$i"] = 'https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=40&query=' . rawurlencode($q) . '&numericFilters=' . rawurlencode("created_at_i>$since,points>5");
    }
    foreach (['cybersecurity', 'netsec', 'technology'] as $i => $r) $jobs["rd$i"] = "https://www.reddit.com/r/$r/top.json?t=day&limit=60&raw_json=1";
    $jobs['tr_in'] = 'https://trends.google.com/trending/rss?geo=IN';
    $jobs['tr_us'] = 'https://trends.google.com/trending/rss?geo=US';
    $res = tg_rk_fetch_all($jobs);
    $hn = []; $rd = []; $tr = []; $ok = ['hn' => false, 'reddit' => false, 'trends' => false];
    foreach ($res as $k => $body) {
        if ($body === '') continue;
        if (strpos($k, 'hn') === 0) {
            $d = json_decode($body, true); if (!is_array($d)) continue; $ok['hn'] = true;
            foreach ((array)($d['hits'] ?? []) as $x) {
                $title = (string)($x['title'] ?? ''); if ($title === '') continue;
                $hn[] = ['k' => tg_rk_urlkey((string)($x['url'] ?? '')), 't' => tg_rk_tokens($title), 'p' => (int)($x['points'] ?? 0), 'c' => (int)($x['num_comments'] ?? 0)];
            }
        } elseif (strpos($k, 'rd') === 0) {
            $d = json_decode($body, true); if (!is_array($d)) continue; $ok['reddit'] = true;
            foreach ((array)($d['data']['children'] ?? []) as $ch) {
                $x = $ch['data'] ?? []; $title = (string)($x['title'] ?? ''); if ($title === '') continue;
                $rd[] = ['k' => tg_rk_urlkey((string)($x['url'] ?? '')), 't' => tg_rk_tokens($title), 'p' => (int)($x['score'] ?? 0), 'c' => (int)($x['num_comments'] ?? 0)];
            }
        } else {
            preg_match_all('/<item>([\s\S]*?)<\/item>/i', $body, $items); if (!$items[1]) continue;
            foreach ($items[1] as $it) {
                preg_match('/<title>([\s\S]*?)<\/title>/i', $it, $m1); preg_match('/approx_traffic>([^<]*)</i', $it, $m2); preg_match_all('/news_item_title>([\s\S]*?)</i', $it, $m3);
                $q = trim(html_entity_decode(strip_tags($m1[1] ?? ''), ENT_QUOTES | ENT_HTML5, 'UTF-8')); $news = array_map(fn($x) => html_entity_decode(strip_tags($x), ENT_QUOTES | ENT_HTML5, 'UTF-8'), $m3[1] ?? []);
                if ($q === '' || !tg_rk_cyber_text($q . ' ' . implode(' ', $news))) continue;   // only cyber-related searches count
                $ok['trends'] = true; $tr[] = ['q' => $q, 't' => tg_rk_tokens($q), 'n' => tg_rk_tokens(implode(' ', $news)), 'traffic' => tg_rk_num($m2[1] ?? '')];
            }
            if ($items[1]) $ok['trends'] = true;
        }
    }
    $sig = ['at' => time(), 'ok' => $ok, 'hn' => $hn, 'reddit' => $rd, 'trends' => $tr];
    tg_update_json($f, fn() => $sig, null);
    return $sig;
}

/* ---------- scoring ---------- */
const TG_RK_AUTH = ['CISA' => 9, 'CERT-In' => 9, 'NCSC UK' => 8, 'BleepingComputer' => 8, 'Hacker News' => 8, 'KrebsOnSecurity' => 8, 'The Record' => 7, 'Dark Reading' => 7, 'SecurityWeek' => 7,
    'Microsoft Security' => 7, 'Cisco Talos' => 7, 'Unit 42' => 7, 'Project Zero' => 7, 'WIRED Security' => 7, 'Ars Technica Security' => 7, 'Securelist (Kaspersky)' => 6, 'The Register' => 6,
    'The420.in' => 6, 'The Cyber Express' => 5, 'Infosecurity Magazine' => 6, 'CyberScoop' => 6, 'SC Media' => 5, 'CSO Online' => 5];

function tg_rk_best(array $tokens, string $key, array $pool, float $minSim): ?array
{
    $best = null; $bs = 0.0;
    foreach ($pool as $x) {
        if ($key !== '' && $x['k'] === $key) return $x;
        $s = tg_rk_jaccard($tokens, $x['t']); if ($s >= $minSim && $s > $bs) { $bs = $s; $best = $x; }
    }
    return $best;
}
/**
 * Score every story and return them best first.
 * Each item gets  _rank = [score, coverage, sources[], hn{p,c}, reddit{p,c}, trend, age].
 * Stories about the same event (similar titles) are merged; the merged story counts every outlet that reported it.
 */
function tg_rank_items(array $items, array $sig, ?int $now = null): array
{
    $now = $now ?? time(); $groups = [];
    foreach ($items as $it) {
        $title = trim((string)($it['title'] ?? '')); if ($title === '') continue;
        $it['_tok'] = tg_rk_tokens($title); $it['_key'] = tg_rk_urlkey((string)($it['url'] ?? '')); $placed = false;
        foreach ($groups as &$g) {
            if (tg_rk_jaccard($it['_tok'], $g['rep']['_tok']) >= 0.5 || ($it['_key'] !== '' && $it['_key'] === $g['rep']['_key'])) { $g['members'][] = $it; $placed = true; break; }
        } unset($g);
        if (!$placed) $groups[] = ['rep' => $it, 'members' => [$it]];
    }
    $out = [];
    foreach ($groups as $g) {
        $m = $g['members'];
        // the best representative: has a picture, trusted publisher, longer summary
        usort($m, fn($a, $b) => (!empty($b['image']) <=> !empty($a['image'])) ?: ((TG_RK_AUTH[$b['source'] ?? ''] ?? 3) <=> (TG_RK_AUTH[$a['source'] ?? ''] ?? 3)) ?: (mb_strlen((string)($b['summary'] ?? '')) <=> mb_strlen((string)($a['summary'] ?? ''))));
        $rep = $m[0]; if (empty($rep['image'])) foreach ($m as $x) if (!empty($x['image'])) { $rep['image'] = $x['image']; break; }
        $sources = array_values(array_unique(array_filter(array_map(fn($x) => (string)($x['source'] ?? ''), $m)))); $cov = max(1, count($sources));
        $hn = $rd = null; $trend = '';
        foreach ($m as $x) {
            $h = tg_rk_best($x['_tok'], $x['_key'], (array)($sig['hn'] ?? []), 0.55); if ($h && (!$hn || $h['p'] > $hn['p'])) $hn = ['p' => $h['p'], 'c' => $h['c']];
            $r = tg_rk_best($x['_tok'], $x['_key'], (array)($sig['reddit'] ?? []), 0.55); if ($r && (!$rd || $r['p'] > $rd['p'])) $rd = ['p' => $r['p'], 'c' => $r['c']];
        }
        $tt = $rep['_tok']; $tScore = 0;
        foreach ((array)($sig['trends'] ?? []) as $t) {
            $hit = count($t['t']) >= 2 ? count(array_intersect($t['t'], $tt)) >= 2 : (count($t['t']) === 1 && mb_strlen($t['t'][0]) >= 5 && in_array($t['t'][0], $tt, true));
            if (!$hit && $t['n'] && tg_rk_jaccard($tt, $t['n']) >= 0.4) $hit = true;
            if ($hit) { $s = 22 + min(28, 4 * log(1 + $t['traffic'] / 10)); if ($s > $tScore) { $tScore = $s; $trend = $t['q']; } }
        }
        $age = max(0, ($now - (strtotime((string)($rep['date'] ?? '')) ?: $now)) / 3600);
        $score = 0.0;
        $score += min(60, 18 * ($cov - 1));                                                       // covered by many outlets
        if ($hn) $score += min(45, 11 * log(1 + $hn['p'] / 10) + 5 * log(1 + $hn['c'] / 5));       // Hacker News
        if ($rd) $score += min(35, 9 * log(1 + $rd['p'] / 20) + 4 * log(1 + $rd['c'] / 10));       // Reddit
        $score += $tScore;                                                                        // Google Trends
        $score += 30 * exp(-$age / 20);                                                           // fresh
        $score += TG_RK_AUTH[$rep['source'] ?? ''] ?? 3;                                          // publisher
        $sev = strtoupper((string)($rep['severity'] ?? '')); $score += $sev === 'CRITICAL' ? 20 : ($sev === 'HIGH' ? 10 : 0);
        if (preg_match('/actively exploited|zero[- ]day|mass exploitation|supply chain attack|critical (?:flaw|vulnerab)/i', (string)($rep['title'] ?? ''))) $score += 10;
        unset($rep['_tok'], $rep['_key']);
        $refs = []; $seenS = [];
        foreach (array_merge([$rep], $m) as $x) { $nm = (string)($x['source'] ?? ''); $u = (string)($x['url'] ?? ''); if ($nm === '' || isset($seenS[$nm]) || !preg_match('#^https?://#i', $u)) continue; $seenS[$nm] = 1; $refs[] = ['n' => $nm, 'u' => $u]; if (count($refs) >= 5) break; }
        $rep['_rank'] = ['score' => round($score, 1), 'coverage' => $cov, 'sources' => array_slice($sources, 0, 8), 'refs' => $refs, 'hn' => $hn, 'reddit' => $rd, 'trend' => $trend, 'age' => round($age, 1)];
        $out[] = $rep;
    }
    usort($out, fn($a, $b) => $b['_rank']['score'] <=> $a['_rank']['score']);
    return $out;
}
