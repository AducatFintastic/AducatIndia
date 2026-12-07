const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const pages = ['dba-program.html', 'honorary-dba.html', 'phd-program.html'];

test('each programme page has one H1, unique title/description and a canonical', () => {
  const titles = new Set(), descs = new Set();
  for (const p of pages) {
    const html = read(p);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, p);
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    descs.add(html.match(/name="description" content="(.*?)"/)[1]);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://www.educatindia.com/${p.replace('.html', '')}">`));
    const t = html.match(/<title>(.*?)<\/title>/)[1].replace(/&amp;/g, '&');
    assert.ok(t.length <= 65, `${p} title length ${t.length}`);
  }
  assert.equal(titles.size, 3);
  assert.equal(descs.size, 3);
});

test('JSON-LD blocks parse and include FAQPage and BreadcrumbList', () => {
  for (const p of pages) {
    const blocks = [...read(p).matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    const types = blocks.map((b) => b['@type'] || 'graph');
    assert.ok(types.includes('FAQPage') && types.includes('BreadcrumbList') && types.includes('WebPage'), p);
    assert.ok(!JSON.stringify(blocks).match(/aggregateRating|"@type":"Review"/), 'no ratings or reviews in schema');
  }
});

test('honorary page carries the disclaimer and never shows prices or held partners', () => {
  const html = read('honorary-dba.html');
  assert.match(html, /not an earned academic degree/);
  assert.match(html, /cannot be purchased/);
  assert.ok(!/\$\s?\d|US\$|₹|USD|INR/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), 'no prices on honorary page');
});

test('no held partner or placeholder content anywhere', () => {
  for (const p of [...pages, 'thank-you.html', 'privacy-policy.html']) {
    const html = read(p);
    assert.ok(!/Frankford|FIU|Rushmore|Wexbridge|placeholder content|illustrative|we guarantee/i.test(html), p);
  }
});

test('forms post programme-specific fields with consent and honeypot', () => {
  const need = {
    'dba-program.html': ['qualification', 'designation', 'experience', 'interestedProgramme', 'preferredUniversity', 'studyMode'],
    'honorary-dba.html': ['profession', 'achievements', 'organisation', 'linkedinUrl'],
    'phd-program.html': ['qualification', 'specialisation', 'researchArea', 'preferredUniversity', 'studyMode'],
  };
  for (const [p, fields] of Object.entries(need)) {
    const html = read(p);
    for (const f of ['fullName', 'email', 'phone', 'country', 'city', 'consent', 'company_website', ...fields]) {
      assert.match(html, new RegExp(`name="${f}"`), `${p} missing ${f}`);
    }
  }
});

test('fees appear only for stated programmes', () => {
  assert.match(read('dba-program.html'), /US\$5,000/);
  assert.match(read('dba-program.html'), /₹4,00,000/);
  assert.match(read('phd-program.html'), /₹6,00,000/);
  assert.ok(!/US\$5,000/.test(read('phd-program.html')));
});

test('sitemap lists programme pages and robots points to it', () => {
  const sm = read('sitemap.xml');
  for (const p of pages) assert.match(sm, new RegExp(p.replace('.html', '')));
  assert.match(read('robots.txt'), /Sitemap: https:\/\/www.educatindia.com\/sitemap.xml/);
});
