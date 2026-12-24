CYBER FOUJI TIMES - separate cyber security newspaper website
=====================================================
A daily digital cyber security newspaper (own domain or sub-domain, e.g. news.yourdomain.com), same look as Tech Guardians, with links to your learning website:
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

FREE AI SETUP (Gemini + Groq) - 5 minutes, in /admin/ -> "AI setup"
 1. Get a FREE Gemini key: open aistudio.google.com -> "Get API key". Get a FREE Groq key (back-up): console.groq.com -> API Keys.
 2. /admin/ -> AI setup -> choose "gemini" in the list, paste the key, check the model id (default gemini-2.5-flash), Save, then press Test.
 3. Add "groq" the same way (default model llama-3.3-70b-versatile), Save, Test. Gemini is tried first; if it is busy or its free limit is reached, Groq writes the story instead.
 4. If a Test says the model is unknown, open the provider's model list and paste the current model id.
 5. Dashboard -> "Write today's edition now". In 3-8 minutes the new edition appears (free plans are rate-limited, so the paper waits a little between batches).
 What the AI does: from the top stories of the day it writes each story in ENGLISH newspaper style, plus a HINDI (Devanagari) and a HINGLISH version.
 Readers switch the language with the buttons at the top of the site (English / हिन्दी / Hinglish). If a language version is missing for a story, English is shown.

HOW THE AI PART WORKS (honest notes)
 - The first visitor of the day (or your cron job) starts today's edition; visitors see yesterday's edition meanwhile.
 - AI is told to use ONLY the facts in the published report and to link to the source. AI can still make mistakes, so the paper says "AI can make mistakes - check the original report". Do not remove that note.
 - Without an AI key the paper still publishes every day, using the short summaries from the reports (English only).
 - You can edit any story (English, Hindi, Hinglish) in /admin/ -> Editions.

DONATE BUTTON (QR to support the website)
 - A "Donate" button sits at the top of the site (and in the footer). It opens a window with the Cyber Fouji payment QR, a thank-you note and (optionally) your UPI ID.
 - Manage it in /admin/ -> Site & footer -> "Donate button": switch on/off, button text, heading and message (empty = built-in English/Hindi/Hinglish text),
   payee name, UPI ID, quick amounts, and upload a new QR picture.
 - With a UPI ID the QR is generated fresh with the chosen amount filled in (Rs 51 / 101 ...) and a "Pay with a UPI app" button appears on phones.
   Without a UPI ID the QR picture is shown (the bundled Cyber Fouji QR, or the one you upload).
 - Uploaded QR pictures are saved in the folder  uploads/  - it must be writable (permission 755, or 775). The bundled default is img/donate-qr.jpg.

HOW THE ORDER IS DECIDED (most searched, viral, most viewed, top news first)
 No website shares exact "most viewed" numbers of other sites, so the paper uses the real public popularity signals instead. Each story gets a score from:
   1. COVERAGE: how many different outlets report the same story (stories about the same event are merged; big stories are everywhere)
   2. HACKER NEWS: points and comments (public hn.algolia.com API)
   3. REDDIT: upvotes and comments on r/cybersecurity, r/netsec, r/technology
   4. GOOGLE TRENDS: cyber-related searches trending in India and the USA
   5. FRESHNESS, SEVERITY (critical / actively exploited) and the trust of the publisher
 The album and the "All Stories" list are sorted by this score, highest first (page 1 = the biggest story of the day). A section cannot take more than about a third of
 the places, so the paper stays balanced. Stories show badges (Viral / Trending, "Covered by N outlets", Hacker News points, trending search) so readers see why they are on top.
 If a signal source is unreachable from your server (Reddit and Google sometimes block hosting servers), the others still work. /admin/ -> Dashboard shows which signals are working.

PDF DOWNLOAD
 - "Download PDF" (above the pages) makes a real PDF file of TODAY'S WHOLE EDITION: the front page and every story page, plus the cyber safety, glossary and about pages.
   Every page carries the Cyber Fouji logo and branding at the top, and a copyright footer "© year Cyber Fouji Times - Designed & developed by RJ Nehra - Master in Cyber Security".
   It is made in the reader's browser in the language that is selected (English, Hindi or Hinglish), takes about 10-20 seconds, and the links in the PDF ("Read the original report",
   "Learn Cyber Security") are clickable. Typical size 4-8 MB for about 28 pages. If a browser cannot make the file, it offers the print window instead.
 - The footer line comes from /admin/ -> Site & footer -> "Footer credit".

THE SITE
 - Today's Paper = a DIGITAL ALBUM in Times-of-India newspaper style: page 1 is the front page (masthead, lead story, top headlines), then ONE STORY ON EVERY PAGE,
   then the cyber safety desk, glossary and about page. Swipe left/right, tap the arrows, press the arrow keys, or scroll the mouse wheel to go to the next story.
   Pick any page from the list, go full screen, or save every page as a PDF.
 - 20 or MORE stories every day (never fewer). The number is set in /admin/ -> Site & footer -> "Stories per edition" (20 to 50, default 24).
   Tip: for more than 30 stories use the daily cron job (writing takes longer than a visitor should wait).
 - All Stories: professional news-portal view with 8 sections (Cyber Crime & Fraud, Ransomware & Data Breaches, Cyber Security, AI & Security,
   Alerts & Vulnerabilities, Quantum Security, Privacy & Policy, India Cyber Watch), search and filters.
 - Live Wire (all live headlines), Archive (album of every past edition).
 - Learn cyber security: the header button, the paper pages and the footer link to your full website (default https://techguardians.in).
   Instagram and YouTube links in the footer are the Tech Guardians channels. Change all three in /admin/ -> Site & footer.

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

IF /admin/ SAYS 403 WHEN YOU SIGN IN: the .htaccess on the server is an old copy that blocks every POST request. Replace it with the .htaccess from this package (hidden file!).

FULL-PAGE STORIES (one story per page)
- Every page = one different story: headline, photo, article, flow diagram, conclusion.
- The AI reads the real article text and writes 100-220 words + conclusion + diagram steps in English, Hindi and Hinglish.
- Repeated stories (same link or very similar headline) are dropped before the edition is built.
- The page auto-fits the text and photo size so no big empty area remains. Without a photo, a Cyber Fouji banner is used.
- Editing: Admin > Editions has Conclusion and Diagram fields for each language.
- Building an edition now takes longer (2 stories per AI request): use the daily cron job.

NEWS-PORTAL HOME (Cyber Fouji Times - Digital News & Security Journal)
- Home page = news portal: lead story, Top headlines, category blocks, search.
- "Download Newspaper" button in the header and in the banner on Home (PDF of today's edition).
- "Today's Paper" = full-page digital album (e-paper). Archive = past editions.

THEME + DONATE PRIVACY
- Default look = Tech Guardians "Guardian Pro" light theme (navy bands, orange and green accents). The dark theme is still available with the theme button.
- Admin > Site & footer > Donate: "Show the UPI ID on the public donate window" is OFF by default. The QR code and the Pay button still work.

NEWSPAPER FRONT PAGE + SURAKSHA PAGE (white paper, Hindi + English)
- Page 1 = front page: masthead, 3 teaser boxes, lead story (English + Hindi headline, photo, key takeaways, action plan), helpline strip.
- Page 2 = Suraksha Page: scam of the day, case study (illustrative), cyber tip, mobile setting, family corner, quiz with answer.
- The daily boxes come from js/bank.js (rotates by date). You can add or edit items there.

BROADSHEET E-PAPER (newspaper size 12.5 x 22 inch, not A4)
- Page 1 front page (lead + 3 stories), page 2 Suraksha page, then 4 stories per page, last page = Cyber safety desk.
- 20 stories = 8 pages. Every story has a photo (a drawn picture is used when the source has none) and a 50-150 word conclusion.
- PDF and print use the same newspaper size. Tap a story to read it full size.
- The AI now writes the 60-140 word conclusion: regenerate today's edition from admin to get it.

ADVERTISEMENTS + DAILY FRESH CONTENT
- 14 Tech Guardians ads (courses, tools, website) with photos live in js/bank.js and img/ads/. A different set is shown on every page every day.
- Story + conclusion are printed as one article (no "Conclusion" heading).
- The paper fetches each article's own photo (og:image); a drawn picture is used only when none is found.
- Stories printed in the last 4 days are not repeated. The Suraksha page boxes are written fresh by the AI each day (saved in the edition as "pack"); bank.js is the backup.

AD PLACEMENT
- Ads can sit along the bottom, as a band in the middle of the page, or as a side column (left or right). The place changes by date and page number.
- 20 ads in js/bank.js: courses, tools, website pages, Cyber Range / CTF-style labs, blog, news portal, events. Edit freely; photos are in img/ads/.
- Ad text shrinks automatically to fit its box, so nothing runs out of the frame.

AD SHAPES, NO REPEATS, ADS ON THE WEBSITE
- Ad photos are shown in circles and squares (they alternate).
- 24 ads now. In one newspaper no ad repeats: they are dealt one by one from a list that is rotated by date.
- The same Tech Guardians ads also appear on the website Home page (between sections) and under each opened story; the website list is separate from the newspaper list.

ZOOM, PAGE LAYOUTS, MORE ADS
- The newspaper can be zoomed: - / + / 100% buttons, Ctrl+wheel, double click (double tap), + and - keys, pinch on phones.
- Five different inside-page layouts (grid + ad strip, ad band in the middle, ad side column, big lead story on top, L-shape). Neighbouring pages never use the same layout and the layouts change every day.
- 30 ads: courses, PDF handbooks (each one), tools (each one), CTF / Cyber Range labs, website pages. Ads are dealt in turn from every group, so a paper always has courses, handbooks, tools and CTF ads and no ad repeats.

BOXED NEWS STYLE, REAL PHOTOS ONLY, LANGUAGE FIX
- All news pages now use the same boxed style as the Suraksha page (coloured top bar, soft tint, section icon).
- A photo is shown only when the story has a real photo that loads. If not, the photo is left out and the text takes the space (no drawn pictures).
- Language fix: with English selected the front page (headline, article, teasers, boxes) and the ads are English only; Hindi shows only when Hindi is selected. The Suraksha page stays Hindi + English.

ATTRACTIVE ADS (PICTURE / SVG / VIDEO), SURAKSHA PAGE LAST + LANGUAGE
- Ads are dark gradient banners with a kind ribbon (COURSE, PDF HANDBOOK, TOOL, CTF LAB) and a bright button.
- Admin > Ads: add your own ads with a PNG/JPG/WEBP picture, a plain SVG (checked, no scripts) or a short MP4/WEBM video (up to ~6 MB; bigger ones by File Manager into uploads/). A video plays by itself (muted, looping) on screen; the PDF uses its poster picture.
- Your ads are stored in api/data/ads.json and served by api/ads.php.
- The Suraksha page is now the LAST page and follows the chosen language (English / Hindi). Case studies now have English text too.

=== Community update (daily issue, Issues tab, Careers, Learn, Experts, Stay Safe, Write for us) ===
* New website tabs under the header: Careers, Learn, Experts, Stay Safe, Write for us. "Archive" is now "Issues" (every past issue: Read + Download PDF; upcoming dates).
* Admin > Interviews / Careers & learning / Contributions: you enter REAL interviews, jobs (Government or Private, location, apply link), events and approve student articles. Nothing is invented by the site.
* Admin > Site & footer: "New issue published daily at" (shown to readers).
* The paper has two new pages: Expert Voices and Careers & Learning. Stories show other outlets as references; the reader shows "Sources & references" and a "How it works" diagram.
* New files: api/community.php, api/submit.php, js/hub.js, js/learn-seed.js. The seed list holds official recruitment and learning portals - always check the official page for live vacancies and dates.
