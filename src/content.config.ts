/**
 * Content model. Every item on the site is one Markdown file in src/content/<collection>/.
 * The schemas below validate each file at build time, so a typo or missing field fails
 * the build with a clear message instead of silently breaking a page.
 *
 * Shared flags on every item:
 *   placeholder: true  -> shown on the site with a visible "Details coming soon" label
 *   draft: true        -> hidden from the live site entirely
 *   featured: true     -> eligible for Home and the audience views
 *   order              -> manual sort tie-breaker (lower first)
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// "2026-10", "2026", or "present"
const yearMonth = z
  .string()
  .regex(/^(\d{4}(-\d{2})?|present)$/, 'Use YYYY, YYYY-MM, or "present"');

const flags = {
  placeholder: z.boolean().default(false),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  order: z.number().default(100),
};

const media = z
  .array(
    z.object({
      kind: z.enum(['image', 'video', 'model3d', 'pdf']),
      src: z.string().optional(), // path in /public or a video URL; omit for a placeholder frame
      alt: z.string(), // required: every image and video needs a text description
      caption: z.string().optional(),
    }),
  )
  .default([]);

const links = z
  .object({
    github: z.string().url().optional(),
    demo: z.string().url().optional(),
    video: z.string().url().optional(),
    paper: z.string().url().optional(),
    website: z.string().url().optional(),
  })
  .default({});

/** Jobs, internships, research, leadership, volunteering. */
const experiences = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experiences' }),
  schema: z.object({
    role: z.string(),
    org: z.string(),
    orgUrl: z.string().url().optional(),
    type: z.enum(['research', 'work', 'internship', 'leadership', 'volunteer']),
    location: z.string().optional(),
    start: yearMonth.optional(), // omit when the dates aren't confirmed yet
    end: yearMonth.optional(),
    summary: z.string(),
    cardBullets: z.array(z.string()).max(3).default([]), // 1-3 short lines for cards on Home
    logo: z.string().optional(), // path in /public, e.g. /images/logos/osu.svg
    logoText: z.string().optional(), // short initials shown in the logo placeholder
    cardLabel: z.string().optional(), // overrides the type label on cards, e.g. 'AI Model Training'
    parentOrg: z.string().optional(), // e.g. 'The Ohio State University' under 'Fisher College of Business'
    lead: z.string().optional(), // one bold sentence shown on cards above the bullets
    cta: z.string().optional(), // card link text, e.g. 'Explore my research'
    highlights: z.array(z.string()).default([]),
    skills: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    /** 'high-school' entries are kept off Home/About and shown under Earlier experience / Timeline. */
    era: z.enum(['college', 'high-school']).default('college'),
    detailPage: z.boolean().default(false),
    media,
    links,
    ...flags,
  }),
});

/** Technical, academic and engineering projects. */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.enum(['technical', 'academic', 'engineering', 'research']),
    status: z.enum(['completed', 'in-progress', 'planned']).default('completed'),
    role: z.string().optional(),
    team: z.string().optional(),
    tech: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    start: yearMonth.optional(),
    end: yearMonth.optional(),
    outcomes: z.array(z.string()).default([]),
    detailPage: z.boolean().default(false),
    relatedExperience: z.array(reference('experiences')).default([]),
    media,
    links,
    /** Optional interactive visual shown on the homepage card instead of the first image. */
    visual: z.enum(['glass-cube']).optional(),
    ...flags,
  }),
});

const education = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/education' }),
  schema: z.object({
    school: z.string(),
    level: z.enum(['university', 'high-school', 'program']),
    credential: z.string(),
    field: z.string().optional(),
    specialization: z.string().optional(),
    location: z.string().optional(),
    start: yearMonth.optional(),
    end: yearMonth,
    expected: z.boolean().default(false),
    gpa: z.string().optional(),
    distinctions: z.array(z.string()).default([]),
    ...flags,
  }),
});

/** Honors, awards, scholarships, honor societies. */
const awards = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/awards' }),
  schema: z.object({
    title: z.string(),
    issuer: z.string(),
    kind: z.enum(['honor', 'award', 'scholarship', 'program', 'competition']),
    date: yearMonth.optional(),
    description: z.string().optional(),
    relatedProject: reference('projects').optional(),
    /** Short lines shown on the homepage Highlights card. */
    cardLines: z.array(z.string()).default([]),
    /** Where the Highlights card links to. */
    href: z.string().optional(),
    logo: z.string().optional(),
    logoText: z.string().optional(),
    era: z.enum(['college', 'high-school']).default('college'),
    ...flags,
  }),
});

const certifications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/certifications' }),
  schema: z.object({
    name: z.string(),
    issuer: z.string(),
    date: yearMonth.optional(),
    url: z.string().url().optional(),
    ...flags,
  }),
});

const courses = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/courses' }),
  schema: z.object({
    code: z.string(),
    title: z.string(),
    /** 'completed', or the upcoming term name (e.g. 'Spring 2027'). */
    term: z.string().optional(),
    area: z.enum(['ai', 'systems', 'theory', 'software', 'data', 'math', 'business', 'other']),
    /** Optional link, e.g. to a project built in the course. */
    href: z.string().optional(),
    ...flags,
  }),
});

/** Papers, posters, talks, presentations. */
const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: z.object({
    title: z.string(),
    venue: z.string(),
    kind: z.enum(['paper', 'poster', 'talk', 'presentation']),
    date: yearMonth,
    authors: z.array(z.string()).default([]),
    url: z.string().url().optional(),
    ...flags,
  }),
});

/** Extracurriculars, athletics, interests, high-school highlights. */
const activities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/activities' }),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),
    category: z.enum(['extracurricular', 'athletics', 'interest', 'high-school']),
    start: yearMonth.optional(),
    end: yearMonth.optional(),
    description: z.string().optional(),
    /** Show as a card in About Me > Beyond the Classroom. Off = Timeline/Academics only. */
    showOnAbout: z.boolean().default(true),
    media,
    ...flags,
  }),
});

export const collections = {
  experiences,
  projects,
  education,
  awards,
  certifications,
  courses,
  publications,
  activities,
};
