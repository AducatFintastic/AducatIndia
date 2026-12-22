// Builds SEO guide pages that drop straight into the educatindia.com static site.
// Usage: node blog/build.mjs   (writes blog/dist/)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DIST = join(HERE, 'dist');
const SITE = 'https://www.educatindia.com';
const shell = (f) => readFileSync(join(HERE, 'shell', f), 'utf8');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const plain = (h) => h.replace(/<[^>]+>/g, '');
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const longDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const CSS = `<style>
.bg-fig{margin:22px 0 26px}.bg-fig img{width:100%;height:auto;border-radius:var(--r);border:1px solid var(--line)}
.bg-fig figcaption{font-size:14px;color:var(--ink-2);margin-top:8px}
.ei-prose h2{margin-top:40px;scroll-margin-top:130px}.ei-prose h3{font-size:19px;margin:22px 0 8px;color:var(--ink)}
.bg-key{background:var(--dark);color:#fff;border-radius:var(--r-lg);padding:22px 24px;margin:0 0 26px}
.bg-key b{display:block;font-family:var(--display);font-size:18px;margin-bottom:8px}.bg-key ul{margin:0;padding-left:1.2em}.bg-key li{margin:7px 0}
.bg-video{position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:var(--r);overflow:hidden;background:var(--dark);padding:0;cursor:pointer}
.bg-video img,.bg-video iframe{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border:0}
.bg-video .play{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;background:var(--brand);display:grid;place-items:center;box-shadow:0 8px 30px rgba(0,0,0,.4)}
.bg-video .play svg{width:30px;height:30px;margin-left:5px}
.bg-cta{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:center;justify-content:space-between;background:var(--brand-soft);border-radius:var(--r);padding:18px 20px;margin:28px 0}
.bg-cta p{margin:0;color:var(--ink);font-weight:600;flex:1 1 260px}.ei-prose .bg-cta a.btn{color:var(--brand-ink)}
.bg-tool{border:1px solid var(--line-2);border-top:5px solid var(--brand);border-radius:var(--r);padding:20px;margin:20px 0 26px;background:#fff}
.bg-tool fieldset{border:0;padding:0;margin:0}.bg-tool legend{font-weight:700;color:var(--ink);margin-bottom:8px}
.bg-tool label{display:flex;gap:10px;align-items:flex-start;padding:9px 0;color:var(--ink);border-bottom:1px solid var(--line)}
.bg-tool input[type=checkbox]{width:20px;height:20px;flex:none;margin-top:3px;accent-color:var(--brand-2)}
.bg-tool input[type=text]{width:100%;min-height:46px;padding:8px 12px;border:1px solid var(--line-2);border-radius:10px;margin-top:4px}
.bg-tool .out{margin:14px 0 0;font-weight:600;color:var(--ink)}.bg-tool .names{list-style:none;padding:0;margin:14px 0 0}.bg-tool .names li{padding:8px 0;border-bottom:1px solid var(--line)}.bg-tool .names b{color:var(--ink)}
</style>`;

const JS = `<script>
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.bg-video[data-id]');if(!b)return;
var d=document.createElement('div');d.className='bg-video';var f=document.createElement('iframe');
f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.id+'?autoplay=1&rel=0&start='+(b.dataset.start||0);
f.title=b.getAttribute('aria-label');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
d.appendChild(f);b.replaceWith(d);(window.dataLayer=window.dataLayer||[]).push({event:'video_play',video_id:b.dataset.id});});
</script>`;

const H = {
  table: (caption, head, rows) => `<div class="ei-table-wrap" role="region" aria-label="${esc(caption)}" tabindex="0"><table><caption class="ei-small" style="text-align:left;padding-bottom:8px">${caption}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  fig: (file, w, h, alt, caption) => `<figure class="bg-fig"><img src="/assets/img/guides/${file}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async">${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`,
  video: (v) => `<figure class="bg-fig"><button type="button" class="bg-video" data-id="${v.id}" data-start="${v.start || 0}" aria-label="Play video: ${esc(v.title)}"><img src="/assets/img/guides/${v.thumb}" width="1280" height="720" alt="" loading="lazy"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="#20303E"><path d="M6 3l15 9-15 9z"/></svg></span></button><figcaption>${v.caption} <a href="https://www.youtube.com/watch?v=${v.id}${v.start ? `&amp;t=${v.start}s` : ''}" target="_blank" rel="noopener">Watch on YouTube</a></figcaption></figure>`,
  cta: (text, label, id) => `<div class="bg-cta"><p>${text}</p><a class="btn" href="#consult" data-cta="${id}">${label}</a></div>`,
};

function page(p) {
  const url = `${SITE}/guides/${p.slug}`;
  const title = `${p.metaTitle} | EduCat India`;
  const img = `${SITE}/assets/img/guides/${p.hero.file}`;
  const body = p.body(H);
  const words = plain(body + p.answer + p.faqs.map((f) => f.join(' ')).join(' ')).split(/\s+/).length;
  const mins = Math.max(3, Math.round(words / 220));
  const toc = [...body.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)];
  const data = [
    { '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': `${url}#article`, headline: p.h1, description: p.description, url, image: [img], datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'en', wordCount: words, author: { '@type': 'Organization', name: 'EduCat India admissions team', url: `${SITE}/` }, publisher: { '@id': `${SITE}/#organization` }, mainEntityOfPage: url, isPartOf: { '@id': `${SITE}/#website` }, citation: p.sources.map((s) => s[1]) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', `${SITE}/`], ['Guides', `${SITE}/guides`], [p.crumb, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) },
  ];
  if (p.videoSchema) data.push({ '@context': 'https://schema.org', '@type': 'VideoObject', ...p.videoSchema });
  const bottom = shell('bottom.html').replace(/(<div class="d-t">).*?(<\/div>)/, `$1${p.dock}$2`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#FFFFFF">
<meta property="og:type" content="article">
<meta property="og:site_name" content="EduCat India">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="en_GB">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="675">
<meta property="article:published_time" content="${p.date}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${img}">
${shell('head.html')}
${data.map(ld).join('\n')}
${CSS}
<script>window.dataLayer=window.dataLayer||[];</script>
<script src="/assets/js/analytics.js" defer></script>
</head>
${shell('top.html')}<main id="main">
<article>
<section class="phero" data-dock-after><div class="wrap" style="max-width:900px">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a><span class="sep">/</span><a href="/guides">Guides</a><span class="sep">/</span><span>${p.crumb}</span></nav>
  <h1 class="mt-s" style="font-size:clamp(31px,4.4vw,50px)">${p.h1}</h1>
  <p class="ei-small mt-s">By the EduCat India admissions team · Published <time datetime="${p.date}">${longDate(p.date)}</time> · ${mins} min read</p>
  <p class="ei-answer" style="margin-top:18px">${p.answer}</p>
  <div class="ei-ctas"><a class="btn" href="#consult" data-cta="article_top">${p.ctaTop}</a></div>
</div></section>
<section class="pad-s"><div class="wrap ei-prose" style="max-width:900px">
  <figure class="bg-fig" style="margin-top:0"><img src="/assets/img/guides/${p.hero.file}" width="1200" height="675" alt="${esc(p.hero.alt)}" fetchpriority="high"></figure>
  <div class="bg-key"><b>Key points</b><ul>${p.keyPoints.map((k) => `<li>${k}</li>`).join('')}</ul></div>
  <nav class="ei-toc" aria-label="Contents"><div class="ct">In this guide</div><ol>${toc.map((m) => `<li><a href="#${m[1]}">${m[2]}</a></li>`).join('')}<li><a href="#faq">FAQs</a></li></ol></nav>
${body}
  <h2>Read next</h2>
  <div class="ei-cards">${p.related.map(([href, t, d]) => `<div class="ei-card"><h3><a href="${href}">${t}</a></h3><p>${d}</p></div>`).join('')}</div>
  <h2>Sources</h2>
  <ul class="ei-small">${p.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${t}</a></li>`).join('')}</ul>
  <p class="ei-small">Sources checked on ${longDate(p.date)}. This guide is general information, not legal or financial advice. Check current rules and fees with the university or regulator before you decide.</p>
</div></section>
</article>
<section class="pad" id="faq"><div class="wrap">
  <div class="sec-head"><span class="kick">FAQs</span><h2>Frequently asked questions</h2></div>
  <div class="faq">${p.faqs.map(([q, a]) => `<div class="q"><button class="qbtn" aria-expanded="false"><h3>${q}</h3><span class="pm" aria-hidden="true"></span></button><div class="ans"><div class="ans-in">${a}</div></div></div>`).join('')}</div>
</div></section>
<section class="pad band" id="consult" data-dock-stop><div class="wrap">
  <div class="sec-head"><span class="kick">Free counselling</span><h2>${p.formTitle}</h2><p class="sub">${p.formSub}</p></div>
  ${shell(`form-${p.form}.html`)}
</section>
</main>${shell('bottom.html') && bottom.replace('</body>', `${JS}${p.script ? `<script>${p.script}</script>` : ''}\n</body>`)}`;
}

mkdirSync(join(DIST, 'guides'), { recursive: true });
mkdirSync(join(DIST, 'assets/img/guides'), { recursive: true });
const posts = [];
for (const f of readdirSync(join(HERE, 'posts')).filter((x) => x.endsWith('.mjs')).sort()) {
  const p = (await import(pathToFileURL(join(HERE, 'posts', f)))).default;
  writeFileSync(join(DIST, 'guides', `${p.slug}.html`), page(p));
  posts.push({ slug: p.slug, title: p.h1, description: p.description, date: p.updated || p.date });
}
if (existsSync(join(HERE, 'images/out'))) cpSync(join(HERE, 'images/out'), join(DIST, 'assets/img/guides'), { recursive: true });
// Entries to merge into the live site's guides index, sitemap.xml and llms.txt.
writeFileSync(join(DIST, 'index-entries.json'), JSON.stringify(posts, null, 2) + '\n');
console.log(`Built ${posts.length} guides`);
