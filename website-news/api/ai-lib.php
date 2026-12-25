<?php
// AI helpers for the newspaper edition (same provider settings format as the main Tech Guardians website).
// Settings live in api/data/ai-config.json (never served to browsers). You can copy that file from the main website:
//   {"providers":[{"id":"p1","type":"gemini|openai|anthropic","baseUrl":"https://...","model":"...","apiKey":"...","enabled":true}]}
require_once __DIR__ . '/lib.php';

/** Providers that have a key and a model, in the order they should be tried. */
function tg_ai_providers(): array
{
    if (!tg_site_cfg()['aiEnabled']) return [];
    $c = tg_read_json('ai-config.json', []);
    $out = [];
    foreach ((array)($c['providers'] ?? []) as $p) {
        if (!is_array($p) || ($p['enabled'] ?? true) === false) continue;
        if (trim((string)($p['apiKey'] ?? '')) === '' || trim((string)($p['model'] ?? '')) === '' || trim((string)($p['baseUrl'] ?? '')) === '') continue;
        $out[] = $p;
    }
    return $out;
}

/** POST JSON to a provider. Returns [status, decoded body or null, raw error]. */
function tg_ai_post(string $url, array $headers, array $body): array
{
    if (!tg_public_url($url)) return [0, null, 'The provider address is not a public https:// URL.'];
    $ch = curl_init($url);
    tg_curl_pin($ch, $url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_CONNECTTIMEOUT => 8, CURLOPT_TIMEOUT => 60,
        CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json'], $headers),
        CURLOPT_POSTFIELDS => json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);
    $raw = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($raw === false) return [0, null, $err ?: 'No response'];
    return [$code, json_decode((string)$raw, true), $code >= 400 ? mb_substr((string)$raw, 0, 300) : ''];
}

/** Ask one provider. $msgs = [['role' => 'user'|'assistant', 'content' => '...'], ...]. Returns [reply, error]. */
function tg_ai_ask(array $p, string $system, array $msgs, int $maxTokens): array
{
    $key = (string)($p['apiKey'] ?? '');
    $model = trim((string)($p['model'] ?? ''));
    $base = rtrim(trim((string)($p['baseUrl'] ?? '')), '/');
    if ($key === '' || $model === '') return ['', 'API key or model is missing.'];
    if (!preg_match('#^https://#i', $base)) return ['', 'The provider address must start with https://'];
    $type = (string)($p['type'] ?? 'openai');

    if ($type === 'gemini') {
        $contents = array_map(fn($m) => ['role' => $m['role'] === 'assistant' ? 'model' : 'user', 'parts' => [['text' => $m['content']]]], $msgs);
        [$code, $d, $err] = tg_ai_post($base . '/models/' . rawurlencode($model) . ':generateContent', ['x-goog-api-key: ' . $key], [
            'systemInstruction' => ['parts' => [['text' => $system]]],
            'contents' => $contents,
            'generationConfig' => ['maxOutputTokens' => $maxTokens],
        ]);
        $text = '';
        foreach ((array)($d['candidates'][0]['content']['parts'] ?? []) as $part) $text .= (string)($part['text'] ?? '');
        if ($code === 200 && trim($text) !== '') return [trim($text), ''];
        return ['', "HTTP $code " . ($d['error']['message'] ?? $err ?: 'empty answer')];
    }

    if ($type === 'anthropic') {
        // Claude Messages API. On a safety decline the API retries on a fallback model by itself.
        [$code, $d, $err] = tg_ai_post($base . '/messages', [
            'x-api-key: ' . $key,
            'anthropic-version: 2026-10-21',
            'anthropic-beta: server-side-fallback-2026-07-01',
        ], [
            'model' => $model,
            'max_tokens' => $maxTokens,
            'system' => $system,
            'messages' => $msgs,
            'output_config' => ['effort' => 'low'], // chat answers: fast and short
            'fallbacks' => 'default',
        ]);
        if ($code === 200 && ($d['stop_reason'] ?? '') === 'refusal') return ['', 'The model declined this question.'];
        $text = '';
        foreach ((array)($d['content'] ?? []) as $block) if (($block['type'] ?? '') === 'text') $text .= (string)$block['text'];
        if ($code === 200 && trim($text) !== '') return [trim($text), ''];
        return ['', "HTTP $code " . ($d['error']['message'] ?? $err ?: 'empty answer')];
    }

    // OpenAI-compatible: Groq, OpenAI, OpenRouter, Mistral, DeepSeek, …
    $headers = ['Authorization: Bearer ' . $key];
    if (stripos($base, 'openrouter.ai') !== false) $headers[] = 'X-Title: Cyber Fouji Samachar';
    [$code, $d, $err] = tg_ai_post($base . '/chat/completions', $headers, [
        'model' => $model,
        'messages' => array_merge([['role' => 'system', 'content' => $system]], $msgs),
        'max_tokens' => $maxTokens,
    ]);
    $text = (string)($d['choices'][0]['message']['content'] ?? '');
    if ($code === 200 && trim($text) !== '') return [trim($text), ''];
    return ['', "HTTP $code " . ($d['error']['message'] ?? $err ?: 'empty answer')];
}

