<?php
// Public list of your own advertisements (made in /admin/ > Ads). Read only.
require_once __DIR__ . '/lib.php';
header('Cache-Control: no-cache');
$c = tg_custom_ads();
tg_json(['builtin' => $c['builtin'], 'ads' => array_values(array_filter($c['ads'], fn($a) => $a['on']))]);
