THE TECH GUARDIANS TIMES - separate newspaper website
=====================================================
A daily digital newspaper (own sub-domain, e.g. news.yourdomain.com) with the main Tech Guardians header and footer:
 - Front Page: top story + sections (Cyber Crime & Fraud, Cyber Security, AI & Security, Alerts, Quantum), tip of the day, 1930 helpline
 - TOP 20 STORIES every day, rewritten by AI in newspaper style (simple English + Hindi headline, "Why it matters", "What to do"),
   each linking to the original publisher
 - E-Paper: a flip-book edition (page turn, swipe, keyboard) + "Save as PDF" (print every page)
 - Album: every past edition is kept; open any date
 - Live Wire: all live headlines with search and desks
 - Installable app (PWA) with offline page

HOW THE AI PART WORKS (honest notes)
 - The first visitor of the day (or your cron job) starts today's edition. It takes about 1-3 minutes; visitors see yesterday's edition meanwhile.
 - AI is told to use ONLY the facts in the published report and to link to the source. AI can still make mistakes, so the paper says
   "AI can make mistakes - check the original report". Do not remove that note.
 - Without an AI key the paper still publishes every day, using the short summaries from the reports (no AI text).

DEPLOY ON HOSTINGER
1. hPanel -> Domains -> Subdomains: create  news.YOURDOMAIN  (note its folder, e.g. public_html/news). Turn SSL on, Force HTTPS on.
2. PHP 8.1 or newer with curl and zip (hPanel -> Advanced -> PHP Configuration).
3. File Manager (Show hidden files ON): open the sub-domain folder. Upload "website-news.zip" INTO that folder and Extract there (right-click -> Extract
   -> destination = that same folder). Never use Move/Copy -> Replace on folders. Delete the zip afterwards.
4. Make api/data writable (permission 755, or 775 if nothing saves).
5. Edit js/config.js: mainSite = your main website address (menu and footer links use it).
6. AI key: copy your main website's  api/data/ai-config.json  into this site's api/data/ folder (same format).
   Or create api/data/ai-config.json from api/ai-config.sample.json (fill the model id and your free API key from aistudio.google.com or console.groq.com).
   Keys never reach browsers (api/data is blocked from the web).
7. Open https://news.YOURDOMAIN  -> the first edition appears in a minute or two.

OPTIONAL: PUBLISH AT A FIXED TIME (so nobody waits)
 - Edit api/config.php: set  const TG_CRON_KEY = 'a-long-random-text';
 - hPanel -> Advanced -> Cron Jobs -> add (daily, e.g. 06:00):
       curl -s "https://news.YOURDOMAIN/api/edition.php?make=1&key=a-long-random-text" >/dev/null
   (add &force=1 to rebuild today's edition after you add an AI key)

IF NEWS DOES NOT LOAD: check PHP version, that api/data is writable, and that the sub-domain has SSL. Open /api/news.php?feed=global in the browser: it should show JSON.
EXTRA SAFETY (optional): Cloudflare in front; then create an empty file api/data/behind-cloudflare so visitor IPs are read correctly.
APP: on a phone open the site -> Install. For a Play Store APK use pwabuilder.com with https://news.YOURDOMAIN
