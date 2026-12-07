/**
 * EduCat India: lead intake web app (Google Apps Script).
 *
 * Setup (once):
 * 1. Open the leads Google Sheet → Extensions → Apps Script. Paste this file.
 * 2. Project Settings → Script Properties → add SHARED_SECRET (same value as Vercel APPS_SCRIPT_SECRET)
 *    and TEAM_EMAIL (who receives new-lead alerts).
 * 3. Run `setup` once from the editor and accept the permissions.
 * 4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 *    Copy the /exec URL into Vercel as APPS_SCRIPT_URL.
 * The secret is checked on every request, so the public URL alone cannot write leads.
 */

const SHEET_NAME = 'Leads';
const DUPLICATE_WINDOW_HOURS = 24;

const COLUMNS = [
  'Lead ID', 'Submission Date', 'Full Name', 'Email', 'Phone', 'Country', 'City', 'Programme',
  'Qualification', 'Designation', 'Experience', 'Specialisation', 'Research Area', 'Achievements',
  'Organisation', 'Profession', 'LinkedIn URL', 'Interested Programme', 'Preferred University', 'Study Mode',
  'Comments', 'Source Page', 'Referrer', 'UTM Source', 'UTM Medium', 'UTM Campaign', 'UTM Content', 'UTM Term',
  'GCLID', 'FBCLID', 'Consent At', 'Lead Score', 'Lead Status', 'Counsellor', 'Counsellor Remarks',
  'Last Activity', 'Follow-up Stage', 'Opted Out', 'Submissions',
];

const FIELD_MAP = {
  'Lead ID': 'leadId', 'Full Name': 'fullName', 'Email': 'email', 'Phone': 'phone', 'Country': 'country',
  'City': 'city', 'Programme': 'programme', 'Qualification': 'qualification', 'Designation': 'designation',
  'Experience': 'experience', 'Specialisation': 'specialisation', 'Research Area': 'researchArea',
  'Achievements': 'achievements', 'Organisation': 'organisation', 'Profession': 'profession',
  'LinkedIn URL': 'linkedinUrl', 'Interested Programme': 'interestedProgramme',
  'Preferred University': 'preferredUniversity', 'Study Mode': 'studyMode', 'Comments': 'comments',
  'Source Page': 'sourcePage', 'Referrer': 'referrer', 'UTM Source': 'utm_source', 'UTM Medium': 'utm_medium',
  'UTM Campaign': 'utm_campaign', 'UTM Content': 'utm_content', 'UTM Term': 'utm_term', 'GCLID': 'gclid',
  'FBCLID': 'fbclid', 'Consent At': 'consentAt',
};

const STATUSES = [
  'New Lead', 'Contact Pending', 'Contacted', 'Interested', 'Counselling Scheduled', 'Counselling Completed',
  'Documents Pending', 'Application Initiated', 'Application Submitted', 'Admission Confirmed',
  'Not Interested', 'Follow-up Required',
];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight('bold');
  sh.setFrozenRows(1);
  const statusCol = COLUMNS.indexOf('Lead Status') + 1;
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
  sh.getRange(2, statusCol, sh.getMaxRows() - 1, 1).setDataValidation(rule);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
    if (!secret || body.secret !== secret) return json_({ ok: false, error: 'unauthorised' });
    return json_(saveLead_(body.lead || {}));
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  }
}

function doGet() {
  return json_({ ok: true, service: 'educat-leads' });
}

function saveLead_(lead) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const col = (name) => COLUMNS.indexOf(name);
    const now = new Date();

    // Duplicate check: same email + programme within the window → update the existing row.
    const last = sh.getLastRow();
    if (last > 1) {
      const data = sh.getRange(2, 1, last - 1, COLUMNS.length).getValues();
      for (let i = data.length - 1; i >= 0; i--) {
        const row = data[i];
        const sameLead = String(row[col('Email')]).toLowerCase() === String(lead.email).toLowerCase() && row[col('Programme')] === lead.programme;
        const recent = row[col('Submission Date')] instanceof Date && now - row[col('Submission Date')] < DUPLICATE_WINDOW_HOURS * 3600 * 1000;
        if (sameLead && recent) {
          const r = i + 2;
          sh.getRange(r, col('Last Activity') + 1).setValue(now);
          sh.getRange(r, col('Submissions') + 1).setValue(Number(row[col('Submissions')] || 1) + 1);
          if (lead.comments) {
            const prev = row[col('Comments')];
            sh.getRange(r, col('Comments') + 1).setValue((prev ? prev + '\n' : '') + lead.comments);
          }
          return { ok: true, leadId: row[col('Lead ID')], duplicate: true };
        }
      }
    }

    const row = COLUMNS.map((name) => (FIELD_MAP[name] ? lead[FIELD_MAP[name]] || '' : ''));
    row[col('Submission Date')] = now;
    row[col('Lead Score')] = scoreLead_(lead);
    row[col('Lead Status')] = 'New Lead';
    row[col('Last Activity')] = now;
    row[col('Follow-up Stage')] = 'Day 0';
    row[col('Opted Out')] = 'No';
    row[col('Submissions')] = 1;
    sh.appendRow(row);

    try {
      sendAcknowledgement_(lead);
      notifyTeam_(lead);
    } catch (mailErr) {
      console.error('mail failed', mailErr); // lead is saved even if email fails
    }
    return { ok: true, leadId: lead.leadId, duplicate: false };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Rule-based first-pass score. It never decides eligibility: a counsellor must
 * check every lead against the university's published criteria.
 */
function scoreLead_(l) {
  const senior = /(ceo|founder|director|owner|head|vp|vice president|president|partner|chairman|managing|gm|general manager|cxo|chief)/i.test(l.designation || '');
  const exp = l.experience || '';
  const longExp = /^(10|15|20)/.test(exp);
  const midExp = /^5/.test(exp);
  if (l.programme === 'Honorary DBA') {
    const strong = senior && longExp && (l.achievements || '').length > 150;
    return strong ? 'Requires Review' : (senior || longExp ? 'Warm' : 'Cold');
  }
  const pg = /(Master|MBA|MPhil|Doctorate)/.test(l.qualification || '');
  if (pg && (longExp || senior)) return 'Hot';
  if (pg || midExp || longExp) return 'Warm';
  return 'Cold';
}

const PROGRAMME_COPY = {
  'DBA': {
    subject: 'Your DBA enquiry with EduCat India',
    line: 'Thank you for your interest in the Doctor of Business Administration (DBA).',
    next: 'A counsellor will review your qualification and experience against the criteria of our partner universities and contact you within one working day to arrange a free counselling call.',
    url: 'https://www.educatindia.com/dba-program',
  },
  'Honorary DBA': {
    subject: 'Your Honorary DBA profile with EduCat India',
    line: 'Thank you for sharing your professional profile with us.',
    next: 'A counsellor will review your profile and contact you within one working day. Please note that an Honorary DBA is not an earned academic degree. It is conferred solely at the discretion of the awarding institution, and submitting a profile does not guarantee nomination or recognition.',
    url: 'https://www.educatindia.com/honorary-dba',
  },
  'PhD': {
    subject: 'Your PhD enquiry with EduCat India',
    line: 'Thank you for your interest in PhD admission.',
    next: 'A counsellor will review your qualification and research interests and contact you within one working day. If you already have a draft research proposal, you can reply to this email with it attached.',
    url: 'https://www.educatindia.com/phd-program',
  },
};

function sendAcknowledgement_(l) {
  const c = PROGRAMME_COPY[l.programme];
  if (!c) return;
  const first = String(l.fullName || '').split(' ')[0] || 'there';
  const body = [
    'Dear ' + first + ',', '', c.line, '', c.next, '',
    'Your reference number is ' + l.leadId + '.', '',
    'You can read more about the programme here: ' + c.url,
    'Prefer WhatsApp? Message us at +91 83681 51145.', '',
    'Kind regards,', 'Admissions Team', 'EduCat India', '',
    'You are receiving this because you submitted an enquiry on educatindia.com. Reply STOP to stop further messages.',
  ].join('\n');
  MailApp.sendEmail({ to: l.email, subject: c.subject, body: body, name: 'EduCat India Admissions' });
}

function notifyTeam_(l) {
  const to = PropertiesService.getScriptProperties().getProperty('TEAM_EMAIL');
  if (!to) return;
  const lines = Object.keys(l).filter((k) => l[k]).map((k) => k + ': ' + l[k]);
  MailApp.sendEmail({ to: to, subject: '[New ' + l.programme + ' lead] ' + l.fullName + ' (' + l.country + ')', body: lines.join('\n') });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
