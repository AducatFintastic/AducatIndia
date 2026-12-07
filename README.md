# EduCat India: programme pages and lead capture

Static programme pages for **/dba-program**, **/honorary-dba** and **/phd-program**, a server-side enquiry endpoint on Vercel, and a Google Apps Script that writes leads to Google Sheets and sends acknowledgement emails.

## Structure
| Path | Purpose |
|---|---|
| `content/site.mjs` | Partner universities, fees, form options. **Only sourced facts.** |
| `content/pages.mjs` | Page copy, FAQs, metadata |
| `content/forms.mjs` | Fields for the three forms |
| `scripts/build.mjs` | Generates the HTML pages, sitemap, robots.txt |
| `api/enquiry.js` | `POST /api/enquiry`: validation, spam checks, rate limit, forwards to Apps Script |
| `apps-script/Code.gs` | Google Sheet intake: Lead ID, duplicate check, scoring, emails |
| `assets/js/enquiry.js` | UTM capture, client validation, dataLayer events |
| `assets/js/analytics.js` | Loads GTM once `GTM_ID` is set |

Edit content, then run `npm run generate` and commit the generated HTML.

## Tests
```
npm test                      # API, Apps Script and page checks (no network)
node tests/e2e/server.js . &  # local Vercel stand-in + mock Apps Script
NODE_PATH=$(npm root -g) node tests/e2e/run.js   # Playwright: submits all three forms
```

## Go-live setup
1. **Google Sheet**: open the leads Sheet → Extensions → Apps Script → paste `apps-script/Code.gs`.
2. Script Properties: `SHARED_SECRET` (long random string) and `TEAM_EMAIL`.
3. Run `setup()` once, then Deploy → Web app (Execute as: Me, Access: Anyone). Copy the `/exec` URL.
4. **Vercel** env vars (Production + Preview): `APPS_SCRIPT_URL`, `APPS_SCRIPT_SECRET` (same as `SHARED_SECRET`).
5. Set `GTM_ID` in `assets/js/analytics.js` when the GTM container exists.

## Content rules
- No university, accreditation, recognition, fee or duration claim without a source noted in `content/site.mjs`.
- The Honorary DBA page never shows prices and always shows the disclaimer.
- No testimonials, ratings or statistics unless verifiable.
