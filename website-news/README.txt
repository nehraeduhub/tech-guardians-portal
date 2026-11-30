THE TECH GUARDIANS TIMES - separate newspaper website
=====================================================
A fully SEPARATE daily digital newspaper (own domain or sub-domain, e.g. news.yourdomain.com), same look as Tech Guardians, no links to your main site:
 - Front Page: top story + sections (Cyber Crime & Fraud, Cyber Security, AI & Security, Alerts, Quantum), tip of the day, 1930 helpline
 - TOP 20 STORIES every day, rewritten by AI in newspaper style (simple English + Hindi headline, "Why it matters", "What to do"),
   each linking to the original publisher
 - E-Paper: a flip-book edition (page turn, swipe, keyboard) + "Save as PDF" (print every page)
 - Album: every past edition is kept; open any date
 - Live Wire: all live headlines with search and desks
 - Installable app (PWA) with offline page

ADMIN PANEL  ->  https://news.YOURDOMAIN/admin/
 - First sign-in:  user name  admin   and the TEMPORARY password given to you in the chat message with this package.
   You are forced to choose your own new password at once (12+ characters, a-z, A-Z, 0-9). The temporary password stops working after that.
 - Dashboard: today's edition status, AI status, last cron run (+ the exact cron command for your server), server health, one-click "Write today's edition now".
 - Editions: open any edition and edit every story (headline, Hindi headline, text, why it matters, what to do, section, links, picture), reorder, make lead, hide, delete, add your own story, delete an edition.
 - AI setup: add / remove AI providers (Gemini, Groq, OpenAI, Claude, OpenRouter, Mistral, DeepSeek), paste keys (never shown again), Test button.
 - News sources: switch built-in sources on/off, add your own RSS feeds.
 - Site & footer: newspaper name, tagline, announcement bar, WhatsApp link, helpline, footer credit (RJ Nehra - Master in Cyber Security), stories per edition, AI on/off, Hindi on/off,
   your own AI instructions, block words, your own daily cyber tips.
 - Security & backup: change password, download a full backup zip, sign-in/activity log. Wrong passwords: 8 tries per 15 minutes per address, then blocked.
 - Keep the /admin/ address private. Cloudflare in front of the site is a good extra layer.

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
5. (Optional) js/config.js: change the WhatsApp support link. This website does not link to any other website of yours - it is fully separate.
5b. AI key (or simply paste it later in /admin/ -> AI setup): copy your main website's  api/data/ai-config.json  into this site's api/data/ folder (same format).
   Or create api/data/ai-config.json from api/ai-config.sample.json (fill the model id and your free API key from aistudio.google.com or console.groq.com).
   Keys never reach browsers (api/data is blocked from the web).
6. Open https://news.YOURDOMAIN  -> the first edition appears in a minute or two.

SET UP THE DAILY CRON JOB (so the new edition is ready every morning)  <- recommended
 1. hPanel -> Websites -> Manage (your news sub-domain) -> Advanced -> Cron Jobs.
 2. Find your folder path: File Manager -> right-click the sub-domain folder -> the path is shown (looks like
        /home/u123456789/domains/news.yourdomain.com/public_html      or      /home/u123456789/public_html/news )
    Hostinger's Cron Jobs page also shows the same /home/uXXXXXXXXX/ prefix as an example.
 3. Add a new cron job:
        Type: PHP     (if only a "Command" box exists, use the full command below)
        Command / file: /home/u123456789/domains/news.yourdomain.com/public_html/api/cron.php
        Schedule: once a day at 06:00   (minute 0, hour 6, every day, every month, every weekday)
    Full command form:   php /home/u123456789/domains/news.yourdomain.com/public_html/api/cron.php
    (replace the path with YOUR path; the file is api/cron.php inside the news site)
 4. The cron page shows the server time zone. Edition dates are always India time, so pick any hour between 06:00 and 08:00 India time.
 5. Optional second run in the evening (e.g. 18:00) is safe: it only rebuilds if the morning edition had no AI text.
 6. Test it once: click "Run now" if offered (or set the time 2 minutes ahead). Then open the site: a new edition appears.
    The cron job prints a line such as  "Edition 2026-12-01 published: 20 stories, 20 written by AI."
    If it says "AI request failed - check ai-config.json": the key or model id in api/data/ai-config.json is wrong. If it says "Not enough stories": ask Hostinger support to enable curl / outbound internet.
 7. To rebuild today's edition by hand after adding an AI key: command  php .../api/cron.php force
 (No cron? The first visitor of the day also starts the edition automatically; it just takes 1-3 minutes.)

IF NEWS DOES NOT LOAD: check PHP version, that api/data is writable, and that the sub-domain has SSL. Open /api/news.php?feed=global in the browser: it should show JSON.
EXTRA SAFETY (optional): Cloudflare in front; then create an empty file api/data/behind-cloudflare so visitor IPs are read correctly.
APP: on a phone open the site -> Install. For a Play Store APK use pwabuilder.com with https://news.YOURDOMAIN
