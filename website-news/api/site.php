<?php
// Public site settings for the front end (title, tagline, announcement, WhatsApp link, credit line, custom tips).
require_once __DIR__ . '/lib.php';
$c = tg_site_cfg();
header('Cache-Control: no-cache');
tg_json([
    'title' => $c['title'], 'tagline' => $c['tagline'], 'announcement' => $c['announcement'], 'publishAt' => $c['publishAt'] ?? '5:30 AM IST', 'paperAds' => !empty($c['paperAds']), 'paperPhoto' => !empty($c['paperPhoto']), 'whatsapp' => $c['whatsapp'], 'helpline' => $c['helpline'],
    'learnUrl' => $c['learnUrl'], 'instagram' => $c['instagram'], 'youtube' => $c['youtube'], 'donateOn' => (bool)$c['donateOn'], 'donateLabel' => $c['donateLabel'], 'donateHeading' => $c['donateHeading'], 'donateMessage' => $c['donateMessage'], 'donateUpi' => $c['donateUpi'], 'donateShowUpi' => !empty($c['donateShowUpi']), 'donatePayee' => $c['donatePayee'], 'donateQr' => $c['donateQr'], 'donateAmounts' => array_values((array)$c['donateAmounts']),
    'creditNote' => $c['creditNote'], 'creditName' => $c['creditName'], 'creditTitle' => $c['creditTitle'], 'hindi' => $c['hindi'],
    'tips' => array_values(array_filter((array)$c['tips'], fn($t) => is_array($t) && !empty($t['en']))),
]);
