// Shared site facts. Only add a fact here if it comes from an official,
// verifiable source (partner letter, university prospectus, government gazette).
// Never add accreditation, recognition, fee or duration claims without a source.

export const SITE = {
  name: 'EduCat India',
  url: 'https://www.educatindia.com',
  parent: { name: 'PixelPulseM', url: 'https://www.pixelpulsem.com' },
  email: 'hello.fintastic@gmail.com',
  phone: '+918368151145',
  phoneDisplay: '+91 83681 51145',
  whatsapp: '918368151145',
  logoPath: '/assets/img/logo.svg',
};

// Partner institutions shown at launch (approved 7 Dec 2026).
// `facts` must each be backed by the `source` noted alongside.
export const UNIVERSITIES = [
  {
    id: 'duke-international-university',
    name: 'Duke International University',
    location: 'Namchi, Sikkim, India',
    facts: ['State private university established under the Duke International University Act, 2024 (Sikkim).'],
    source: 'Duke International University prospectus; Sikkim Act No. 05 of 2024',
    url: 'https://www.dukeinternationaluniversity.ac.in',
    programmes: ['dba', 'phd'],
    // Fees as stated by EduCat India management on 7 Dec 2026. Confirm per intake.
    fees: { dba: '₹4,00,000', phd: '₹4,00,000' },
  },
  {
    id: 'bir-tikendrajit-university',
    name: 'Bir Tikendrajit University',
    location: 'Imphal, Manipur, India',
    facts: ['State private university established under the Bir Tikendrajit University, Manipur Act, 2020.'],
    source: 'Bir Tikendrajit University, Manipur Act, 2020 (Government of Manipur)',
    url: 'https://www.birtikendrajituniversity.ac.in',
    programmes: ['phd'],
    fees: { phd: '₹6,00,000' },
  },
  {
    id: 'walfer-school-of-arts-sciences',
    name: 'Walfer School of Arts & Sciences',
    location: 'Zug, Switzerland',
    facts: [
      'Higher education institution registered in Zug, Switzerland in 2017.',
      'EduCat India (Pixel Pulse Media) is an authorised admission partner.',
    ],
    source: 'Walfer letter of authorisation dated 19 November 2026',
    url: 'https://www.walfer.ch',
    programmes: ['dba'],
    fees: { dba: 'US$5,000' },
  },
];

export const OPTIONS = {
  qualification: [
    "Bachelor's degree",
    "Master's degree",
    'MBA',
    'MPhil',
    'Doctorate / PhD',
    'Professional qualification (CA, CS, CMA etc.)',
    'Other',
  ],
  experience: ['0–3 years', '3–5 years', '5–10 years', '10–15 years', '15–20 years', '20+ years'],
  dbaProgramme: ['Doctor of Business Administration (DBA)', 'Executive DBA', 'Not sure yet'],
  dbaMode: ['Online', 'Blended (online + residencies)', 'On campus', 'Not sure yet'],
  phdMode: ['Full-time', 'Part-time', 'Not sure yet'],
  phdSpecialisation: [
    'Management',
    'Business Administration',
    'Commerce',
    'Education',
    'Computer Science',
    'Other',
  ],
  countries: [
    'India', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain',
    'United States', 'United Kingdom', 'Canada', 'Australia', 'New Zealand', 'Singapore',
    'Malaysia', 'South Africa', 'Nigeria', 'Kenya', 'Ghana', 'Nepal', 'Bangladesh', 'Sri Lanka',
    'Germany', 'France', 'Ireland', 'Netherlands', 'Switzerland', 'Other',
  ],
};

export const FEES_AS_OF = '7 December 2026';

export const HONORARY_DISCLAIMER =
  'An Honorary DBA is an honorary award, not an earned academic degree. It is conferred solely at the discretion of the awarding institution under its own criteria. Submitting a profile does not guarantee nomination or recognition, and honorary recognition cannot be purchased.';
