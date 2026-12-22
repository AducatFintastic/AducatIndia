// Renders every HTML creative in blog/images/ to WebP in blog/images/out/.
// Usage: node blog/images/render.mjs [name]   (needs Playwright and ffmpeg)
import { createRequire } from 'node:module';
import { readdirSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'out');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (const f of readdirSync(HERE).filter((x) => x.endsWith('.html') && (!process.argv[2] || x === `${process.argv[2]}.html`))) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await page.goto('file://' + join(HERE, f), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const name = f.replace('.html', '');
  const png = join(OUT, name + '.png');
  await page.locator('#c').screenshot({ path: png });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '86', join(OUT, name + '.webp')]);
  rmSync(png);
  await page.close();
}
await browser.close();
