<?php
// Public lists for the website: expert interviews, careers and learning listings, approved reader contributions. Read only.
require_once __DIR__ . '/lib.php';
header('Cache-Control: no-cache');
$today = tg_comm_today(); $yest = gmdate('Y-m-d', time() + 19800 - 86400);
$iv = array_values(array_filter(tg_comm_interviews(), fn($x) => $x['on'] && $x['date'] <= $today));
$opps = array_values(array_filter(tg_comm_opps(), fn($x) => $x['on'] && ($x['date'] === '' || $x['date'] >= $yest)));
usort($opps, fn($a, $b) => ($b['featured'] <=> $a['featured']) ?: strcmp($a['date'] ?: '9999-99-99', $b['date'] ?: '9999-99-99'));
$voices = [];
foreach (tg_comm_subs() as $s) {
    if (($s['status'] ?? '') !== 'approved') continue;
    $voices[] = ['id' => (string)$s['id'], 'date' => (string)($s['published'] ?? substr((string)($s['at'] ?? ''), 0, 10)), 'name' => (string)$s['name'], 'org' => (string)($s['org'] ?? ''), 'kind' => (string)($s['kind'] ?? 'article'),
        'title' => (string)$s['title'], 'body' => (string)$s['body'], 'links' => array_values((array)($s['links'] ?? []))];
}
usort($voices, fn($a, $b) => strcmp($b['date'], $a['date']));
tg_json(['today' => $today, 'interviews' => array_slice($iv, 0, 40), 'opps' => array_slice($opps, 0, 200), 'voices' => array_slice($voices, 0, 40)]);
