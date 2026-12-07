// Static site generator for the programme pages.
// Usage: node scripts/build.mjs   (writes HTML files into the repo root)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, UNIVERSITIES, OPTIONS, HONORARY_DISCLAIMER, FEES_AS_OF } from '../content/site.mjs';
import { PAGES } from '../content/pages.mjs';
import { FORMS } from '../content/forms.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const waLink = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// ───────────────────────── layout
function layout({ path, title, description, body, jsonLd = [], noindex = false, ogType = 'website' }) {
  const url = SITE.url + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/css/site.css">
${jsonLd.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
<script>window.dataLayer=window.dataLayer||[];</script>
<script src="/assets/js/analytics.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${header()}
<main id="main">
${body}
</main>
${footer()}
${mobileBar()}
<script src="/assets/js/enquiry.js" defer></script>
</body>
</html>
`;
}

function header() {
  return `<header class="site-header">
<div class="wrap header-inner">
<a class="brand" href="/" aria-label="${SITE.name} home">Edu<span>Cat</span> India</a>
<nav aria-label="Main">
<ul class="nav">
<li><a href="/dba-program">DBA</a></li>
<li><a href="/honorary-dba">Honorary DBA</a></li>
<li><a href="/phd-program">PhD</a></li>
</ul>
</nav>
<a class="btn btn-small" href="#enquire" data-cta="header_enquire">Enquire</a>
</div>
</header>`;
}

function footer() {
  return `<footer class="site-footer">
<div class="wrap footer-grid">
<div>
<p class="brand">Edu<span>Cat</span> India</p>
<p class="small">EduCat India is a higher-education admission guidance initiative of ${SITE.parent.name}. We are not a university and do not award degrees. Admission and award decisions are made only by the universities and institutions concerned.</p>
</div>
<div>
<p class="footer-h">Programmes</p>
<ul><li><a href="/dba-program">Doctor of Business Administration</a></li><li><a href="/honorary-dba">Honorary DBA</a></li><li><a href="/phd-program">PhD admission</a></li></ul>
</div>
<div>
<p class="footer-h">Contact</p>
<ul><li><a href="tel:${SITE.phone}" data-contact="phone">${SITE.phoneDisplay}</a></li>
<li><a href="${waLink('Hi EduCat India, I would like to speak to an academic counsellor.')}" data-contact="whatsapp" rel="noopener">WhatsApp</a></li>
<li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
<li><a href="/privacy-policy">Privacy policy</a></li></ul>
</div>
</div>
<div class="wrap small copyright">© ${new Date().getFullYear()} ${SITE.name}. A ${SITE.parent.name} initiative.</div>
</footer>`;
}

function mobileBar() {
  return `<div class="mobile-bar" role="complementary" aria-label="Quick contact">
<a class="btn" href="#enquire" data-cta="mobile_enquire">Enquire now</a>
<a class="btn btn-wa" href="${waLink('Hi EduCat India, I would like to know more about your doctoral programmes.')}" data-contact="whatsapp" rel="noopener">WhatsApp</a>
</div>`;
}

// ───────────────────────── form
function field(f) {
  const id = `f-${f.name}`;
  const req = f.required ? ' required' : '';
  const star = f.required ? ' <span aria-hidden="true">*</span>' : ' <span class="optional">(optional)</span>';
  const label = `<label for="${id}">${esc(f.label)}${star}</label>`;
  const hint = f.hint ? `<small id="${id}-hint">${esc(f.hint)}</small>` : '';
  const described = f.hint ? ` aria-describedby="${id}-hint"` : '';
  const attrs = [
    f.autocomplete ? `autocomplete="${f.autocomplete}"` : '',
    f.minlength ? `minlength="${f.minlength}"` : '',
    f.maxlength ? `maxlength="${f.maxlength}"` : '',
    f.pattern ? `pattern="${f.pattern}"` : '',
    f.placeholder ? `placeholder="${esc(f.placeholder)}"` : '',
    f.inputmode ? `inputmode="${f.inputmode}"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  let control;
  if (f.type === 'select') {
    const opts = f.options.map((o) => `<option>${esc(o)}</option>`).join('');
    control = `<select id="${id}" name="${f.name}"${req}${described}><option value="">Select</option>${opts}</select>`;
  } else if (f.type === 'textarea') {
    control = `<textarea id="${id}" name="${f.name}" rows="3" ${attrs}${req}${described}></textarea>`;
  } else {
    control = `<input id="${id}" name="${f.name}" type="${f.type}" ${attrs}${req}${described}>`;
  }
  return `<div class="field${f.wide ? ' wide' : ''}">${label}${control}${hint}<span class="err" aria-live="polite"></span></div>`;
}

function form(page) {
  const fields = FORMS[page.programme];
  return `<section id="enquire" class="enquire" aria-labelledby="enquire-h">
<div class="wrap narrow">
<h2 id="enquire-h">${esc(page.formTitle)}</h2>
<p>${esc(page.formIntro)}</p>
${page.disclaimer ? `<p class="disclaimer" role="note">${esc(HONORARY_DISCLAIMER)}</p>` : ''}
<form class="lead-form" data-programme="${page.programme}" action="/api/enquiry" method="post" novalidate>
<input type="hidden" name="programme" value="${page.programme}">
<div class="hp" aria-hidden="true"><label for="f-company_website">Leave this empty</label><input id="f-company_website" name="company_website" type="text" tabindex="-1" autocomplete="off"></div>
<div class="grid">
${fields.map(field).join('\n')}
</div>
<div class="field consent">
<label><input type="checkbox" name="consent" value="yes" required> I agree that EduCat India may contact me by email, phone and WhatsApp about my enquiry, and I have read the <a href="/privacy-policy" target="_blank">privacy policy</a>. <span aria-hidden="true">*</span></label>
<span class="err" aria-live="polite"></span>
</div>
${page.disclaimer ? `<p class="small">By submitting, you confirm you understand that submission does not guarantee honorary recognition.</p>` : ''}
<button class="btn btn-lg" type="submit">${esc(page.primaryCta)}</button>
<p class="form-status" role="status" aria-live="polite"></p>
</form>
</div>
</section>`;
}

// ───────────────────────── page sections
function universitiesBlock(programme) {
  const list = UNIVERSITIES.filter((u) => u.programmes.includes(programme));
  return `<div class="cards unis">${list
    .map(
      (u) => `<div class="card"><h3>${esc(u.name)}</h3><p class="loc">${esc(u.location)}</p>${u.fees?.[programme] ? `<p class="fee"><span>Programme fee</span> <strong>${esc(u.fees[programme])}</strong></p>` : ''}<ul class="small">${u.facts
        .map((f) => `<li>${esc(f)}</li>`)
        .join('')}</ul><p class="small"><a href="${u.url}" rel="noopener nofollow" target="_blank">Official website</a></p></div>`,
    )
    .join('')}</div>
<p class="small">Fees shown are total programme fees as of ${FEES_AS_OF}, payable to the university. They may change and may exclude examination, convocation, travel or residency costs. We confirm the current fee in writing before you apply.</p>`;
}

function programmePage(page) {
  const path = '/' + page.slug;
  const toc = page.sections.map((s) => `<li><a href="#${s.id}">${esc(s.h2)}</a></li>`).join('');
  const sections = page.sections
    .map(
      (s) => `<section id="${s.id}" class="section">
<h2>${esc(s.h2)}</h2>
${s.universities ? universitiesBlock(page.programme) : ''}
${s.html}
</section>`,
    )
    .join('\n');
  const faq = `<section id="faq" class="section faq">
<h2>${esc(page.breadcrumb)}: frequently asked questions</h2>
${page.faqs.map(([q, a]) => `<details><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('\n')}
</section>`;

  const body = `<nav class="breadcrumb wrap" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">${esc(page.breadcrumb)}</li></ol></nav>
<section class="hero">
<div class="wrap hero-grid">
<div>
<p class="eyebrow">${esc(page.eyebrow)}</p>
<h1>${esc(page.h1)}</h1>
<p class="lead">${esc(page.lead)}</p>
<div class="cta-row">
<a class="btn btn-lg" href="#enquire" data-cta="hero_primary">${esc(page.primaryCta)}</a>
<a class="btn btn-lg btn-ghost" href="${waLink(`Hi EduCat India, I would like to speak to an academic counsellor about the ${page.programmeName}.`)}" data-contact="whatsapp" data-cta="hero_whatsapp" rel="noopener">Speak to an Academic Counsellor</a>
</div>
<ul class="trust">${page.trust.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
${page.disclaimer ? `<p class="disclaimer" role="note">${esc(HONORARY_DISCLAIMER)}</p>` : ''}
</div>
<aside class="toc" aria-label="On this page"><p class="footer-h">On this page</p><ol>${toc}<li><a href="#faq">FAQs</a></li><li><a href="#enquire">Enquiry form</a></li></ol></aside>
</div>
</section>
<div class="wrap content">
${sections}
${faq}
</div>
${form(page)}
<section class="final-cta">
<div class="wrap">
<h2>${esc(page.finalCta)}</h2>
<div class="cta-row center"><a class="btn btn-lg" href="#enquire" data-cta="final_primary">${esc(page.primaryCta)}</a>
<a class="btn btn-lg btn-ghost" href="${waLink(`Hi EduCat India, I have a question about the ${page.programmeName}.`)}" data-contact="whatsapp" rel="noopener">Speak to an Academic Counsellor</a></div>
<p class="related">Related: ${page.related.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join(' · ')}</p>
</div>
</section>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': SITE.url + path + '#webpage',
      url: SITE.url + path,
      name: page.title,
      description: page.description,
      inLanguage: 'en',
      isPartOf: { '@id': SITE.url + '/#website' },
      publisher: { '@id': SITE.url + '/#organization' },
      dateModified: TODAY,
      about: { '@type': 'Thing', name: page.programmeName },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url + '/' },
        { '@type': 'ListItem', position: 2, name: page.breadcrumb, item: SITE.url + path },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    orgSchema(),
  ];
  return layout({ path, title: page.title, description: page.description, body, jsonLd });
}

function orgSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': SITE.url + '/#organization',
        name: SITE.name,
        url: SITE.url + '/',
        email: SITE.email,
        telephone: SITE.phone,
        parentOrganization: { '@type': 'Organization', name: SITE.parent.name, url: SITE.parent.url },
        description: 'Admission guidance for DBA, Honorary DBA and PhD programmes offered by partner universities.',
      },
      { '@type': 'WebSite', '@id': SITE.url + '/#website', url: SITE.url + '/', name: SITE.name, publisher: { '@id': SITE.url + '/#organization' } },
    ],
  };
}

function thankYou() {
  const body = `<section class="hero"><div class="wrap narrow center">
<p class="eyebrow">Enquiry received</p>
<h1>Thank you. Your enquiry is with our counsellors.</h1>
<p class="lead">We have emailed you a confirmation. A counsellor will contact you within one working day by email or WhatsApp.</p>
<p id="lead-ref" class="small"></p>
<div class="cta-row center">
<a class="btn btn-lg btn-wa" href="${waLink('Hi EduCat India, I have just submitted an enquiry on your website.')}" data-contact="whatsapp" rel="noopener">Message us on WhatsApp</a>
<a class="btn btn-lg btn-ghost" href="/">Back to home</a>
</div>
<h2 class="mt">What happens next</h2>
<ol class="steps left"><li>We review your profile against university criteria.</li><li>A counsellor contacts you to schedule a free counselling call.</li><li>We share official programme documents so you can decide.</li></ol>
</div></section>`;
  return layout({ path: '/thank-you', title: 'Thank you | EduCat India', description: 'Your enquiry has been received.', body, noindex: true });
}

function privacy() {
  const body = `<div class="wrap narrow content prose">
<h1>Privacy policy</h1>
<p class="small">Last updated: ${TODAY}</p>
<p>This policy explains how EduCat India, an initiative of ${SITE.parent.name} (“we”), collects and uses personal information submitted through www.educatindia.com.</p>
<h2>What we collect</h2>
<p>When you submit an enquiry form we collect the details you enter (such as name, email, WhatsApp number, country, city, qualifications, professional details and comments), the page you submitted from, and campaign information such as UTM parameters. We also record the time of your consent.</p>
<h2>How we use it</h2>
<ul><li>To respond to your enquiry and provide admission guidance.</li><li>To send you information about the programme you asked about, by email and, where you agreed, WhatsApp.</li><li>To share your application details with a university, only when you ask us to apply on your behalf.</li><li>To understand which pages and campaigns generate enquiries.</li></ul>
<h2>Legal basis and consent</h2>
<p>We process your information based on your consent, which you give when you submit a form. You can withdraw consent at any time by replying “STOP” to any message or emailing <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>Where it is stored</h2>
<p>Enquiries are stored in Google Workspace (Google Sheets and Gmail) with access limited to our admissions team.</p>
<h2>How long we keep it</h2>
<p>We keep enquiry records for up to 24 months after our last contact with you, unless you ask us to delete them sooner or a longer period is required by law.</p>
<h2>Your rights</h2>
<p>You may ask to access, correct or delete your information, or to stop receiving messages, by emailing <a href="mailto:${SITE.email}">${SITE.email}</a>. These rights apply under India’s Digital Personal Data Protection Act, 2023 and, where relevant, other applicable laws such as the GDPR.</p>
<h2>Cookies and analytics</h2>
<p>We may use analytics tools to understand how visitors use the site. These tools are not used to identify you personally.</p>
<h2>Contact</h2>
<p>${SITE.parent.name}, ${SITE.email}, ${SITE.phoneDisplay}.</p>
</div>`;
  return layout({ path: '/privacy-policy', title: 'Privacy policy | EduCat India', description: 'How EduCat India collects and uses personal information submitted through enquiry forms.', body });
}

function sitemap(paths) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `<url><loc>${SITE.url}${p}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`;
}

function write(rel, content) {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
  console.log('wrote', rel);
}

for (const page of PAGES) write(`${page.slug}.html`, programmePage(page));
write('thank-you.html', thankYou());
write('privacy-policy.html', privacy());
write('sitemap.xml', sitemap(['/', ...PAGES.map((p) => '/' + p.slug), '/privacy-policy']));
write(
  'robots.txt',
  `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /thank-you\n\nSitemap: ${SITE.url}/sitemap.xml\n`,
);
// Expose option lists to the API for server-side validation.
write('api/_options.json', JSON.stringify({ OPTIONS, universities: UNIVERSITIES.map((u) => u.name) }, null, 2));
