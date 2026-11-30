<?php
// Daily edition for the Hostinger cron job (command line only). Usage:
//   php /home/uXXXX/domains/YOURDOMAIN/public_html/api/cron.php          -> makes today's edition if it is missing, or if it went out without AI text
//   php /home/uXXXX/domains/YOURDOMAIN/public_html/api/cron.php force    -> always rebuilds today's edition
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
$_SERVER['REMOTE_ADDR'] = '127.0.0.1';
$_SERVER['REQUEST_METHOD'] = 'GET';
require_once __DIR__ . '/edition-lib.php';

@set_time_limit(600);
ob_start();
register_shutdown_function(function () { // the last run is shown in /admin/
    $msg = trim((string)ob_get_contents());
    while (ob_get_level() > 0) @ob_end_clean();
    @file_put_contents(TG_DATA_DIR . '/cron-last.json', json_encode(['at' => gmdate('c'), 'message' => $msg]));
    echo $msg === '' ? '' : $msg . "\n";
});
$force = in_array('force', $argv ?? [], true);
$today = tg_ed_today();
$cur = tg_ed_read($today);
if ($cur && !$force && ($cur['ai'] || !tg_ai_providers())) { echo "Edition $today already published.\n"; exit(0); }
$lock = fopen(tg_data_path('edition.lock'), 'c');
if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) { echo "Another run is in progress.\n"; exit(0); }
$e = tg_ed_build($today);
if (count($e['stories']) < 3) { echo "Not enough stories (" . count($e['stories']) . "). Check the server can reach the internet (curl).\n"; exit(1); }
if ($cur && !$e['ai'] && $cur['ai'] && !$force) { echo "AI text was not produced this time; the earlier edition is kept.\n"; exit(0); }
tg_ed_save($e);
echo "Edition $today published: " . count($e['stories']) . " stories, " . $e['aiCount'] . " written by AI" . ($e['aiCount'] === 0 && tg_ai_providers() ? " (AI request failed - check ai-config.json)" : '') . ".\n";
