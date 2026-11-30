<?php
// Tech Guardians News - configuration. No database: the news cache is a JSON file in api/data/.
define('TG_DATA_DIR', __DIR__ . '/data');
// How long fetched news feeds are cached, in seconds.
const TG_NEWS_CACHE_SECONDS = 300;

// Secret for the optional daily cron job (see README). Leave empty to disable. Example: const TG_CRON_KEY = 'a-long-random-text';
const TG_CRON_KEY = '';

// Admin login for /admin/ (manage the newspaper). The password is stored only as a bcrypt hash.
// First sign-in uses the temporary password from README.txt; you are forced to choose a new one, which is then saved in api/data/admin.json.
const TG_ADMIN_USERNAME = 'admin';
const TG_ADMIN_PASSWORD_HASH = '$2y$12$2IkhfYphldreboCf.3GoE.5jk6JDui.1UU5hb83TpQTOTDuWShmu6';
