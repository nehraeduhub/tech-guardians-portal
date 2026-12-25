<?php
// Small shared helpers for the Cyber Fouji Samachar API (read-only, no login, no uploads).
require_once __DIR__ . '/config.php';
ini_set('display_errors', '0');
ini_set('log_errors', '1');

function tg_json($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
function tg_error(string $message, int $status = 400): void { tg_json(['error' => $message], $status); }

function tg_data_path(string $name): string
{
    if (!is_dir(TG_DATA_DIR) && !mkdir(TG_DATA_DIR, 0750, true) && !is_dir(TG_DATA_DIR)) tg_error('Server storage is not writable.', 500);
    return TG_DATA_DIR . '/' . $name;
}
function tg_read_json(string $name, $fallback = [], bool $assoc = true)
{
    $path = tg_data_path($name);
    if (!is_file($path)) return $fallback;
    $fh = fopen($path, 'rb');
    if (!$fh) return $fallback;
    flock($fh, LOCK_SH);
    $raw = stream_get_contents($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    $data = json_decode($raw === false ? '' : $raw, $assoc);
    return $data === null ? $fallback : $data;
}
function tg_update_json(string $name, callable $fn, $fallback = [], bool $assoc = true)
{
    $path = tg_data_path($name);
    $fh = fopen($path, 'c+b');
    if (!$fh) tg_error('Server storage is not writable.', 500);
    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $data = $raw ? json_decode($raw, $assoc) : null;
    if ($data === null) $data = $fallback;
    $data = $fn($data);
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $data;
}

/** Visitor address. Behind Cloudflare, CF-Connecting-IP is used (only when the request really comes from Cloudflare's header). */
function tg_client_ip(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP']) && filter_var($_SERVER['HTTP_CF_CONNECTING_IP'], FILTER_VALIDATE_IP) && is_file(TG_DATA_DIR . '/behind-cloudflare')) {
        $ip = $_SERVER['HTTP_CF_CONNECTING_IP'];
    }
    return $ip;
}

// Allow at most $max requests per IP for $bucket within $window seconds.
function tg_rate_limit(string $bucket, int $max, int $window): void
{
    $ip = tg_client_ip();
    $now = time();
    $blocked = false;
    tg_update_json("rate-$bucket.json", function ($all) use ($ip, $now, $max, $window, &$blocked) {
        foreach ($all as $k => $times) {
            $all[$k] = array_values(array_filter($times, fn($t) => $t > $now - $window));
            if (!$all[$k]) unset($all[$k]);
        }
        if (count($all[$ip] ?? []) >= $max) { $blocked = true; return $all; }
        $all[$ip][] = $now;
        return $all;
    });
    if ($blocked) tg_error('Too many requests. Please try again later.', 429);
}

// Outgoing requests may only go to public http(s) servers, never to this server or the hosting network.
function tg_public_url(string $url): bool
{
    if (!preg_match('#^https?://#i', $url) || strlen($url) > 2000) return false;
    $host = parse_url($url, PHP_URL_HOST);
    if (!is_string($host) || $host === '') return false;
    $host = trim($host, '[]');
    $ips = filter_var($host, FILTER_VALIDATE_IP) ? [$host] : (gethostbynamel($host) ?: []);
    if (!$ips) return false;
    foreach ($ips as $ip) {
        if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) return false;
    }
    return true;
}
// Pin an outgoing connection to the address just checked (stops DNS rebinding).
function tg_curl_pin($ch, string $url): void
{
    $host = parse_url($url, PHP_URL_HOST);
    if (!is_string($host) || $host === '' || filter_var(trim($host, '[]'), FILTER_VALIDATE_IP)) return;
    $port = parse_url($url, PHP_URL_PORT) ?: (stripos($url, 'https') === 0 ? 443 : 80);
    $ips = gethostbynamel($host) ?: [];
    if ($ips) curl_setopt($ch, CURLOPT_RESOLVE, ["$host:$port:" . $ips[0]]);
}


/** Site settings edited in /admin/ (stored in data/site-config.json). */
const TG_SITE_DEFAULTS = [
    'title' => 'Cyber Fouji Samachar',
    'tagline' => 'Digital News & Security Journal',
    'announcement' => '',
    'adzunaId' => '',          // optional: free API id/key from developer.adzuna.com (India private jobs)
    'adzunaKey' => '',
    'paperAds' => false,        // show advertisements in the newspaper (off by default; switch on in /admin/ > Site)
    'paperPhoto' => false,      // show the owner photo / logo badge in the newspaper footer and banners (off by default)
    'publishAt' => '5:30 AM IST',   // shown to readers: a new issue every day at this time
    'whatsapp' => 'https://api.whatsapp.com/send/?phone=15558843157&text=Hi%20Cyber%20Fouji',
    'helpline' => '1930',
    'creditNote' => 'Designed & developed by',
    'creditName' => 'RJ Nehra',
    'creditTitle' => 'Master in Cyber Security',
    'stories' => 24,          // stories in each edition: at least 20, up to 50
    'aiEnabled' => true,      // false = editions use the short report summaries, no AI text
    'hindi' => true,          // Hindi headline under each story
    'extra' => '',            // your own instructions for the AI editor
    'blockWords' => [],       // stories containing any of these words are never used
    'tips' => [],             // your own cyber tips [{en, hi}] shown before the built-in ones
    'learnUrl' => 'https://techguardians.in',   // full Tech Guardians website: learn cyber security
    'instagram' => 'https://www.instagram.com/techguardianss/',
    'youtube' => 'https://www.youtube.com/@TECHGUARDIANS_IT',
    'donateOn' => true,       // Donate button + QR window
    'donateLabel' => 'Donate',
    'donateHeading' => '',    // empty = built-in text (English, Hindi, Hinglish)
    'donateMessage' => '',
    'donateShowUpi' => false, // false = the UPI id is NOT shown on the public donate window (QR and pay button still work)
    'donateUpi' => '',        // UPI id, e.g. name@bank (makes amount-filled QR codes)
    'donatePayee' => 'Cyber Fouji',
    'donateQr' => '',         // address of an uploaded QR picture; empty = the bundled Cyber Fouji QR
    'donateAmounts' => [51, 101, 251, 501],
];
function tg_site_cfg(): array
{
    static $c = null;
    if ($c !== null) return $c;
    $f = TG_DATA_DIR . '/site-config.json';
    $saved = is_file($f) ? json_decode((string)file_get_contents($f), true) : [];
    $c = array_merge(TG_SITE_DEFAULTS, is_array($saved) ? array_intersect_key($saved, TG_SITE_DEFAULTS) : []);
    return $c;
}
function tg_site_cfg_reset(): void { /* static cache is per request */ }

// This API only answers simple GET requests (admin.php lifts this for its own POST requests).
if (!defined('TG_ALLOW_POST') && !in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['GET', 'HEAD', 'OPTIONS'], true)) tg_error('Method not allowed.', 405);

/** Your own advertisements (made in /admin/ > Ads): stored in data/ads.json. */
function tg_custom_ads(): array
{
    $d = tg_read_json('ads.json', [], true);
    $out = [];
    foreach (array_slice((array)($d['ads'] ?? []), 0, 24) as $a) {
        if (!is_array($a)) continue;
        $media = (string)($a['media'] ?? ''); $poster = (string)($a['poster'] ?? '');
        $okUrl = fn($u) => $u === '' || (bool)preg_match('#^(/uploads/ads-[a-z0-9]+\.(png|jpg|webp|svg|mp4|webm)|/img/ads/[A-Za-z0-9._-]+\.(png|jpe?g|webp|svg|mp4|webm)|https://[^\s"<>]+\.(png|jpe?g|webp|svg|mp4|webm))$#i', $u);
        if (!$okUrl($media) || !$okUrl($poster)) continue;
        $path = trim((string)($a['path'] ?? '/')); if (!preg_match('#^(/[A-Za-z0-9/_\-.?=&\#%]*|https://[^\s"<>]+)$#', $path)) $path = '/';
        $t = fn($v, $m) => mb_substr(trim(strip_tags((string)$v)), 0, $m);
        $en = (array)($a['en'] ?? []); $hi = (array)($a['hi'] ?? []);
        if ($t($en[0] ?? '', 90) === '' && $t($hi[0] ?? '', 90) === '') continue;
        $out[] = ['k' => in_array($a['k'] ?? '', ['course', 'pdf', 'tool', 'ctf', 'site'], true) ? $a['k'] : 'site', 'on' => !isset($a['on']) || !empty($a['on']), 'media' => $media, 'poster' => $poster, 'path' => $path,
            'en' => [$t($en[0] ?? '', 90), $t($en[1] ?? '', 200)], 'hi' => [$t($hi[0] ?? '', 90) ?: $t($en[0] ?? '', 90), $t($hi[1] ?? '', 200) ?: $t($en[1] ?? '', 200)]];
    }
    return ['builtin' => !isset($d['builtin']) || !empty($d['builtin']), 'ads' => $out];
}

/* ---------- community: expert interviews, careers and learning listings, reader contributions ---------- */
function tg_comm_today(): string { return gmdate('Y-m-d', time() + 19800); }   // India date
function tg_comm_ok_date(string $d): bool { return (bool)preg_match('/^\d{4}-\d{2}-\d{2}$/', $d) && checkdate((int)substr($d, 5, 2), (int)substr($d, 8, 2), (int)substr($d, 0, 4)); }
function tg_comm_img(string $u): string { return preg_match('#^(/uploads/ads-[a-z0-9]+\.(png|jpg|webp)|https://[^\s"<>]+\.(png|jpe?g|webp))$#i', $u) ? $u : ''; }
function tg_comm_url(string $u): string { $u = trim($u); return preg_match('#^https?://[^\s"<>]+$#i', $u) && strlen($u) <= 1000 ? $u : ''; }
function tg_comm_str($v, int $max): string { return mb_substr(trim(preg_replace('/\s+/u', ' ', strip_tags((string)$v))), 0, $max); }
function tg_comm_text($v, int $max): string { return mb_substr(trim(preg_replace("/[ \t]+/", ' ', preg_replace("/\r/", '', strip_tags((string)$v)))), 0, $max); }
const TG_OPP_KINDS = ['job', 'internship', 'career', 'course', 'cert', 'ctf', 'workshop', 'conference', 'webinar', 'scholarship'];
function tg_comm_interviews(): array
{
    $out = [];
    foreach (array_slice((array)tg_read_json('interviews.json', [], true), 0, 200) as $x) {
        if (!is_array($x)) continue;
        $qa = []; foreach (array_slice((array)($x['qa'] ?? []), 0, 10) as $p) { if (is_array($p) && tg_comm_str($p['q'] ?? '', 300) !== '' && tg_comm_text($p['a'] ?? '', 2500) !== '') $qa[] = ['q' => tg_comm_str($p['q'], 300), 'a' => tg_comm_text($p['a'], 2500)]; }
        $name = tg_comm_str($x['name'] ?? '', 80); if ($name === '' || !$qa) continue;
        $d = (string)($x['date'] ?? ''); if (!tg_comm_ok_date($d)) $d = tg_comm_today();
        $out[] = ['id' => preg_replace('/[^a-z0-9]/', '', strtolower((string)($x['id'] ?? ''))) ?: substr(md5($name . $d), 0, 8), 'date' => $d, 'name' => $name, 'role' => tg_comm_str($x['role'] ?? '', 100), 'org' => tg_comm_str($x['org'] ?? '', 100),
            'photo' => tg_comm_img((string)($x['photo'] ?? '')), 'topic' => tg_comm_str($x['topic'] ?? '', 160), 'topicHi' => tg_comm_str($x['topicHi'] ?? '', 160), 'intro' => tg_comm_text($x['intro'] ?? '', 700), 'introHi' => tg_comm_text($x['introHi'] ?? '', 700),
            'qa' => $qa, 'link' => tg_comm_url((string)($x['link'] ?? '')), 'on' => !isset($x['on']) || !empty($x['on'])];
    }
    usort($out, fn($a, $b) => strcmp($b['date'], $a['date']));
    return $out;
}
function tg_comm_opps(): array
{
    $out = [];
    foreach (array_slice((array)tg_read_json('opps.json', [], true), 0, 400) as $x) {
        if (!is_array($x)) continue;
        $title = tg_comm_str($x['title'] ?? '', 140); $kind = (string)($x['kind'] ?? ''); if ($title === '' || !in_array($kind, TG_OPP_KINDS, true)) continue;
        $d = (string)($x['date'] ?? ''); if ($d !== '' && !tg_comm_ok_date($d)) $d = '';
        $out[] = ['id' => preg_replace('/[^a-z0-9]/', '', strtolower((string)($x['id'] ?? ''))) ?: substr(md5($title . $kind), 0, 8), 'kind' => $kind, 'sector' => in_array($x['sector'] ?? '', ['govt', 'pvt'], true) ? $x['sector'] : '', 'title' => $title, 'org' => tg_comm_str($x['org'] ?? '', 100), 'place' => tg_comm_str($x['place'] ?? '', 80),
            'date' => $d, 'dateType' => ($x['dateType'] ?? '') === 'deadline' ? 'deadline' : 'on', 'cost' => tg_comm_str($x['cost'] ?? '', 40), 'note' => tg_comm_str($x['note'] ?? '', 260),
            'link' => tg_comm_url((string)($x['link'] ?? '')), 'featured' => !empty($x['featured']), 'on' => !isset($x['on']) || !empty($x['on'])];
    }
    return $out;
}
function tg_comm_subs(): array { $a = tg_read_json('submissions.json', [], true); return is_array($a) ? array_values(array_filter($a, 'is_array')) : []; }

