<?php
// Web endpoint for the newspaper edition (see edition-lib.php).
//   GET edition.php                  -> latest edition + list of past editions (the album) + whether today's is still being prepared
//   GET edition.php?date=YYYY-MM-DD  -> one edition
//   GET edition.php?make=1           -> starts today's edition in the background (throttled; only if today's is missing)
// The Hostinger cron job runs api/cron.php instead (command line, no web address needed).
require_once __DIR__ . '/edition-lib.php';

/* ---------- requests ---------- */
$today = tg_ed_today();
$isCron = defined('TG_CRON_KEY') && TG_CRON_KEY !== '' && hash_equals((string)TG_CRON_KEY, (string)($_GET['key'] ?? '')); // optional web cron (see README)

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
