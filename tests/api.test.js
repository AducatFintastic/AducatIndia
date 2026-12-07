const test = require('node:test');
const assert = require('node:assert');
const handler = require('../api/enquiry.js');

function mockRes() {
  const res = { headers: {}, statusCode: 0, body: null };
  res.setHeader = (k, v) => { res.headers[k] = v; };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  return res;
}
const base = {
  fullName: 'Asha Verma', email: 'Asha@Example.com', phone: '+91 98765 43210', country: 'India', city: 'Pune',
  consent: 'yes', elapsedMs: 9000, utm_source: 'google', utm_medium: 'cpc', sourcePage: 'https://www.educatindia.com/dba-program',
};
const dba = { ...base, programme: 'dba', qualification: 'MBA', designation: 'Director', experience: '10–15 years', interestedProgramme: 'Doctor of Business Administration (DBA)', preferredUniversity: 'Walfer School of Arts & Sciences', studyMode: 'Online' };
const req = (body, ip = '1.1.1.' + Math.floor(Math.random() * 250)) => ({ method: 'POST', headers: { 'x-forwarded-for': ip, 'user-agent': 'test' }, body });

process.env.APPS_SCRIPT_URL = 'https://script.example/exec';
process.env.APPS_SCRIPT_SECRET = 's3cret';

test('valid DBA lead is forwarded with secret, lead ID and UTM', async () => {
  let sent;
  const fetch = async (url, opts) => { sent = { url, body: JSON.parse(opts.body) }; return { status: 200, text: async () => JSON.stringify({ ok: true, leadId: sent.body.lead.leadId }) }; };
  const res = mockRes();
  await handler(req(dba), res, { fetch });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.match(res.body.leadId, /^EDU-\d{6}-[0-9A-F]{6}$/);
  assert.equal(sent.body.secret, 's3cret');
  assert.equal(sent.body.lead.programme, 'DBA');
  assert.equal(sent.body.lead.email, 'asha@example.com');
  assert.equal(sent.body.lead.phone, "'+919876543210"); // forced to text in Sheets
  assert.equal(sent.body.lead.utm_source, 'google');
});

test('missing required fields and consent are rejected per field', async () => {
  const res = mockRes();
  await handler(req({ ...dba, qualification: '', consent: '' }), res, { fetch: async () => assert.fail('should not forward') });
  assert.equal(res.statusCode, 422);
  assert.ok(res.body.errors.qualification);
  assert.ok(res.body.errors.consent);
});

test('invalid phone, email and dropdown values are rejected', async () => {
  const res = mockRes();
  await handler(req({ ...dba, phone: '9876543210', email: 'x@', preferredUniversity: 'Frankford International University' }), res, { fetch: async () => assert.fail() });
  assert.equal(res.statusCode, 422);
  assert.ok(res.body.errors.phone && res.body.errors.email && res.body.errors.preferredUniversity);
});

test('honorary DBA requires achievements and organisation', async () => {
  const res = mockRes();
  await handler(req({ ...base, programme: 'honorary-dba', designation: 'CEO', profession: 'Manufacturing', experience: '20+ years', achievements: 'short' }), res, { fetch: async () => assert.fail() });
  assert.equal(res.statusCode, 422);
  assert.ok(res.body.errors.achievements && res.body.errors.organisation);
});

test('PhD lead validates specialisation', async () => {
  const phd = { ...base, programme: 'phd', qualification: "Master's degree", specialisation: 'Commerce', researchArea: 'Fintech adoption in rural India', designation: 'Assistant Professor', experience: '5–10 years' };
  const res = mockRes();
  await handler(req(phd), res, { fetch: async () => ({ status: 200, text: async () => '{"ok":true,"leadId":"EDU-1"}' }) });
  assert.equal(res.statusCode, 200);
});

test('honeypot and too-fast submissions are silently dropped', async () => {
  for (const body of [{ ...dba, company_website: 'spam.com' }, { ...dba, elapsedMs: 500 }]) {
    const res = mockRes();
    await handler(req(body), res, { fetch: async () => assert.fail('should not forward') });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.leadId, null);
  }
});

test('formula injection is neutralised', () => {
  const { lead } = handler._test.validate({ ...dba, comments: '=HYPERLINK("http://evil")' });
  assert.equal(lead.comments[0], "'");
});

test('rate limit after 5 submissions per IP', async () => {
  const fetch = async () => ({ status: 200, text: async () => '{"ok":true,"leadId":"EDU-1"}' });
  let last;
  for (let i = 0; i < 6; i++) { last = mockRes(); await handler(req(dba, '9.9.9.9'), last, { fetch }); }
  assert.equal(last.statusCode, 429);
});

test('retries once, then returns 502 with WhatsApp fallback message', async () => {
  let calls = 0;
  const res = mockRes();
  await handler(req(dba), res, { fetch: async () => { calls++; throw new Error('network'); } });
  assert.equal(calls, 2);
  assert.equal(res.statusCode, 502);
  assert.match(res.body.error, /WhatsApp/);
});

test('missing env vars return 503 without forwarding', async () => {
  const saved = process.env.APPS_SCRIPT_URL;
  delete process.env.APPS_SCRIPT_URL;
  const res = mockRes();
  await handler(req(dba), res, { fetch: async () => assert.fail() });
  process.env.APPS_SCRIPT_URL = saved;
  assert.equal(res.statusCode, 503);
});

test('GET is not allowed', async () => {
  const res = mockRes();
  await handler({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);
});
