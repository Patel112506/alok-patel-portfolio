/**
 * Site-wide settings: identity, links, navigation, the "Now" line, and what each
 * audience view features. Edit this file to change anything that isn't a single
 * project/experience/award.
 */
export const site = {
  name: 'Alok Patel',
  shortName: 'AP',
  headline: 'Computer Science & Engineering student at The Ohio State University',
  // Short facts shown under the name on the homepage, like a résumé header.
  heroDetails: ['Specialization in Artificial Intelligence', 'Class of 2028', 'Columbus, OH'],
  intro:
    'Third-year student with experience in full-stack web development and data analysis in Python and R. Undergraduate research assistant studying how generative AI is changing business and startups.',
  location: 'Columbus, OH',
  email: 'alokkumarp2511@gmail.com',
  // Phone number intentionally omitted from the public site.
  links: {
    github: 'https://github.com/Patel112506',
    linkedin: 'https://www.linkedin.com/in/alok-patel-8709572aa/',
  },
  // Put a square photo in public/images/ and set e.g. '/images/portrait.jpg'.
  portrait: '/images/portrait.jpg' as string | null,
  resumePdf: '/files/AlokPatel_Resume.pdf',
  cvPdf: null as string | null, // TODO: add an academic CV PDF, or generate one from /cv in step 4
  now: {
    updated: '2026-12',
    text: 'Researching how generative AI is reshaping startups at Fisher College of Business, and training frontier language models at Handshake AI.',
  },
  seo: {
    titleSuffix: 'Alok Patel',
    description:
      'Alok Patel — Computer Science & Engineering student at The Ohio State University specializing in AI. Research, projects, experience, and résumé.',
  },
};

/** Quick facts shown beside the About Me text. */
export const aboutFacts = [
  { label: 'From', value: 'Gujarat, India → Ohio' },
  { label: 'Studying', value: 'Computer Science & Engineering (AI), The Ohio State University' },
  { label: 'Graduating', value: 'May 2028' },
  { label: 'Next', value: "Master's, and possibly a Ph.D., in AI" },
  { label: 'Languages', value: 'English, Gujarati, Hindi' },
];

/** Interests outside school, shown as chips on About Me. */
export const interests = ['Gym', 'Running', 'Anime', 'Ping pong', 'Topgolf', 'Late-night bowling'];

/** Technical skills, grouped exactly as on the current résumé. Shown on the homepage. */
export const skillGroups = [
  { name: 'Languages', items: ['Java', 'Python', 'R', 'HTML', 'CSS', 'JavaScript'] },
  { name: 'Software Development', items: ['Object-oriented programming', 'Data structures', 'Debugging', 'Unit testing (JUnit)'] },
  { name: 'Development Tools', items: ['VS Code', 'Git', 'GitHub', 'Eclipse'] },
  { name: 'AI Tools', items: ['Claude', 'VS Code AI agent', 'LLM evaluation'] },
  { name: 'Data & Productivity', items: ['Microsoft Excel', 'Word', 'PowerPoint', 'Outlook'] },
  { name: 'Engineering & Design', items: ['Autodesk Fusion 360', 'Onshape', '3D modeling', '3D printing'] },
];

export const nav = [
  { label: 'About Me', href: '/about' },
  { label: 'Experience', href: '/experience' },
  { label: 'Projects', href: '/projects' },
  { label: 'Academics', href: '/academics' },
  { label: 'Timeline', href: '/timeline' },
] as const;

export type SiteConfig = typeof site;
