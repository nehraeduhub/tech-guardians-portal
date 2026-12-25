<?php
// Open job vacancies in INDIA (cyber security / forensics / IT): private jobs from Adzuna India (free key, optional), Remotive and RemoteOK
// (India-located posts only), and government recruitment notices from public RSS feeds. Every vacancy keeps its title, company, location and the board's own apply link.
// GET /api/jobs.php            -> {jobs:[{title, company, location, type, posted, link, via}], fetched_at}
// The list is kept for 6 hours (data/jobs.json) and also saved inside each edition when it is built.
require_once __DIR__ . '/lib.php';

const TG_JOBS_TTL = 21600;
const TG_JOBS_RX = '/\b(cyber ?security|information security|infosec|security (analyst|engineer|architect|researcher|consultant|specialist|operations|officer)|soc analyst|penetration|pentest|red team|blue team|dfir|forensic|malware|threat (intel|hunt)|vulnerability|appsec|devsecops|grc|incident response|ciso)\b/i';

function tg_jobs_http(string $url): ?array
{
    if (!tg_public_url($url)) return null;
    $ch = curl_init($url); tg_curl_pin($ch, $url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_TIMEOUT => 14, CURLOPT_ENCODING => '', CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_USERAGENT => 'TheCyberFoujiTimes/1.0 (https://techguardians.in; job listings with link back)', CURLOPT_HTTPHEADER => ['Accept: application/json']]);
    $r = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    if (!is_string($r) || $code !== 200 || strlen($r) > 6000000) return null;
    $d = json_decode($r, true);
    return is_array($d) ? $d : null;
}
const TG_JOBS_INDIA = '/india|bengaluru|bangalore|mumbai|delhi|hyderabad|pune|chennai|gurugram|gurgaon|noida|kolkata|ahmedabad|kochi|jaipur|lucknow|chandigarh|indore|bhopal|nagpur|thiruvananthapuram/i';
const TG_JOBS_GOVT_RX = '/cyber|security|forensic|information technology|\bIT\b|computer|programmer|scientist|technical|engineer|software|developer|analyst|network|data|digital|officer|assistant|trainee/i';
function tg_jobs_norm(string $title, string $company, string $loc, string $type, $posted, string $link, string $via, string $tags = '', string $sector = 'pvt', bool $needKw = true): ?array
{
    $title = tg_comm_str($title, 120); $company = tg_comm_str($company, 80);
    if ($title === '' || ($company === '' && $sector === 'pvt')) return null;
    if ($needKw && !preg_match(TG_JOBS_RX, $title . ' ' . $tags)) return null;
    $link = tg_comm_url($link); if ($link === '') return null;
    $ts = is_numeric($posted) ? (int)$posted : (int)strtotime((string)$posted);
    return ['title' => $title, 'company' => $company, 'location' => tg_comm_str($loc, 60) ?: 'India', 'type' => tg_comm_str($type, 30), 'posted' => $ts > 0 ? gmdate('Y-m-d', $ts) : '', 'link' => $link, 'via' => $via, 'sector' => $sector];
}
/** Only jobs located in India (a city or "India"); "Worldwide" / "Anywhere" remote posts are left out. */
function tg_jobs_india(?array $j): ?array { return ($j && preg_match(TG_JOBS_INDIA, $j['location'])) ? $j : null; }
function tg_jobs_from_adzuna(array $d): array
{
    $o = []; foreach ((array)($d['results'] ?? []) as $j) { if (!is_array($j)) continue;
        $x = tg_jobs_norm((string)($j['title'] ?? ''), (string)($j['company']['display_name'] ?? ''), (string)($j['location']['display_name'] ?? '') . ', India', str_replace('_', ' ', (string)($j['contract_time'] ?? '')), $j['created'] ?? '', (string)($j['redirect_url'] ?? ''), 'Adzuna India', '', 'pvt', false);
        if ($x) $o[] = $x; }
    return $o;
}
function tg_jobs_from_remotive(array $d): array
{
    $o = []; foreach ((array)($d['jobs'] ?? []) as $j) { if (!is_array($j)) continue;
        $x = tg_jobs_india(tg_jobs_norm((string)($j['title'] ?? ''), (string)($j['company_name'] ?? ''), (string)($j['candidate_required_location'] ?? ''), str_replace('_', ' ', (string)($j['job_type'] ?? '')), $j['publication_date'] ?? '', (string)($j['url'] ?? ''), 'Remotive', implode(' ', (array)($j['tags'] ?? []))));
        if ($x) $o[] = $x; }
    return $o;
}
function tg_jobs_from_remoteok(array $d): array
{
    $o = []; foreach ($d as $j) { if (!is_array($j) || empty($j['position'])) continue;
        $x = tg_jobs_india(tg_jobs_norm((string)$j['position'], (string)($j['company'] ?? ''), (string)($j['location'] ?? ''), '', $j['epoch'] ?? ($j['date'] ?? ''), (string)($j['url'] ?? ''), 'RemoteOK', implode(' ', (array)($j['tags'] ?? []))));
        if ($x) $o[] = $x; }
    return $o;
}
/** Government recruitment notices from public RSS feeds (post names, number of posts). */
function tg_jobs_from_rss(string $xml, string $via): array
{
    $o = []; if ($xml === '' || stripos($xml, '<rss') === false && stripos($xml, '<feed') === false) return $o;
    $prev = libxml_use_internal_errors(true); $x = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NONET | LIBXML_NOCDATA); libxml_use_internal_errors($prev);
    if (!$x || !isset($x->channel->item)) return $o;
    foreach ($x->channel->item as $it) {
        $t = tg_comm_str((string)$it->title, 130); if (!preg_match(TG_JOBS_GOVT_RX, $t) || !preg_match('/recruit|vacanc|posts?|apply|notification/i', $t)) continue;
        $org = trim(preg_split('/\s*(recruitment|notification|vacancy|apply)\b/i', $t)[0] ?? '', " -–—:|"); 
        $j = tg_jobs_norm($t, $org !== '' ? $org : 'Government of India', 'India — see the notice for the post location', 'Government', (string)$it->pubDate, (string)$it->link, $via, '', 'govt', false);
        if ($j) $o[] = $j;
    }
    return $o;
}
function tg_jobs_http_raw(string $url): string
{
    if (!tg_public_url($url)) return '';
    $ch = curl_init($url); tg_curl_pin($ch, $url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_TIMEOUT => 14, CURLOPT_ENCODING => '', CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 2, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'CyberFoujiSamachar/1.0 (https://techguardians.in; job notices with link back)']);
    $r = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return (is_string($r) && $code === 200 && strlen($r) < 3000000) ? $r : '';
}
/** Merge, remove repeats, newest first (at most 3 per company, 30 private + 30 government). */
function tg_jobs_merge(array $lists): array
{
    $all = []; foreach ($lists as $l) foreach ($l as $j) $all[] = $j;
    usort($all, fn($a, $b) => strcmp($b['posted'], $a['posted']));
    $seen = []; $per = []; $cnt = ['pvt' => 0, 'govt' => 0]; $out = [];
    foreach ($all as $j) {
        $k = strtolower($j['company'] . '|' . $j['title']); if (isset($seen[$k])) continue; $seen[$k] = 1;
        $c = strtolower($j['company']); $per[$c] = ($per[$c] ?? 0) + 1; if ($per[$c] > 3) continue;
        if ($cnt[$j['sector']] >= 30) continue; $cnt[$j['sector']]++; $out[] = $j;
    }
    return $out;
}
function tg_jobs_get(bool $force = false): array
{
    $c = tg_read_json('jobs.json', null);
    if (!$force && is_array($c) && ($c['saved'] ?? 0) > time() - TG_JOBS_TTL && !empty($c['jobs'])) return $c['jobs'];
    $cfg = tg_site_cfg(); $lists = [];
    $id = trim((string)($cfg['adzunaId'] ?? '')); $key = trim((string)($cfg['adzunaKey'] ?? ''));
    if ($id !== '' && $key !== '') foreach (['cyber security', 'digital forensics', 'soc analyst', 'penetration tester', 'information security'] as $q) {
        $d = json_decode(tg_jobs_http_raw('https://api.adzuna.com/v1/api/jobs/in/search/1?results_per_page=20&content-type=application%2Fjson&app_id=' . rawurlencode($id) . '&app_key=' . rawurlencode($key) . '&what=' . rawurlencode($q)), true);
        if (is_array($d)) $lists[] = tg_jobs_from_adzuna($d);
    }
    if (($d = json_decode(tg_jobs_http_raw('https://remotive.com/api/remote-jobs?search=security&limit=80'), true)) && is_array($d)) $lists[] = tg_jobs_from_remotive($d);
    if (($d = json_decode(tg_jobs_http_raw('https://remoteok.com/api'), true)) && is_array($d)) $lists[] = tg_jobs_from_remoteok($d);
    foreach (['https://www.freejobalert.com/feed/' => 'FreeJobAlert', 'https://www.freejobalert.com/category/engineering-jobs/feed/' => 'FreeJobAlert', 'https://www.freejobalert.com/category/graduate-jobs/feed/' => 'FreeJobAlert'] as $u => $via) $lists[] = tg_jobs_from_rss(tg_jobs_http_raw($u), $via);
    $jobs = tg_jobs_merge($lists);
    if (!$jobs) return is_array($c) ? (array)($c['jobs'] ?? []) : [];          // boards unreachable: keep the last list
    tg_update_json('jobs.json', fn() => ['saved' => time(), 'jobs' => $jobs], null);
    return $jobs;
}
if (!defined('TG_JOBS_LIB')) {
    header('Cache-Control: public, max-age=900');
    tg_json(['jobs' => tg_jobs_get(), 'sources' => ['Adzuna India', 'FreeJobAlert', 'Remotive', 'RemoteOK']]);
}
