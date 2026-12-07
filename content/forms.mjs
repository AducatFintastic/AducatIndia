import { OPTIONS, UNIVERSITIES } from './site.mjs';

const uniFor = (p) => [...UNIVERSITIES.filter((u) => u.programmes.includes(p)).map((u) => u.name), 'No preference / need advice'];

const common = {
  fullName: { name: 'fullName', label: 'Full name', type: 'text', required: true, autocomplete: 'name', minlength: 2, maxlength: 80 },
  email: { name: 'email', label: 'Email address', type: 'email', required: true, autocomplete: 'email', maxlength: 120 },
  phone: {
    name: 'phone', label: 'WhatsApp number with country code', type: 'tel', required: true, autocomplete: 'tel',
    placeholder: '+91 98765 43210', hint: 'Include your country code, for example +91 or +971.', inputmode: 'tel', maxlength: 20,
  },
  country: { name: 'country', label: 'Country of residence', type: 'select', required: true, options: OPTIONS.countries },
  city: { name: 'city', label: 'City', type: 'text', required: true, autocomplete: 'address-level2', maxlength: 60 },
  designation: { name: 'designation', label: 'Current designation', type: 'text', required: true, autocomplete: 'organization-title', maxlength: 80 },
  comments: { name: 'comments', label: 'Additional comments', type: 'textarea', required: false, maxlength: 1000, wide: true },
};

// Field `name`s map 1:1 to Google Sheet columns (see apps-script/Code.gs).
export const FORMS = {
  dba: [
    common.fullName, common.email, common.phone, common.country, common.city,
    { name: 'qualification', label: 'Highest educational qualification', type: 'select', required: true, options: OPTIONS.qualification },
    common.designation,
    { name: 'experience', label: 'Total work experience', type: 'select', required: true, options: OPTIONS.experience },
    { name: 'interestedProgramme', label: 'Interested programme', type: 'select', required: true, options: OPTIONS.dbaProgramme },
    { name: 'preferredUniversity', label: 'Preferred university', type: 'select', required: false, options: uniFor('dba') },
    { name: 'studyMode', label: 'Preferred study mode', type: 'select', required: false, options: OPTIONS.dbaMode },
    common.comments,
  ],
  'honorary-dba': [
    common.fullName, common.email, common.phone, common.country, common.city,
    common.designation,
    { name: 'profession', label: 'Profession / industry', type: 'text', required: true, maxlength: 80 },
    { name: 'experience', label: 'Years of professional experience', type: 'select', required: true, options: OPTIONS.experience },
    { name: 'organisation', label: 'Business / organisation name', type: 'text', required: true, autocomplete: 'organization', maxlength: 120 },
    { name: 'linkedinUrl', label: 'LinkedIn profile or professional website', type: 'url', required: false, placeholder: 'https://', maxlength: 200 },
    {
      name: 'achievements', label: 'Key professional achievements', type: 'textarea', required: true, minlength: 30, maxlength: 1500, wide: true,
      hint: 'For example: organisations built, awards, publications, community impact.',
    },
    common.comments,
  ],
  phd: [
    common.fullName, common.email, common.phone, common.country, common.city,
    { name: 'qualification', label: 'Highest qualification', type: 'select', required: true, options: OPTIONS.qualification },
    { name: 'specialisation', label: 'Specialisation', type: 'select', required: true, options: OPTIONS.phdSpecialisation },
    { name: 'researchArea', label: 'Proposed research area', type: 'text', required: true, maxlength: 150 },
    common.designation,
    { name: 'experience', label: 'Work experience', type: 'select', required: true, options: OPTIONS.experience },
    { name: 'preferredUniversity', label: 'Preferred university', type: 'select', required: false, options: uniFor('phd') },
    { name: 'studyMode', label: 'Preferred study mode', type: 'select', required: false, options: OPTIONS.phdMode },
    common.comments,
  ],
};
