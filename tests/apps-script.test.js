// Runs apps-script/Code.gs against in-memory mocks of SpreadsheetApp, MailApp etc.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load() {
  const rows = [];
  const mail = [];
  const sheet = {
    getRange: (r, c, nr = 1, nc = 1) => ({
      setValues: (v) => { rows[r - 1] = v[0]; return { setFontWeight() {} }; },
      getValues: () => rows.slice(r - 1, r - 1 + nr).map((row) => row.slice(c - 1, c - 1 + nc)),
      setValue: (v) => { rows[r - 1][c - 1] = v; },
      setDataValidation() {},
    }),
    getLastRow: () => rows.length,
    getMaxRows: () => 1000,
    appendRow: (row) => rows.push(row),
    setFrozenRows() {},
  };
  const ctx = {
    console,
    Date,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: () => sheet, insertSheet: () => sheet }),
      newDataValidation: () => ({ requireValueInList() { return { build() {} }; } }),
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => ({ SHARED_SECRET: 'abc', TEAM_EMAIL: 'team@example.com' })[k] }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    MailApp: { sendEmail: (m) => mail.push(m) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx);
  vm.runInContext('setup()', ctx);
  return { ctx, rows, mail };
}
const post = (ctx, body) => ctx.doPost({ postData: { contents: JSON.stringify(body) } });
const lead = { leadId: 'EDU-261207-AAAAAA', fullName: 'Asha Verma', email: 'asha@example.com', phone: "'+919876543210", country: 'India', city: 'Pune', programme: 'DBA', qualification: 'MBA', designation: 'Director', experience: '10–15 years', utm_source: 'google' };

test('rejects wrong secret', () => {
  const { ctx, rows } = load();
  assert.deepEqual(post(ctx, { secret: 'nope', lead }), { ok: false, error: 'unauthorised' });
  assert.equal(rows.length, 1);
});

test('appends a lead with score, status and sends ack + team alert', () => {
  const { ctx, rows, mail } = load();
  const r = post(ctx, { secret: 'abc', lead });
  assert.equal(r.ok, true);
  assert.equal(r.leadId, lead.leadId);
  assert.equal(rows.length, 2);
  const header = rows[0];
  const row = rows[1];
  assert.equal(row[header.indexOf('Lead Status')], 'New Lead');
  assert.equal(row[header.indexOf('Lead Score')], 'Hot');
  assert.equal(row[header.indexOf('UTM Source')], 'google');
  assert.equal(mail.length, 2);
  assert.equal(mail[0].to, 'asha@example.com');
  assert.match(mail[0].body, /EDU-261207-AAAAAA/);
  assert.equal(mail[1].to, 'team@example.com');
});

test('same email + programme within 24h updates instead of duplicating', () => {
  const { ctx, rows, mail } = load();
  post(ctx, { secret: 'abc', lead });
  const r = post(ctx, { secret: 'abc', lead: { ...lead, leadId: 'EDU-261207-BBBBBB', email: 'ASHA@example.com', comments: 'second note' } });
  assert.equal(r.duplicate, true);
  assert.equal(r.leadId, lead.leadId);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][rows[0].indexOf('Submissions')], 2);
  assert.equal(mail.length, 2, 'no second acknowledgement');
});

test('different programme creates a new lead', () => {
  const { ctx, rows } = load();
  post(ctx, { secret: 'abc', lead });
  post(ctx, { secret: 'abc', lead: { ...lead, leadId: 'EDU-2', programme: 'PhD' } });
  assert.equal(rows.length, 3);
});

test('honorary leads are never auto-rated Hot and email carries the disclaimer', () => {
  const { ctx, rows, mail } = load();
  post(ctx, { secret: 'abc', lead: { ...lead, programme: 'Honorary DBA', designation: 'Founder & CEO', experience: '20+ years', achievements: 'x'.repeat(200) } });
  assert.equal(rows[1][rows[0].indexOf('Lead Score')], 'Requires Review');
  assert.match(mail[0].body, /not an earned academic degree/);
});
