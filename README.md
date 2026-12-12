# Alok Patel — personal website

Built with Astro + TypeScript. Content lives in `src/content/`, one Markdown file per item. Hosted on Vercel: every push to `main` redeploys the site automatically (about a minute).

## Run it locally
```
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## How to update the site
| To change… | Edit |
|---|---|
| Name, links, headline, quick facts, skills, nav | `src/data/site.ts` |
| About Me story | `src/data/about.md` |
| A job, internship, research, leadership or club role | a file in `src/content/experiences/` (copy one to add) |
| A project | a file in `src/content/projects/` (status: `completed` / `in-progress`) |
| Courses (`term: completed` or e.g. `Spring 2027`) | `src/content/courses/` |
| Honors, awards, certifications, activities | the matching folder in `src/content/` |
| Photos and logos | put the file in `public/images/…`, then reference it as `/images/…` |
| Résumé PDF | replace `public/files/AlokPatel_Resume.pdf` (**remove the phone number first**) |
| Colors, fonts, spacing | `src/styles/tokens.css`; theme effects in `src/styles/global.css` |

- `draft: true` hides an item; `placeholder: true` shows a "Coming soon" label.
- `featured: true` puts an experience or project on the homepage.
- Each new term: change upcoming courses to `term: completed`.

## Themes
Dark is the default. The header button cycles dark → light → vivid; the visitor's choice is remembered.

## Domain
`site` in `astro.config.mjs` must match the live URL (used for the sitemap and link previews). Update it if you add a custom domain.
