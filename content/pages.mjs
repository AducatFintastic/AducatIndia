// Programme page content. Plain HTML strings per section.
// Rules: no invented fees, durations per university, accreditation or recognition.
// General statements describe the sector, never a specific partner, unless sourced.

const uniNote =
  '<p class="note">Programme availability, current fees, duration and eligibility differ by university and intake. We share each university’s official documents with you before you apply. Admission decisions are made only by the university.</p>';

export const PAGES = [
  // ───────────────────────────────── DBA
  {
    slug: 'dba-program',
    programme: 'dba',
    programmeName: 'Doctor of Business Administration (DBA)',
    title: 'Doctor of Business Administration (DBA) Admissions | EduCat India',
    description:
      'Explore Doctor of Business Administration programmes for working professionals and business leaders. Check DBA eligibility, format and admission steps.',
    breadcrumb: 'DBA Programme',
    eyebrow: 'Doctorate for experienced professionals',
    h1: 'Doctor of Business Administration (DBA) for experienced professionals',
    lead:
      'Turn a real business problem into doctoral research. EduCat India helps working professionals, entrepreneurs and senior executives compare DBA programmes from partner universities and prepare a strong application.',
    primaryCta: 'Check Your DBA Eligibility',
    trust: ['Independent admission guidance', 'Details confirmed with each university', 'No admission guarantees'],
    showUniversities: true,
    sections: [
      {
        id: 'what-is-a-dba',
        h2: 'What is a DBA?',
        html: `<p class="answer">A Doctor of Business Administration (DBA) is a professional doctorate in business and management. Like a PhD, it requires original research, a doctoral thesis and an examination. Unlike most PhDs, a DBA usually starts from a problem of practice, a question from your own organisation or industry, studied with rigorous research methods.</p>
<p>DBA programmes are typically designed for people who continue working while they study, so many are offered part-time, with blended or online learning and short residencies. The exact structure depends on the awarding university.</p>`,
      },
      {
        id: 'who-should-pursue',
        h2: 'Who should pursue a DBA?',
        html: `<p>A DBA is a good fit if you:</p>
<ul><li>have significant management or professional experience and want to apply research to complex business problems;</li>
<li>run or lead an organisation and want evidence-based decision-making skills;</li>
<li>want to move into consulting, board roles, executive education or part-time teaching;</li>
<li>want a doctorate without leaving your career.</li></ul>
<p>Typical candidates include CEOs, directors, senior managers, entrepreneurs, business owners, consultants and corporate executives.</p>`,
      },
      {
        id: 'benefits',
        h2: 'Benefits of a DBA',
        html: `<div class="cards">
<div class="card"><h3>Applied research skills</h3><p>Design studies, analyse evidence and make defensible decisions.</p></div>
<div class="card"><h3>Professional credibility</h3><p>A doctoral qualification signals depth of expertise to boards, clients and peers.</p></div>
<div class="card"><h3>Contribution to practice</h3><p>Your thesis can address a real challenge in your organisation or sector.</p></div>
<div class="card"><h3>Peer network</h3><p>Cohort study connects you with experienced professionals from other industries and countries.</p></div>
</div>
<p class="small">Career outcomes depend on the individual, the university and the employer, and are not guaranteed.</p>`,
      },
      {
        id: 'eligibility',
        h2: 'What is DBA eligibility?',
        html: `<p class="answer">DBA eligibility is set by each university. Most programmes ask for a master’s degree (often an MBA) and several years of managerial or professional experience, plus a statement of research interest.</p>
<p>Common requirements include:</p>
<ul><li>a master’s degree, often an MBA or a related business or management master’s;</li>
<li>several years of managerial or professional experience;</li>
<li>a short statement describing the problem you want to research;</li>
<li>English-language proficiency where the programme is taught in English.</li></ul>
<p>Our counsellors check your profile against each university’s published criteria. The final admission decision always rests with the university.</p>`,
      },
      {
        id: 'duration',
        h2: 'How long does a DBA take?',
        html: `<p class="answer">Most part-time DBA programmes take around three to six years, depending on the university’s structure and your research progress.</p><p>We confirm the minimum and maximum duration for each programme from the university’s official regulations during counselling.</p>`,
      },
      {
        id: 'learning-format',
        h2: 'How is a DBA delivered?',
        html: `<ol class="steps"><li><strong>Taught modules</strong> in research methods, management theory and academic writing.</li>
<li><strong>Residencies or workshops</strong>, in person or online, for cohort learning and supervisor meetings.</li>
<li><strong>Independent research</strong> guided by a supervisor.</li></ol>
<p>Study mode (online, blended or on campus) depends on the university and programme.</p>`,
      },
      {
        id: 'research-dissertation',
        h2: 'Research and dissertation',
        html: `<p>The DBA thesis is the core of the programme. A typical journey:</p>
<ol class="steps"><li>Define a problem of practice and research questions.</li>
<li>Review the academic and professional literature.</li>
<li>Choose a research design: qualitative, quantitative or mixed methods.</li>
<li>Collect and analyse data, often from your own organisation or sector, with ethical approval.</li>
<li>Write the thesis and defend it in a viva voce or equivalent examination.</li></ol>`,
      },
      {
        id: 'universities',
        h2: 'University options',
        universities: true,
        html: uniNote,
      },
      {
        id: 'admission-process',
        h2: 'DBA admission process',
        html: `<ol class="steps"><li><strong>Enquiry:</strong> submit the form on this page.</li>
<li><strong>Counselling call:</strong> we discuss your goals, background and research interests.</li>
<li><strong>Shortlist:</strong> we suggest programmes whose criteria match your profile.</li>
<li><strong>Documents:</strong> CV, degree certificates and transcripts, identity proof, research statement, and anything else the university requires.</li>
<li><strong>Application:</strong> you apply to the university with our guidance.</li>
<li><strong>Decision:</strong> the university reviews your application and decides on admission.</li></ol>`,
      },
      {
        id: 'fees',
        h2: 'DBA fees and financial information',
        html: `<p>Fees vary by university, country and study mode. Current partner fees are listed under <a href="#universities">University options</a>. We confirm the fee and payment schedule in writing before you apply.</p>`,
      },
      {
        id: 'careers',
        h2: 'Career and professional applications',
        html: `<p>Graduates often use their DBA to strengthen leadership roles, build consulting practices, join boards, teach as visiting or adjunct faculty, publish practitioner research and speak at industry events. How a DBA is recognised for employment or academic appointments varies by country and employer.</p>`,
      },
    ],
    faqs: [
      ['What is a DBA degree?', 'A DBA is a doctoral degree in business administration that focuses on applying research to real management problems. It is usually completed part-time by experienced professionals.'],
      ['Is a DBA equivalent to a PhD?', 'Both are doctoral-level qualifications that require original research and a thesis. A PhD usually aims to contribute to academic theory, while a DBA focuses on applying research to professional practice. How each is recognised for a specific job depends on the country and the employer.'],
      ['What is the difference between a DBA and a PhD?', 'A PhD is usually theory-led and suited to academic careers. A DBA is practice-led and designed for experienced professionals who want to keep working while they study.'],
      ['Can working professionals pursue a DBA?', 'Yes. Most DBA programmes are designed for working professionals, with part-time, blended or online formats.'],
      ['How long does a DBA take?', 'Typically three to six years part-time, depending on the university and your research progress.'],
      ['Do I need an MBA to apply for a DBA?', 'Many universities prefer an MBA or another master’s degree, but requirements vary by university. A counsellor can check your profile against each university’s criteria.'],
      ['Does EduCat India guarantee admission?', 'No. Admission decisions are made only by the university. We help you choose suitable programmes and prepare a complete application.'],
    ],
    formTitle: 'Check your DBA eligibility',
    formIntro: 'A counsellor will review your profile against university criteria and contact you within one working day.',
    finalCta: 'Ready to explore your DBA options?',
    related: [
      ['/phd-program', 'PhD admission guidance'],
      ['/honorary-dba', 'Honorary DBA: how recognition works'],
    ],
  },

  // ───────────────────────────────── HONORARY DBA
  {
    slug: 'honorary-dba',
    programme: 'honorary-dba',
    programmeName: 'Honorary Doctorate in Business Administration',
    title: 'Honorary Doctorate in Business Administration | EduCat India',
    description:
      'Learn what an Honorary DBA is, how it differs from an earned doctorate, and how institutions consider nominations of business leaders and entrepreneurs.',
    breadcrumb: 'Honorary DBA',
    eyebrow: 'Recognition for distinguished contribution',
    h1: 'Honorary Doctorate in Business Administration (Honorary DBA)',
    lead:
      'An honorary doctorate recognises an exceptional contribution to business, industry or society. EduCat India helps accomplished professionals understand how honorary recognition works and prepare a clear professional profile for institutions that consider nominations.',
    primaryCta: 'Submit Your Professional Profile',
    trust: ['Awarded at the institution’s discretion', 'Not an earned degree', 'Cannot be purchased'],
    disclaimer: true,
    sections: [
      {
        id: 'what-is-honorary-dba',
        h2: 'What is an Honorary DBA?',
        html: `<p class="answer">An Honorary Doctorate in Business Administration is a title an institution may confer to honour a person’s distinguished achievements in business, entrepreneurship, leadership or public service. It is awarded <em>honoris causa</em>, “for the sake of the honour”, so the recipient has not completed doctoral coursework, research or a thesis.</p>`,
      },
      {
        id: 'earned-vs-honorary',
        h2: 'What is the difference between an earned DBA and an Honorary DBA?',
        html: `<div class="table-wrap"><table>
<thead><tr><th scope="col"></th><th scope="col">Earned DBA</th><th scope="col">Honorary DBA</th></tr></thead>
<tbody>
<tr><th scope="row">How it is obtained</th><td>Admission, coursework, original research, thesis and examination</td><td>Conferred by an institution in recognition of achievements</td></tr>
<tr><th scope="row">Research required</th><td>Yes</td><td>No</td></tr>
<tr><th scope="row">Study period</th><td>Several years</td><td>None</td></tr>
<tr><th scope="row">Academic standing</th><td>Academic qualification</td><td>Honorary title, not an academic qualification</td></tr>
<tr><th scope="row">Use of the “Dr.” title</th><td>Generally accepted</td><td>Conventions vary; many institutions advise adding “(h.c.)” or “Hon.”</td></tr>
<tr><th scope="row">Academic or research posts</th><td>May qualify, depending on the employer</td><td>Not a qualification for academic or research posts</td></tr>
</tbody></table></div>
<p>If your goal is doctoral-level research skills or an academic career, an <a href="/dba-program">earned DBA</a> or a <a href="/phd-program">PhD</a> is the right path.</p>`,
      },
      {
        id: 'who-may-be-considered',
        h2: 'Who can receive an honorary doctorate?',
        html: `<p class="answer">Institutions usually consider people with a substantial, verifiable record of contribution. There is no automatic eligibility.</p>
<ul><li>Entrepreneurs and business owners who have built significant organisations</li>
<li>CEOs and senior leaders with sustained industry impact</li>
<li>Professionals recognised for innovation or excellence in their field</li>
<li>Philanthropists and social contributors with measurable community impact</li></ul>`,
      },
      {
        id: 'criteria',
        h2: 'Achievement and contribution criteria',
        html: `<p>Each institution sets its own criteria. Factors commonly considered include:</p>
<ul><li>length and scale of leadership experience;</li>
<li>business growth, job creation or innovation;</li>
<li>contribution to the industry, profession or society;</li>
<li>public recognition, awards, publications or speaking;</li>
<li>ethical standing and professional reputation.</li></ul>`,
      },
      {
        id: 'nomination-process',
        h2: 'How are honorary doctorates awarded?',
        html: `<ol class="steps"><li><strong>Profile submission:</strong> you share your professional profile using the form on this page.</li>
<li><strong>Profile evaluation:</strong> a counsellor reviews whether your profile appears to fit an institution’s published criteria.</li>
<li><strong>Documentation:</strong> if it does, you prepare supporting evidence.</li>
<li><strong>Institutional review:</strong> the institution’s own committee reviews the nomination.</li>
<li><strong>Decision:</strong> the institution alone decides whether to confer recognition. Many nominations are not accepted.</li></ol>`,
      },
      {
        id: 'institutions',
        h2: 'University and institutional information',
        html: `<p>Institutional options are discussed individually during counselling, with links to each institution’s official honorary award policy. We do not list institutions here until their honorary award process has been confirmed in writing.</p>`,
      },
      {
        id: 'documentation',
        h2: 'Documentation',
        html: `<ul><li>Detailed CV or professional biography</li>
<li>Evidence of achievements: awards, media coverage, publications, company information</li>
<li>Recommendation or nomination letters, where the institution requires them</li>
<li>Identity proof</li></ul>`,
      },
    ],
    faqs: [
      ['What is an Honorary DBA?', 'An honorary title in business administration that an institution may confer to recognise outstanding achievements. It is not an earned academic degree.'],
      ['Who can receive an honorary doctorate?', 'People whose achievements meet an institution’s own criteria, typically distinguished business leaders, entrepreneurs and social contributors. There is no automatic eligibility.'],
      ['How are honorary doctorates awarded?', 'Through the institution’s own nomination and review process, usually decided by a senate, council or honorary awards committee.'],
      ['Does an honorary doctorate require research?', 'No. That is the key difference from an earned DBA or PhD, which require original research and a thesis.'],
      ['What is the difference between honorary and earned doctorates?', 'An earned doctorate is an academic qualification gained through study and research. An honorary doctorate recognises achievements and does not carry the same academic rights.'],
      ['Who decides honorary doctorate nominations?', 'Only the awarding institution. EduCat India can help you prepare a clear profile, but cannot influence or guarantee the outcome.'],
      ['Can I pay for an honorary doctorate?', 'No. Legitimate honorary recognition cannot be bought. Be cautious of any organisation that offers one for a fee.'],
    ],
    formTitle: 'Submit your professional profile',
    formIntro: 'A counsellor will review your profile and explain whether, and how, it may be considered.',
    finalCta: 'Want to understand whether your profile fits?',
    related: [
      ['/dba-program', 'Earned DBA programmes'],
      ['/phd-program', 'PhD admission guidance'],
    ],
  },

  // ───────────────────────────────── PhD
  {
    slug: 'phd-program',
    programme: 'phd',
    programmeName: 'Doctor of Philosophy (PhD)',
    title: 'PhD Admission: Eligibility, Process & Universities | EduCat India',
    description:
      'Plan your PhD admission with EduCat India. Understand PhD eligibility, specialisations, the research proposal, coursework, supervision, thesis and viva.',
    breadcrumb: 'PhD Programme',
    eyebrow: 'Research doctorate admissions',
    h1: 'PhD admission guidance for graduates, academics and professionals',
    lead:
      'Find a PhD programme that fits your research interests, background and schedule. EduCat India helps you shortlist universities, shape a research proposal and prepare a complete application.',
    primaryCta: 'Explore PhD Admissions',
    trust: ['Independent admission guidance', 'Details confirmed with each university', 'No admission guarantees'],
    showUniversities: true,
    sections: [
      {
        id: 'what-is-a-phd',
        h2: 'What is a PhD?',
        html: `<p class="answer">A Doctor of Philosophy (PhD) is the highest research degree awarded by universities. You carry out original research under a supervisor, write a thesis that makes a new contribution to knowledge, and defend it in an oral examination called the viva voce.</p><p>PhDs are offered in almost every discipline and are the usual route into academic and research careers.</p>`,
      },
      {
        id: 'specialisations',
        h2: 'Available specialisations',
        html: `<div class="cards">
<div class="card"><h3>PhD in Management</h3></div>
<div class="card"><h3>PhD in Business Administration</h3></div>
<div class="card"><h3>PhD in Commerce</h3></div>
<div class="card"><h3>PhD in Education</h3></div>
<div class="card"><h3>PhD in Computer Science</h3></div>
<div class="card"><h3>Other disciplines</h3><p>Ask a counsellor.</p></div>
</div><p class="small">Specialisations offered differ by university and intake.</p>`,
      },
      {
        id: 'eligibility',
        h2: 'What is PhD eligibility?',
        html: `<p class="answer">PhD eligibility usually means a relevant master’s degree with the minimum marks the university sets, plus a research proposal. Some universities also accept strong bachelor’s graduates. Exact criteria vary by university.</p>
<ul><li>A master’s degree in a relevant subject, with the minimum marks or grade the university specifies</li>
<li>In some systems, a strong four-year bachelor’s degree</li>
<li>A research proposal or statement of research interest</li>
<li>References, and sometimes an entrance test or interview</li>
<li>English-language proficiency where required</li></ul>
<p>In India, PhD admission at UGC-regulated universities follows the UGC regulations and each university’s own admission rules.</p>`,
      },
      {
        id: 'research-proposal',
        h2: 'What is a research proposal?',
        html: `<p class="answer">A research proposal explains what you want to study and how. It helps the university judge your readiness and match you with a suitable supervisor.</p><p>It usually includes a working title, background, research questions, a short literature review, the proposed methodology, the expected contribution and a timeline.</p>`,
      },
      {
        id: 'admission-procedure',
        h2: 'PhD admission procedure',
        html: `<ol class="steps"><li><strong>Enquiry and counselling:</strong> share your background and research interests.</li>
<li><strong>Shortlist:</strong> we identify programmes and specialisations that match your profile.</li>
<li><strong>Proposal development:</strong> refine your topic and proposal.</li>
<li><strong>Application:</strong> submit documents, proposal and references to the university.</li>
<li><strong>Entrance test or interview:</strong> where the university requires one.</li>
<li><strong>Admission decision:</strong> made only by the university.</li></ol>`,
      },
      {
        id: 'stages',
        h2: 'What are the stages of a PhD?',
        html: `<div class="cards">
<div class="card"><h3>Coursework</h3><p>Research methodology, academic writing, research ethics and subject-specific topics. Requirements differ by country and university.</p></div>
<div class="card"><h3>Research methodology</h3><p>Qualitative, quantitative or mixed methods, reviewed by your supervisor and research committee before data collection.</p></div>
<div class="card"><h3>Supervision</h3><p>At least one expert supervisor guides your research design and reviews your progress.</p></div>
<div class="card"><h3>Thesis</h3><p>A substantial written document presenting your research, findings and contribution. Many universities also expect peer-reviewed publications.</p></div>
<div class="card"><h3>Viva voce</h3><p>An oral examination in which examiners question you about your thesis, the final step before the degree is awarded.</p></div>
</div>`,
      },
      {
        id: 'duration',
        h2: 'How long does a PhD take?',
        html: `<p class="answer">A full-time PhD often takes three to five years; part-time study usually takes longer. Minimum and maximum durations are set by each university’s regulations.</p>`,
      },
      {
        id: 'universities',
        h2: 'University options',
        universities: true,
        html: uniNote,
      },
    ],
    faqs: [
      ['What is PhD eligibility?', 'Usually a relevant master’s degree with the minimum grade the university sets, plus a research proposal. Some universities accept strong bachelor’s graduates. Exact criteria vary.'],
      ['What are the stages of a PhD?', 'Admission, coursework, research proposal approval, data collection and analysis, thesis writing, submission and the viva voce.'],
      ['What is a research proposal?', 'A document that sets out your research question, why it matters, how you will investigate it and what you expect to contribute.'],
      ['What is the difference between a DBA and a PhD?', 'A PhD focuses on contributing to academic theory and suits research careers. A DBA applies research to professional practice and suits experienced managers.'],
      ['How long does a PhD take?', 'Typically three to five years full-time, and longer part-time, depending on the university and your progress.'],
      ['Can working professionals pursue a PhD?', 'Yes, many universities offer part-time PhDs. Check each university’s rules on attendance and employment.'],
      ['Does EduCat India guarantee PhD admission?', 'No. Universities make all admission decisions.'],
    ],
    formTitle: 'Start your PhD admission plan',
    formIntro: 'A counsellor will review your background and research interests and contact you within one working day.',
    finalCta: 'Ready to start your research journey?',
    related: [
      ['/dba-program', 'DBA for working professionals'],
      ['/honorary-dba', 'Honorary DBA: how recognition works'],
    ],
  },
];
