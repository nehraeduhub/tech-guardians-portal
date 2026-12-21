<?php
// Admin sign-in for the newspaper (/admin/). Session cookie: HttpOnly, SameSite=Strict, __Host- on https.
define('TG_ALLOW_POST', true);
require_once __DIR__ . '/lib.php';

const TG_ADMIN_IDLE = 7200;      // sign out after 2 hours without activity
const TG_ADMIN_MAX = 43200;      // and after 12 hours in any case

function tg_adm_https(): bool { return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'); }
function tg_adm_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = tg_adm_https();
    session_name($https ? '__Host-tgnadm' : 'tgnadm');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    $dir = TG_DATA_DIR . '/sessions';
    if (!is_dir($dir)) @mkdir($dir, 0750, true);
    if (is_dir($dir) && is_writable($dir)) session_save_path($dir);
    session_start();
}
function tg_adm_fp(): string { return hash('sha256', ($_SERVER['HTTP_USER_AGENT'] ?? '') . '|' . (TG_ADMIN_PASSWORD_HASH)); }
function tg_adm_is(): bool
{
    tg_adm_start();
    if (empty($_SESSION['adm']) || ($_SESSION['fp'] ?? '') !== tg_adm_fp()) return false;
    $now = time();
    if ($now - (int)($_SESSION['seen'] ?? 0) > TG_ADMIN_IDLE || $now - (int)($_SESSION['at'] ?? 0) > TG_ADMIN_MAX) { $_SESSION = []; return false; }
    $_SESSION['seen'] = $now;
    return true;
}
function tg_adm_hash(): string { $a = tg_read_json('admin.json', []); return (string)($a['password_hash'] ?? TG_ADMIN_PASSWORD_HASH); }
function tg_adm_must_change(): bool { $a = tg_read_json('admin.json', []); return empty($a['password_hash']); }
function tg_adm_log(string $what): void
{
    $line = json_encode(['t' => gmdate('c'), 'ip' => tg_client_ip(), 'what' => mb_substr($what, 0, 200)], JSON_UNESCAPED_UNICODE) . "\n";
    $f = tg_data_path('admin-log.jsonl');
    if (is_file($f) && filesize($f) > 500000) @rename($f, $f . '.1');
    @file_put_contents($f, $line, FILE_APPEND | LOCK_EX);
}
/** Every state-changing request must be JSON, carry our header and come from this site (stops cross-site requests). */
function tg_adm_post(int $max = 2000000): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') tg_error('POST required.', 405);
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'tgn-admin') tg_error('Request refused.', 403);
    $o = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($o !== '' && strcasecmp((string)parse_url($o, PHP_URL_HOST), (string)preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '')) !== 0) tg_error('Request refused.', 403);
    $raw = file_get_contents('php://input') ?: '';
    if (strlen($raw) > $max) tg_error('Too much data.', 413);
    $d = json_decode($raw, true);
    return is_array($d) ? $d : [];
}
function tg_adm_require(): void { if (!tg_adm_is()) tg_error('Please sign in.', 401); }
