export const ACCENT_COLORS = [
  { name: 'Classic Black', value: '#111827' },
  { name: 'Slate Dark', value: '#334155' },
  { name: 'Tech Blue', value: '#1d4ed8' },
  { name: 'Ocean Teal', value: '#0f766e' },
  { name: 'Deep Indigo', value: '#4338ca' },
  { name: 'Burgundy', value: '#7f1d1d' },
]

export const FONT_OPTIONS = [
  { label: 'Inter', value: "'Inter', sans-serif" },
  { label: 'Be Vietnam Pro', value: "'Be Vietnam Pro', sans-serif" },
  { label: 'Roboto', value: "'Roboto', sans-serif" },
  { label: 'Times New Roman', value: "'Times New Roman', Georgia, serif" },
  { label: 'Merriweather', value: "'Merriweather', serif" },
]

export const DEFAULT_DESIGN = {
  template: 'classic', // 'classic' | 'harvard' | 'modern' | 'minimal'
  lang: 'en',
  accentColor: '#111827',
  fontFamily: "'Inter', sans-serif",
  fontSize: 10,
  lineHeight: 1.35,
  sectionGap: 10,
  pagePadding: 11,
  showPhoto: true,
  photoShape: 'square', // 'square' | 'rounded' | 'circle'
  photoSize: 90, // px
}

export const DEFAULT_CV = {
  cvTitle: 'Nguyen-Van-A-CV',
  personal: {
    fullName: 'Nguyen Van A',
    jobTitle: 'Software Engineer Intern',
    photo: '',
    contacts: [
      { id: 'c-addr', label: 'Address', value: 'Da Nang, Vietnam' },
      { id: 'c-phone', label: 'Phone', value: '(+84) 9xx xxx xxx' },
      { id: 'c-email', label: 'Email', value: 'nguyenvana@gmail.com' },
      { id: 'c-github', label: 'GitHub', value: 'github.com/nguyenvana' },
      { id: 'c-linkedin', label: 'LinkedIn', value: 'linkedin.com/in/nguyenvana' },
      { id: 'c-web', label: 'Website', value: 'nguyenvana.dev' },
    ],
  },
  blocks: [
    {
      id: 'blk-summary',
      type: 'objective',
      kind: 'paragraph',
      title: 'SUMMARY',
      zone: 'main',
      data: {
        text: 'Final-year Software Engineering student with hands-on experience building full-stack web applications using JavaScript, React, and Node.js. Built 10+ RESTful APIs and deployed responsive web apps for student projects. TOEIC 650. Seeking a Software Engineer Intern position to contribute to production systems and grow with an engineering team.',
      },
    },
    {
      id: 'blk-education',
      type: 'education',
      kind: 'timeline',
      title: 'EDUCATION',
      zone: 'main',
      data: {
        items: [
          {
            id: 'edu-1',
            period: 'Sep 2023 - Expected Jun 2027',
            title: 'University of Information Technology',
            subtitle: 'B.Eng. in Software Engineering — GPA: 3.3/4.0',
            description:
              'Relevant coursework: Data Structures & Algorithms, Object-Oriented Programming, Databases, Web Development, Computer Networks\nHonors: Academic Excellence Scholarship (2024, 2025)',
            bulletMode: false,
          },
        ],
      },
    },
    {
      id: 'blk-skills',
      type: 'skills',
      kind: 'keyValue',
      title: 'TECHNICAL SKILLS',
      zone: 'sidebar',
      data: {
        items: [
          { id: 'sk-1', label: 'Languages', value: 'JavaScript, TypeScript, Java, SQL, HTML/CSS' },
          { id: 'sk-2', label: 'Frameworks & Libraries', value: 'ReactJS, Next.js, Node.js, ExpressJS' },
          { id: 'sk-3', label: 'Databases & Tools', value: 'PostgreSQL, MongoDB, Redis, Git, GitHub, Docker, Postman' },
          { id: 'sk-4', label: 'English', value: 'TOEIC 650 (Reading technical documentation & basic communication)' },
        ],
      },
    },
    {
      id: 'blk-projects',
      type: 'projects',
      kind: 'projects',
      title: 'PROJECTS',
      zone: 'main',
      data: {
        items: [
          {
            id: 'proj-1',
            period: 'Jan 2026 - Apr 2026',
            title: 'Clinic Appointment Booking Web App',
            link: 'github.com/nguyenvana/clinic-booking',
            role: 'Backend Developer · Team of 4',
            techStack: 'Node.js, ExpressJS, PostgreSQL, Redis, Docker',
            description:
              'Overview: Online booking web app helping patients schedule clinic visits without phone queues.\n• Built 12 RESTful APIs for appointment scheduling, doctor availability, and role-based authentication.\n• Added Redis caching for high-traffic endpoints, reducing average API response time by ~40%.\n• Evidence: Live demo deployed with Docker & full API documentation on GitHub README.',
          },
          {
            id: 'proj-2',
            period: 'Sep 2025 - Dec 2025',
            title: 'Campus Food Pre-Order System',
            link: 'github.com/nguyenvana/campus-food',
            role: 'Full-stack Developer · Team of 3',
            techStack: 'ReactJS, TypeScript, Node.js, MongoDB',
            description:
              'Overview: Web application enabling students to pre-order canteen meals and track order status.\n• Designed MongoDB schemas and responsive order checkout flow for desktop and mobile devices.\n• Implemented real-time order status updates and automated CI checks via GitHub Actions.\n• Evidence: Trialed with ~100 student test orders during course showcase.',
          },
        ],
      },
    },
    {
      id: 'blk-experience',
      type: 'experience',
      kind: 'timeline',
      title: 'EXPERIENCE & ACTIVITIES',
      zone: 'main',
      data: {
        items: [
          {
            id: 'exp-1',
            period: 'Oct 2024 - Present',
            title: 'University IT Club',
            subtitle: 'Technical Team Member',
            description:
              '• Co-organized 2 Git & Web Development workshops for ~60 freshmen and maintained club onboarding docs.\n• Collaborated in a 4-member team at Student Hackathon 2025, reaching Top 5 out of 35 teams.',
            bulletMode: true,
          },
        ],
      },
    },
    {
      id: 'blk-certifications',
      type: 'certifications',
      kind: 'datedList',
      title: 'CERTIFICATIONS',
      zone: 'sidebar',
      data: {
        items: [
          {
            id: 'cert-1',
            date: '2025',
            text: 'TOEIC Certificate – Score: 650/990 (IIG Vietnam)',
          },
        ],
      },
    },
  ],
  design: DEFAULT_DESIGN,
}

export const EMPTY_CV = {
  cvTitle: 'My-New-CV',
  personal: {
    fullName: 'Nguyen Van A',
    jobTitle: 'Software Engineer Intern',
    photo: '',
    contacts: [
      { id: 'c-addr', label: 'Address', value: 'Da Nang, Vietnam' },
      { id: 'c-phone', label: 'Phone', value: '' },
      { id: 'c-email', label: 'Email', value: 'email@example.com' },
      { id: 'c-github', label: 'GitHub', value: 'github.com/username' },
    ],
  },
  blocks: [
    {
      id: 'blk-b-obj',
      type: 'objective',
      kind: 'paragraph',
      title: 'SUMMARY',
      zone: 'main',
      data: {
        text: 'Write a 2-3 sentence summary highlighting your year, major, key projects/numbers, certifications, and target role.',
      },
    },
    {
      id: 'blk-b-edu',
      type: 'education',
      kind: 'timeline',
      title: 'EDUCATION',
      zone: 'main',
      data: {
        items: [
          {
            id: 'edu-b-1',
            period: '2023 - Expected 2027',
            title: 'Your University Name',
            subtitle: 'B.Eng. in Software Engineering — GPA: 3.5/4.0',
            description: 'Relevant coursework: Data Structures & Algorithms, OOP, Databases',
            bulletMode: false,
          },
        ],
      },
    },
    {
      id: 'blk-b-sk',
      type: 'skills',
      kind: 'keyValue',
      title: 'TECHNICAL SKILLS',
      zone: 'sidebar',
      data: {
        items: [
          { id: 'sk-b-1', label: 'Languages', value: 'JavaScript, HTML/CSS' },
          { id: 'sk-b-2', label: 'Frameworks', value: 'ReactJS, Node.js' },
        ],
      },
    },
  ],
  design: DEFAULT_DESIGN,
}
