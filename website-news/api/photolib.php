<?php
// Photo library for the newspaper: free-licence photos (CC0, public domain, CC BY, CC BY-SA) from Wikimedia Commons,
// downloaded ONCE into uploads/library/<topic>/ on this server and then reused, so every story has a photo without any
// live lookup. Each photo keeps its author and licence for the caption.
//   - the daily cron / edition build fills the library a little at a time (tg_lib_fill)
//   - /admin/ > Site > "Photo library" has a button to download more
//   - tg_lib_pick() gives each story a photo that matches its topic (never the same photo twice in one edition)
require_once __DIR__ . '/lib.php';

const TG_LIB_DIR = __DIR__ . '/../uploads/library';
const TG_LIB_TOPICS = [
    'cybercrime' => ['hacker', 'cybercrime', 'computer criminal hooded', 'laptop dark room'],
    'breach' => ['server room', 'data breach', 'data center cables'],
    'security' => ['cyber security', 'padlock computer', 'computer security', 'information security'],
    'ai' => ['artificial intelligence', 'robot', 'machine learning'],
    'alert' => ['source code screen', 'programming code', 'warning sign computer'],
    'quantum' => ['quantum computer', 'microchip', 'processor chip'],
    'privacy' => ['privacy', 'surveillance camera', 'fingerprint scanner', 'data protection'],
    'india' => ['India technology', 'Bangalore IT park', 'India smartphone user', 'Digital India'],
    'bank' => ['ATM machine', 'credit card payment', 'online banking', 'bank branch'],
    'mobile' => ['smartphone', 'mobile phone user', 'messaging app phone'],
    'network' => ['network cable', 'wifi router', 'internet cables'],
    'newsroom' => ['newspaper', 'journalist', 'press conference'],
    'police' => ['police officers', 'forensic investigation', 'police station'],
    'students' => ['students computer lab', 'classroom laptop', 'career fair', 'job interview'],
    'cloud' => ['cloud computing', 'data center'],
    'email' => ['email on laptop', 'keyboard typing', 'office computer'],
];
const TG_LIB_KEYS = [
    'bank' => '/\b(bank|upi|atm|card|payment|loan|rbi|fintech|wallet)\b/i', 'mobile' => '/\b(whatsapp|android|iphone|ios|sms|mobile|smartphone|telegram|app)\b/i',
    'network' => '/\b(wi-?fi|router|ddos|network|vpn|firewall|botnet)\b/i', 'police' => '/\b(police|arrest|court|cbi|ncb|investigat|jail|accused)\b/i',
    'ai' => '/\b(ai|a\.i\.|llm|gpt|chatgpt|deepfake|machine learning|agentic)\b/i', 'quantum' => '/\bquantum|pqc|qubit\b/i',
    'privacy' => '/\b(privacy|gdpr|dpdp|surveillance|biometric|aadhaar)\b/i', 'cloud' => '/\b(cloud|aws|azure|saas|kubernetes)\b/i',
    'students' => '/\b(student|career|job|interview|college|school|university)\b/i', 'email' => '/\b(email|phish|inbox|spam)\b/i', 'breach' => '/\b(ransomware|breach|leak|stolen data|exposed)\b/i', 'india' => '/\b(india|indian|cert-in|delhi|mumbai|bengaluru)\b/i',
];
const TG_LIB_SECTION = ['crime' => 'cybercrime', 'breach' => 'breach', 'security' => 'security', 'ai' => 'ai', 'alert' => 'alert', 'quantum' => 'quantum', 'privacy' => 'privacy', 'india' => 'india'];

function tg_lib_index(): array { $i = tg_read_json('photolib.json', null); return is_array($i) && isset($i['topics']) ? $i : ['topics' => [], 'updated' => 0]; }
function tg_lib_count(?array $i = null): int { $i = $i ?? tg_lib_index(); $n = 0; foreach ($i['topics'] as $l) $n += count($l); return $n; }

/** Pick a photo-search result list for one phrase (JSON of the Commons API) and keep only the free-licence, big enough pictures. */
function tg_lib_parse(array $d): array
{
    $out = [];
    foreach ((array)($d['query']['pages'] ?? []) as $pg) {
        $ii = $pg['imageinfo'][0] ?? null; if (!$ii) continue;
        if (!in_array($ii['mime'] ?? '', ['image/jpeg', 'image/png'], true) || ($ii['width'] ?? 0) < 900 || ($ii['height'] ?? 0) < 500) continue;
        $thumb = (string)($ii['thumburl'] ?? ''); if (!preg_match('#^https://upload\.wikimedia\.org/#', $thumb)) continue;
        $m = $ii['extmetadata'] ?? []; $lic = trim(strip_tags((string)($m['LicenseShortName']['value'] ?? '')));
        if (!preg_match('/^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+)/i', $lic)) continue;
        $who = trim(preg_replace('/\s+/', ' ', strip_tags((string)($m['Artist']['value'] ?? ''))));
        $out[] = ['url' => $thumb, 'credit' => 'Photo: ' . ($who !== '' ? mb_substr($who, 0, 40) . ' / ' : '') . 'Wikimedia Commons (' . mb_substr($lic, 0, 18) . ')', 'mime' => $ii['mime']];
    }
    return $out;
}
function tg_lib_http(string $url, int $max): ?string
{
    if (!tg_public_url($url)) return null;
    $ch = curl_init($url); tg_curl_pin($ch, $url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_TIMEOUT => 20, CURLOPT_ENCODING => '', CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_USERAGENT => 'CyberFoujiSamachar/1.0 (https://techguardians.in; free-licence photo library)']);
    $r = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return (is_string($r) && $code === 200 && strlen($r) <= $max) ? $r : null;
}
/** Download up to $maxNew new photos (a few for each topic that has fewest). Returns how many were added. */
function tg_lib_fill(int $maxNew = 24, int $seconds = 45): int
{
    $t0 = microtime(true); $idx = tg_lib_index(); $added = 0;
    @mkdir(TG_LIB_DIR, 0755, true); if (!is_dir(TG_LIB_DIR) || !is_writable(TG_LIB_DIR)) return 0;
    $topics = array_keys(TG_LIB_TOPICS); usort($topics, fn($a, $b) => count($idx['topics'][$a] ?? []) <=> count($idx['topics'][$b] ?? []));
    foreach ($topics as $tp) {
        if ($added >= $maxNew || microtime(true) - $t0 > $seconds) break;
        $have = $idx['topics'][$tp] ?? []; if (count($have) >= 14) continue;
        $seen = array_flip(array_column($have, 'src'));
        $qs = TG_LIB_TOPICS[$tp]; $q = $qs[count($have) % count($qs)];
        $raw = tg_lib_http('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=25&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=1100&format=json&gsrsearch=' . rawurlencode($q . ' filetype:bitmap'), 2000000);
        $res = $raw ? tg_lib_parse(json_decode($raw, true) ?: []) : []; $take = 0;
        foreach ($res as $p) {
            if ($take >= 4 || $added >= $maxNew || microtime(true) - $t0 > $seconds) break;
            if (isset($seen[$p['url']])) continue;
            $bin = tg_lib_http($p['url'], 3500000); if (!$bin) continue;
            $info = @getimagesizefromstring($bin); if (!$info || $info[0] < 800 || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG], true)) continue;
            $ext = $info[2] === IMAGETYPE_PNG ? 'png' : 'jpg'; $f = $tp . '/' . substr(sha1($p['url']), 0, 12) . '.' . $ext;
            @mkdir(TG_LIB_DIR . '/' . $tp, 0755, true); if (@file_put_contents(TG_LIB_DIR . '/' . $f, $bin) === false) continue;
            $idx['topics'][$tp][] = ['f' => $f, 'c' => $p['credit'], 'src' => $p['url']]; $seen[$p['url']] = 1; $take++; $added++;
        }
    }
    if ($added) { $idx['updated'] = time(); tg_update_json('photolib.json', fn() => $idx, null); }
    return $added;
}
/** The topic of a story: its words first, then its section. */
function tg_lib_topic(array $s): string
{
    $txt = (string)($s['title'] ?? $s['headline'] ?? '') . ' ' . (string)($s['summary'] ?? '');
    foreach (TG_LIB_KEYS as $tp => $rx) if (preg_match($rx, $txt)) return $tp;
    return TG_LIB_SECTION[$s['_sec'] ?? ($s['section'] ?? '')] ?? 'security';
}
/** A photo for a story: ['url' => '/uploads/library/...', 'credit' => ...]. $used = files already taken in this edition. */
function tg_lib_pick(array $s, array &$used, string $date): ?array
{
    $idx = tg_lib_index(); if (!tg_lib_count($idx)) return null; $tp = tg_lib_topic($s);
    $order = array_merge([$tp], ['security', 'alert', 'network', 'breach', 'cybercrime', 'cloud', 'email', 'mobile', 'newsroom'], array_keys($idx['topics']));
    $day = (int)floor(strtotime($date . ' 00:00:00 UTC') / 86400); $seed = crc32((string)($s['title'] ?? $s['headline'] ?? '')) + $day;
    foreach (array_unique($order) as $t) {
        $l = array_values(array_filter($idx['topics'][$t] ?? [], fn($x) => empty($used[$x['f']]) && is_file(TG_LIB_DIR . '/' . $x['f']))); if (!$l) continue;
        $x = $l[$seed % count($l)]; $used[$x['f']] = 1;
        return ['url' => '/uploads/library/' . $x['f'], 'credit' => $x['c']];
    }
    return null;
}
