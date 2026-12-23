/**
 * Every word on the site lives here.
 *
 * Anything with `sample: true` is made up so the layout is complete. It shows a
 * small "Sample" tag on the page. Replace the text, delete the flag, done.
 */
export const me = {
  name: 'Aaleya Boxwala',
  role: 'Computer science student and full-stack developer',
  intro:
    'I’m a computer science student and full-stack developer in Vadodara. I build backends, search that understands what you meant, and software that real organisations run on.',
  email: 'aaleya.boxwala@gmail.com',
  phone: '+91 92274 48882',
  phoneHref: 'tel:+919227448882',
  linkedin: 'https://www.linkedin.com/in/aaleya-boxwala',
  github: 'https://github.com/aaleya5',
  resume: '/aaleya-boxwala-resume.pdf',
}

export const about = {
  text: [
    'I’m studying computer science and engineering at CHARUSAT, where my CGPA is 9.7. I was on the web development core team at Google Developer Club, and I spent a summer automating the paperwork at an electronics company.',
    'Away from the editor I’m usually halfway through a puzzle or on a badminton court.',
  ],
  education: {
    school: 'Charotar University of Science and Technology',
    degree: 'B.Tech in Computer Science and Engineering',
    when: '2023 to present',
    where: 'Anand, Gujarat',
    courses: 'Operating systems, data structures, analysis of algorithms, machine learning, cloud, networking, databases',
  },
}

export const awards = [
  { result: 'Runner-up', event: 'WIBD (Women in Big Data) Competition', year: 2026 },
  { result: 'Fourth runner-up', event: 'IBM Bob Hackathon, CHARUSAT', year: 2026 },
  { result: 'Top 1%, Elite', event: 'NPTEL Data Analysis and Algorithms', year: 2025 },
  { result: 'Certified', event: 'NPTEL Data Structures and Algorithms using Java', year: 2024 },
]

export const skills = [
  ['Languages', 'Python, JavaScript, C, C++, Java, SQL'],
  ['Backend', 'FastAPI, Node.js, Express.js, NestJS, GraphQL, REST APIs, Celery'],
  ['Frontend', 'React, Next.js, Tailwind CSS, HTML, EJS'],
  ['AI and retrieval', 'Machine learning, Sentence Transformers, embeddings, semantic search, vector search, BM25, pgvector'],
  ['Databases', 'PostgreSQL, MongoDB, Redis, Prisma'],
  ['Tools', 'Git, GitHub, Docker, Postman, AWS (EC2, S3, IAM)'],
]

export const experience = [
  {
    sample: true,
    when: 'Month 2027 to present',
    where: 'City or remote',
    company: 'Your next company',
    role: 'Role title',
    points: ['What you built, and who uses it now.', 'A number that moved because of your work.'],
  },
  {
    when: 'Oct 2025 to Oct 2026',
    where: 'Vadodara',
    company: 'Google Developer Club, CHARUSAT',
    role: 'Web development core team member',
    points: [
      'Built the official GDG CHARUSAT website from scratch in 3 weeks with one other frontend developer, in React and Tailwind CSS.',
      'Moderated repositories for a live open-source hackathon: reviewed and merged over 20 pull requests, triaged issues and held outside contributors to one code standard.',
      'Coordinated more than 30 contributions across a 3-person tech team, which cut merge conflicts and kept the history clean.',
    ],
    more: 'gdg-charusat-website',
  },
  {
    when: 'May 2025 to Jun 2025',
    where: 'Vadodara',
    company: 'Patwa Kinarivala Electronics Limited',
    role: 'Automation engineer',
    points: [
      'Built Power Automate workflows that read the CEO’s incoming email and log it to Excel, saving 3 hours of data entry a week.',
      'Automated task delegation: when the CEO assigns a task, the employee gets an email and their own sheet updates.',
      'Set up quotation tracking that logs every quote the 10-person sales team sends.',
    ],
    more: 'quotation-tracker',
  },
]

export const projects = [
  {
    slug: 'smartkeep',
    name: 'SmartKeep',
    demo: 'search',
    summary: 'A personal knowledge base you can search by meaning, not just by keyword',
    lead: 'Save anything you read or write, then find it again by describing it. SmartKeep blends keyword and semantic search, and beats either one alone by 12% on Precision@K.',
    hook: 'Keyword search misses synonyms, and semantic search misses exact names. Pick a query, then move the slider to see which notes each one would lose.',
    long: 'A full-stack knowledge management and search engine with separate layers for ingestion, preprocessing, indexing, retrieval and ranking. New notes update the vector store and inverted index in place, so nothing is re-indexed from scratch.',
    does: [
      'Combines BM25, TF-IDF and all-MiniLM-L6-v2 embeddings under one tunable ranker',
      'Stores and searches vectors in PostgreSQL with pgvector',
      'Updates both indexes incrementally as content arrives',
      'Signs people in with JWT or Google OAuth',
      'Keeps each person’s data separate with row-level security',
    ],
    status: 'Working project',
    code: 'https://github.com/aaleya5/SmartKeep',
    stack: ['FastAPI', 'PostgreSQL', 'pgvector', 'Sentence Transformers', 'React', 'Docker'],
  },
  {
    slug: 'mayyat-company',
    name: 'Mayyat Company',
    demo: 'records',
    summary: 'Record keeping for a community burial organisation',
    lead: 'A community burial organisation runs its records on this system. It holds more than 3,000 entries and generates their certificates as PDFs.',
    hook: 'Certificates used to be a fully manual job. Filter the records, then prepare one.',
    long: 'A production record management system used by a real community organisation. People enter, filter and track records from a dashboard inspired by Tally, and certificates are generated straight from the data.',
    does: [
      'Holds and searches over 3,000 structured records',
      'Generates PDF certificates, replacing a fully manual process',
      'Filters on several fields at once with tuned PostgreSQL queries',
      'Tracks records as they change, on a Tally-inspired dashboard',
    ],
    status: 'Live, used by the organisation',
    code: 'https://github.com/aaleya5/mayyat-company',
    stack: ['PostgreSQL', 'Node.js', 'Express.js', 'React'],
  },
  {
    slug: 'gdg-charusat-website',
    name: 'GDG CHARUSAT website',
    summary: 'The official site for the campus developer club, built in 3 weeks',
    long: 'The official website of Google Developer Club at CHARUSAT. Two of us built the whole interface from scratch in 3 weeks.',
    does: ['Delivers the club’s full public site in React', 'Built by a two-person frontend team', 'Styled with Tailwind CSS'],
    status: 'Launched',
    stack: ['React', 'Tailwind CSS'],
  },
  {
    slug: 'quotation-tracker',
    name: 'Quotation tracker',
    summary: 'Logs every quote a 10-person sales team sends, without anyone typing it in',
    long: 'Part of my automation work at Patwa Kinarivala Electronics. Quotations already went out with the CEO on copy, so the workflow reads those emails and keeps one central log.',
    does: ['Reads quotation emails as they are sent', 'Logs each one to a shared Excel sheet', 'Gives one view across 10 sales staff'],
    status: 'Built for internal use',
    stack: ['Power Automate', 'Excel'],
  },
  {
    slug: 'sample-project-one',
    sample: true,
    name: 'Project five',
    summary: 'One line on what it does and who it helps',
    long: 'Two or three sentences about the problem, what you built, and what happened when people used it.',
    does: ['The most useful thing it does', 'The hardest part you solved', 'A result you can put a number on'],
    status: 'In progress',
    stack: ['Next.js', 'MongoDB', 'Redis'],
  },
  {
    slug: 'sample-project-two',
    sample: true,
    name: 'Project six',
    summary: 'One line on what it does and who it helps',
    long: 'Two or three sentences about the problem, what you built, and what happened when people used it.',
    does: ['The most useful thing it does', 'The hardest part you solved', 'A result you can put a number on'],
    status: 'In progress',
    stack: ['NestJS', 'GraphQL', 'Prisma'],
  },
]
