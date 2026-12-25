<?php
// Open job vacancies in cyber security / digital forensics, collected from free public job boards
// (Remotive, Arbeitnow, RemoteOK). Every vacancy keeps its title, company, location and the board's own apply link.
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
function tg_jobs_norm(string $title, string $company, string $loc, string $type, $posted, string $link, string $via, string $tags = ''): ?array
{
    $title = tg_comm_str($title, 120); $company = tg_comm_str($company, 80);
    if ($title === '' || $company === '' || !preg_match(TG_JOBS_RX, $title . ' ' . $tags)) return null;
    $link = tg_comm_url($link); if ($link === '') return null;
    $ts = is_numeric($posted) ? (int)$posted : (int)strtotime((string)$posted);
    return ['title' => $title, 'company' => $company, 'location' => tg_comm_str($loc, 60) ?: 'Remote', 'type' => tg_comm_str($type, 30), 'posted' => $ts > 0 ? gmdate('Y-m-d', $ts) : '', 'link' => $link, 'via' => $via];
}
function tg_jobs_from_remotive(array $d): array
{
    $o = []; foreach ((array)($d['jobs'] ?? []) as $j) { if (!is_array($j)) continue;
        $x = tg_jobs_norm((string)($j['title'] ?? ''), (string)($j['company_name'] ?? ''), (string)($j['candidate_required_location'] ?? ''), str_replace('_', ' ', (string)($j['job_type'] ?? '')), $j['publication_date'] ?? '', (string)($j['url'] ?? ''), 'Remotive', implode(' ', (array)($j['tags'] ?? [])));
        if ($x) $o[] = $x; }
    return $o;
}
function tg_jobs_from_arbeitnow(array $d): array
{
    $o = []; foreach ((array)($d['data'] ?? []) as $j) { if (!is_array($j)) continue;
        $x = tg_jobs_norm((string)($j['title'] ?? ''), (string)($j['company_name'] ?? ''), (string)($j['location'] ?? '') . (!empty($j['remote']) ? ' · Remote' : ''), implode(', ', (array)($j['job_types'] ?? [])), $j['created_at'] ?? '', (string)($j['url'] ?? ''), 'Arbeitnow', implode(' ', (array)($j['tags'] ?? [])));
        if ($x) $o[] = $x; }
    return $o;
}
function tg_jobs_from_remoteok(array $d): array
{
    $o = []; foreach ($d as $j) { if (!is_array($j) || empty($j['position'])) continue;
        $x = tg_jobs_norm((string)$j['position'], (string)($j['company'] ?? ''), (string)($j['location'] ?? ''), '', $j['epoch'] ?? ($j['date'] ?? ''), (string)($j['url'] ?? ''), 'RemoteOK', implode(' ', (array)($j['tags'] ?? [])));
        if ($x) $o[] = $x; }
    return $o;
}
/** Merge, remove repeats, newest first (at most 3 per company, 40 in all). */
function tg_jobs_merge(array $lists): array
{
    $all = []; foreach ($lists as $l) foreach ($l as $j) $all[] = $j;
    usort($all, fn($a, $b) => strcmp($b['posted'], $a['posted']));
    $seen = []; $per = []; $out = [];
    foreach ($all as $j) {
        $k = strtolower($j['company'] . '|' . $j['title']); if (isset($seen[$k])) continue; $seen[$k] = 1;
        $c = strtolower($j['company']); $per[$c] = ($per[$c] ?? 0) + 1; if ($per[$c] > 3) continue;
        $out[] = $j; if (count($out) >= 40) break;
    }
    return $out;
}
function tg_jobs_get(bool $force = false): array
{
    $c = tg_read_json('jobs.json', null);
    if (!$force && is_array($c) && ($c['saved'] ?? 0) > time() - TG_JOBS_TTL && !empty($c['jobs'])) return $c['jobs'];
    $lists = [];
    if (($d = tg_jobs_http('https://remotive.com/api/remote-jobs?search=security&limit=60'))) $lists[] = tg_jobs_from_remotive($d);
    if (($d = tg_jobs_http('https://www.arbeitnow.com/api/job-board-api'))) $lists[] = tg_jobs_from_arbeitnow($d);
    if (($d = tg_jobs_http('https://remoteok.com/api'))) $lists[] = tg_jobs_from_remoteok($d);
    $jobs = tg_jobs_merge($lists);
    if (!$jobs) return is_array($c) ? (array)($c['jobs'] ?? []) : [];          // boards unreachable: keep the last list
    tg_update_json('jobs.json', fn() => ['saved' => time(), 'jobs' => $jobs], null);
    return $jobs;
}
if (!defined('TG_JOBS_LIB')) {
    header('Cache-Control: public, max-age=900');
    tg_json(['jobs' => tg_jobs_get(), 'sources' => ['Remotive', 'Arbeitnow', 'RemoteOK']]);
}
