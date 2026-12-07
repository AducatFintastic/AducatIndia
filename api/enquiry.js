// Vercel serverless function: POST /api/enquiry
// Validates an enquiry, then forwards it to the Google Apps Script web app
// that writes to the leads Sheet and sends the acknowledgement email.
//
// Required environment variables (Vercel → Project → Settings → Environment Variables):
//   APPS_SCRIPT_URL     the deployed Apps Script web app URL (…/exec)
//   APPS_SCRIPT_SECRET  a long random string, also set as SHARED_SECRET in Script Properties
const crypto = require('node:crypto');
const { OPTIONS, universities } = require('./_options.json');

const PROGRAMMES = {
  dba: {
    label: 'DBA',
    required: ['fullName', 'email', 'phone', 'country', 'city', 'qualification', 'designation', 'experience', 'interestedProgramme'],
    optional: ['preferredUniversity', 'studyMode', 'comments'],
  },
  'honorary-dba': {
    label: 'Honorary DBA',
    required: ['fullName', 'email', 'phone', 'country', 'city', 'designation', 'profession', 'experience', 'organisation', 'achievements'],
    optional: ['linkedinUrl', 'comments'],
  },
  phd: {
    label: 'PhD',
    required: ['fullName', 'email', 'phone', 'country', 'city', 'qualification', 'specialisation', 'researchArea', 'designation', 'experience'],
    optional: ['preferredUniversity', 'studyMode', 'comments'],
  },
};

const ENUMS = {
  country: OPTIONS.countries,
  qualification: OPTIONS.qualification,
  experience: OPTIONS.experience,
  interestedProgramme: OPTIONS.dbaProgramme,
  specialisation: OPTIONS.phdSpecialisation,
  studyMode: [...OPTIONS.dbaMode, ...OPTIONS.phdMode],
  preferredUniversity: [...universities, 'No preference / need advice'],
};

const LIMITS = { fullName: 80, email: 120, phone: 20, city: 60, designation: 80, profession: 80, organisation: 120, linkedinUrl: 200, achievements: 1500, researchArea: 150, comments: 1000 };
const TRACKING = ['sourcePage', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+[1-9]\d{7,14}$/; // E.164
const MIN_FILL_MS = 3000;

// Best-effort per-instance rate limit (serverless instances are short-lived).
const hits = new Map();
function rateLimited(ip, now = Date.now()) {
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

const clean = (v, max = 500) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
// Prevent formula injection when values land in Google Sheets.
const sheetSafe = (v) => (/^[=+\-@]/.test(v) ? "'" + v : v);
const normalisePhone = (v) => {
  const digits = String(v || '').replace(/[^\d+]/g, '');
  return digits.startsWith('00') ? '+' + digits.slice(2) : digits;
};

function validate(body) {
  const errors = {};
  const programme = clean(body.programme, 20);
  const spec = PROGRAMMES[programme];
  if (!spec) return { errors: { programme: 'Unknown programme.' } };

  const lead = { programme: spec.label };
  for (const key of [...spec.required, ...spec.optional]) {
    let v = key === 'achievements' || key === 'comments' ? String(body[key] ?? '').trim().slice(0, LIMITS[key]) : clean(body[key], LIMITS[key] || 120);
    if (key === 'phone') v = normalisePhone(v);
    if (key === 'email') v = v.toLowerCase();
    if (!v) {
      if (spec.required.includes(key)) errors[key] = 'This field is required.';
      continue;
    }
    if (key === 'email' && !EMAIL_RE.test(v)) errors[key] = 'Enter a valid email address.';
    if (key === 'phone' && !PHONE_RE.test(v)) errors[key] = 'Enter your number with country code, e.g. +919876543210.';
    if (key === 'fullName' && v.length < 2) errors[key] = 'Enter your full name.';
    if (key === 'achievements' && v.length < 30) errors[key] = 'Please describe your achievements in a little more detail.';
    if (key === 'linkedinUrl' && !/^https?:\/\/\S+\.\S+/.test(v)) errors[key] = 'Enter a full URL starting with https://';
    if (ENUMS[key] && !ENUMS[key].includes(v)) errors[key] = 'Choose an option from the list.';
    lead[key] = sheetSafe(v);
  }
  if (body.consent !== 'yes' && body.consent !== true) errors.consent = 'Please agree so we can contact you.';
  for (const key of TRACKING) {
    const v = clean(body[key], key === 'sourcePage' || key === 'referrer' ? 300 : 150);
    if (v) lead[key] = sheetSafe(v);
  }
  return { errors, lead };
}

function leadId(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
  const ymd = ist.toISOString().slice(2, 10).replace(/-/g, '');
  return `EDU-${ymd}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  if ((req.headers['content-type'] || '').includes('application/json')) return JSON.parse(raw || '{}');
  return Object.fromEntries(new URLSearchParams(raw));
}

async function handler(req, res, deps = { fetch: globalThis.fetch }) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  let body;
  try {
    body = await readBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid request body' });
  }

  // Spam checks: honeypot and minimum fill time. Respond as if successful so bots learn nothing.
  const elapsed = Number(body.elapsedMs || 0);
  if (body.company_website || (elapsed && elapsed < MIN_FILL_MS)) {
    return res.status(200).json({ ok: true, leadId: null });
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return res.status(429).json({ ok: false, error: 'Too many submissions. Please try again in a few minutes.' });

  const { errors, lead } = validate(body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });

  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    console.error('enquiry: APPS_SCRIPT_URL or APPS_SCRIPT_SECRET is not set');
    return res.status(503).json({ ok: false, error: 'Enquiries are temporarily unavailable. Please contact us on WhatsApp.' });
  }

  const payload = { secret, lead: { ...lead, leadId: leadId(), consentAt: new Date().toISOString(), userAgent: clean(req.headers['user-agent'], 200) } };

  // One retry on network failure or 5xx.
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await deps.fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: AbortSignal.timeout(12000),
      });
      const text = await r.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Apps Script returned non-JSON (HTTP ${r.status})`);
      }
      if (!data.ok) {
        console.error('enquiry: Apps Script rejected lead', data.error);
        return res.status(502).json({ ok: false, error: 'We could not save your enquiry. Please contact us on WhatsApp.' });
      }
      return res.status(200).json({ ok: true, leadId: data.leadId, duplicate: !!data.duplicate });
    } catch (e) {
      lastErr = e;
    }
  }
  console.error('enquiry: forwarding failed', lastErr && lastErr.message);
  return res.status(502).json({ ok: false, error: 'We could not save your enquiry. Please contact us on WhatsApp.' });
}

module.exports = handler;
module.exports._test = { validate, leadId, normalisePhone, sheetSafe, rateLimited, hits };
