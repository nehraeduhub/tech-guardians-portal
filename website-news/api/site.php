<?php
// Public site settings for the front end (title, tagline, announcement, WhatsApp link, credit line, custom tips).
require_once __DIR__ . '/lib.php';
$c = tg_site_cfg();
header('Cache-Control: no-cache');
tg_json([
    'title' => $c['title'], 'tagline' => $c['tagline'], 'announcement' => $c['announcement'], 'whatsapp' => $c['whatsapp'], 'helpline' => $c['helpline'],
    'creditNote' => $c['creditNote'], 'creditName' => $c['creditName'], 'creditTitle' => $c['creditTitle'], 'hindi' => $c['hindi'],
    'tips' => array_values(array_filter((array)$c['tips'], fn($t) => is_array($t) && !empty($t['en']))),
]);
