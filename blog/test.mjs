// Browser checks for every built guide. Usage: node blog/test.mjs [screenshot-dir]
// Site assets are fetched from the live site; the enquiry API is mocked, so no lead is created.
import { createRequire } from 'node:module';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = join(dirname(fileURLToPath(import.meta.url)), 'dist');
const SHOTS = process.argv[2];
const LIVE = 'https://www.educatindia.com';
const slugs = readdirSync(join(DIST, 'guides')).map((f) => f.replace('.html', ''));
const live = (p) => execFileSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', LIVE + p]).toString();
const browser = await chromium.launch();
const seenTitles = new Set();
const linkCache = {};

for (const slug of slugs) {
  for (const [size, viewport] of [['desktop', { width: 1366, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    const errors = [];
    let lead;
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', async (route) => {
      const u = new URL(route.request().url());
      if (u.pathname === '/api/enquiry') { lead = route.request().postDataJSON(); return route.fulfill({ json: { ok: true, leadId: 'TEST-1' } }); }
      if (u.origin !== LIVE) return /fonts\.(googleapis|gstatic)/.test(u.host) ? route.continue() : route.abort();
      const file = join(DIST, u.pathname + (u.pathname.startsWith('/guides/') ? '.html' : ''));
      if (existsSync(file) && !file.endsWith('/')) return route.fulfill({ body: readFileSync(file), contentType: file.endsWith('.html') ? 'text/html' : 'image/webp' });
      return route.continue();
    });
    await page.goto(`${LIVE}/guides/${slug}`, { waitUntil: 'load' });
    for (let y = 0; y < 14000; y += 700) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(25); }
    await page.waitForTimeout(400);

    assert.equal(await page.locator('h1').count(), 1, 'one h1');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 0, `${slug} ${size}: page overflows by ${overflow}px`);
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src));
    assert.deepEqual(broken, [], 'images load');
    if (SHOTS) { await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: join(SHOTS, `${slug}-${size}.png`), fullPage: true }); }

    if (size === 'desktop') {
      const title = await page.title();
      const desc = await page.getAttribute('meta[name=description]', 'content');
      assert.ok(!seenTitles.has(title)); seenTitles.add(title);
      console.log(slug, '| title', title.length, '| description', desc.length);
      assert.ok(desc.length <= 165, 'description length');
      for (const j of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(j);
      const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('main a[href]')].map((a) => a.getAttribute('href')))]);
      for (const h of links) {
        if (h.startsWith('#')) assert.ok(await page.locator(`[id="${h.slice(1)}"]`).count(), `anchor ${h}`);
        else if (h.startsWith('/')) {
          const p = h.split('#')[0];
          if (!slugs.includes(p.replace('/guides/', ''))) assert.equal(linkCache[p] ??= live(p), '200', `link ${p}`);
        }
      }
    }
    const form = page.locator('form.lead-form');
    await form.locator('button[type=submit]').click();
    assert.ok(await form.locator('.has-error').count(), 'empty form is rejected');
    assert.equal(lead, undefined);
    for (const el of await form.locator('input[required]:not([type=checkbox]), textarea[required]').all()) {
      const n = await el.getAttribute('name');
      await el.fill({ email: 'test@example.com', phone: '9876543210', linkedinUrl: 'https://example.com' }[n] || 'Test entry for the browser check, please ignore this text');
    }
    for (const el of await form.locator('select[required]').all()) if (!(await el.inputValue())) await el.selectOption({ index: 1 });
    await form.locator('[name=consent]').check();
    await form.locator('button[type=submit]').click();
    await page.waitForURL('**/thank-you**');
    assert.ok(lead.sourcePage.endsWith(slug), 'lead records its source page');
    assert.deepEqual(errors, [], 'no script errors');
    console.log(`  ${size}: ok (${lead.programme})`);
    await page.close();
  }
}
await browser.close();
