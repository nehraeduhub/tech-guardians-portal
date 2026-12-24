<?php
// Reader contributions (students and young researchers): articles, research updates, practical write-ups.
// Stored as "pending" until an editor approves them in /admin/. Nothing is published automatically.
define('TG_ALLOW_POST', true);
require_once __DIR__ . '/lib.php';
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') tg_error('POST required.', 405);
$o = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($o !== '' && strcasecmp((string)parse_url($o, PHP_URL_HOST), (string)preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '')) !== 0) tg_error('Request refused.', 403);
$raw = file_get_contents('php://input') ?: '';
if (strlen($raw) > 60000) tg_error('Too much text.', 413);
$d = json_decode($raw, true); if (!is_array($d)) tg_error('Bad request.');
if (trim((string)($d['website'] ?? '')) !== '') tg_json(['ok' => true]);          // hidden field: only robots fill it
tg_rate_limit('submit', 4, 3600);
$name = tg_comm_str($d['name'] ?? '', 80); $org = tg_comm_str($d['org'] ?? '', 120); $email = trim((string)($d['email'] ?? ''));
$kind = in_array($d['kind'] ?? '', ['article', 'research', 'writeup', 'tool'], true) ? $d['kind'] : 'article';
$title = tg_comm_str($d['title'] ?? '', 140); $body = tg_comm_text($d['body'] ?? '', 6000);
if (mb_strlen($name) < 2) tg_error('Please write your name.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 120) tg_error('Please write a valid email address so the editor can reach you.');
if (mb_strlen($title) < 6) tg_error('Please give your article a title (at least 6 letters).');
if (mb_strlen($body) < 300) tg_error('Please write at least 300 characters so the editor can judge your work.');
if (empty($d['consent'])) tg_error('Please tick the box to confirm that the work is your own.');
$links = []; foreach (array_slice((array)($d['links'] ?? []), 0, 3) as $u) { $u = tg_comm_url((string)$u); if ($u !== '') $links[] = $u; }
$id = substr(bin2hex(random_bytes(6)), 0, 10);
tg_update_json('submissions.json', function ($all) use ($id, $name, $org, $email, $kind, $title, $body, $links) {
    $all = is_array($all) ? array_values(array_filter($all, 'is_array')) : [];
    if (count($all) >= 600) tg_error('The inbox is full right now. Please try again later.', 503);
    $all[] = ['id' => $id, 'at' => gmdate('c'), 'status' => 'pending', 'name' => $name, 'org' => $org, 'email' => $email, 'kind' => $kind, 'title' => $title, 'body' => $body, 'links' => $links];
    return $all;
}, []);
tg_json(['ok' => true]);
