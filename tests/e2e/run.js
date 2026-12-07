const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const results = [];
  const fills = {
    dba: async (p) => {
      await p.selectOption('#f-qualification', 'MBA');
      await p.fill('#f-designation', 'Operations Director');
      await p.selectOption('#f-experience', '10–15 years');
      await p.selectOption('#f-interestedProgramme', 'Doctor of Business Administration (DBA)');
      await p.selectOption('#f-preferredUniversity', 'Duke International University');
      await p.selectOption('#f-studyMode', 'Online');
    },
    'honorary-dba': async (p) => {
      await p.fill('#f-designation', 'Founder & CEO');
      await p.fill('#f-profession', 'Manufacturing');
      await p.selectOption('#f-experience', '20+ years');
      await p.fill('#f-organisation', 'Test Industries Pvt Ltd');
      await p.fill('#f-linkedinUrl', 'https://www.linkedin.com/in/test');
      await p.fill('#f-achievements', 'Built a company of 400 employees; state export award 2022; mentor to 50 startups.');
    },
    phd: async (p) => {
      await p.selectOption('#f-qualification', "Master's degree");
      await p.selectOption('#f-specialisation', 'Commerce');
      await p.fill('#f-researchArea', 'Digital payments adoption among MSMEs');
      await p.fill('#f-designation', 'Assistant Professor');
      await p.selectOption('#f-experience', '5–10 years');
      await p.selectOption('#f-preferredUniversity', 'Bir Tikendrajit University');
      await p.selectOption('#f-studyMode', 'Part-time');
    },
  };
  for (const [prog, slug] of [['dba', 'dba-program'], ['honorary-dba', 'honorary-dba'], ['phd', 'phd-program']]) {
    for (const vp of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
      const ctx = await browser.newContext({ viewport: vp });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await p.goto(`http://127.0.0.1:4010/${slug}?utm_source=google&utm_medium=cpc&utm_campaign=${prog}-test`);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      await p.screenshot({ path: `/tmp/e2e/${slug}-${vp.width}.png`, fullPage: false });
      // empty submit shows errors
      await p.click('.lead-form button[type=submit]');
      const errCount = await p.$$eval('.err', (els) => els.filter((e) => e.textContent).length);
      await p.fill('#f-fullName', 'Test Lead ' + prog);
      await p.fill('#f-email', `test+${prog}@example.com`);
      await p.fill('#f-phone', '+91 98765 43210');
      await p.selectOption('#f-country', 'India');
      await p.fill('#f-city', 'Pune');
      await fills[prog](p);
      await p.check('input[name=consent]');
      await p.waitForTimeout(3100); // minimum fill time
      await p.click('.lead-form button[type=submit]');
      try { await p.waitForURL(/thank-you/, { timeout: 8000 }); } catch (e) { console.log('STATUS', await p.textContent('.form-status'), await p.$$eval('.err', els => els.map(e => e.textContent).filter(Boolean)), errors, await p.evaluate(() => [...document.querySelectorAll('[aria-invalid]')].map(e => e.name))); throw e; }
      await p.waitForSelector('#lead-ref:not(:empty)');
      const ref = await p.textContent('#lead-ref');
      const events = await p.evaluate(() => window.dataLayer.map((e) => e.event).filter(Boolean));
      await p.reload();
      const eventsAfterReload = await p.evaluate(() => window.dataLayer.filter((e) => e.event === 'generate_lead').length);
      if (vp.width === 390) await p.screenshot({ path: `/tmp/e2e/thankyou-${prog}.png` });
      results.push({ prog, width: vp.width, overflow, emptySubmitErrors: errCount, ref: ref.trim(), events, generateLeadAfterReload: eventsAfterReload, errors });
      await ctx.close();
    }
  }
  const received = await (await fetch('http://127.0.0.1:4011/received')).json();
  console.log(JSON.stringify(results, null, 1));
  console.log('Apps Script received', received.length, 'leads');
  console.log(JSON.stringify(received.map((r) => r.lead)[0], null, 1));
  console.log(JSON.stringify(received.map((r) => ({ p: r.lead.programme, id: r.lead.leadId, utm: r.lead.utm_campaign, src: r.lead.sourcePage, uni: r.lead.preferredUniversity })), null, 0));
  await browser.close();
})();
