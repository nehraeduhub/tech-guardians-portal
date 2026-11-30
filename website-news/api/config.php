<?php
// Tech Guardians News - configuration. No database: the news cache is a JSON file in api/data/.
define('TG_DATA_DIR', __DIR__ . '/data');
// How long fetched news feeds are cached, in seconds.
const TG_NEWS_CACHE_SECONDS = 300;

// Secret for the optional daily cron job (see README). Leave empty to disable. Example: const TG_CRON_KEY = 'a-long-random-text';
const TG_CRON_KEY = '';
