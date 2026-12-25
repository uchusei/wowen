![WOWEN](assets/wowen-logos.svg)

# WOWEN

The website [www.wowen.se](https://www.wowen.se), built with Next.js, TypeScript, and Sanity ❤️

Texts, pictures, and search metadata are written in Sanity Studio, at [wowen.sanity.studio](https://wowen.sanity.studio). Design, layout, and motion live in the code, and follow the [WOWEN Brand Guidelines](https://brand.wowen.se).

## Start

Needs Node.js 24.

```bash
npm install
npm run dev
```

The site opens at http://localhost:3000. To work on the Studio, run `npm run studio` as well, and open http://localhost:3333.

The site runs without any secrets. To preview drafts, copy `.env.example` to `.env.local` and fill it in.

## How publishing works

| You change | What happens |
| --- | --- |
| Content in the Studio | Press Publish. Sanity calls `/api/revalidate`, and the site shows the change shortly after. |
| Code for the site | Push to `main`. Vercel builds it and puts it live. |
| Code for the Studio | Push to `main`. GitHub Actions builds it and puts it live at Sanity. |

If Sanity cannot reach the site, the content is still fetched again every hour.

## Set up once

1. **Sanity, CORS origins:** add `http://localhost:3000`, `http://localhost:3333`, and `https://www.wowen.se`, and allow credentials for all.
2. **Sanity, API tokens:** create a token with the role Viewer. Save it in Vercel as `SANITY_API_READ_TOKEN`.
3. **Vercel:** save a long random text as `SANITY_REVALIDATE_SECRET`.
4. **Sanity, webhooks:** send `POST` to `https://www.wowen.se/api/revalidate` on create, update, and delete, with the projection `{_type}` and the same secret.
5. **GitHub, Actions secrets:** create a token in Sanity with the role Deploy Studio, and save it as `SANITY_AUTH_TOKEN`.

## Folders

| Folder | Contains |
| --- | --- |
| `src/app/(site)` | The pages |
| `src/app/api` | Updates on publish, and the preview of drafts |
| `src/components` | What the pages are built from |
| `src/lib` | Motion, metadata, and other shared functions |
| `src/sanity` | What can be written in the Studio, and how the site reads it |
| `src/styles` | The site's styles, on top of the WOWEN design system |

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Starts the site on your computer |
| `npm run studio` | Starts the Studio on your computer |
| `npm run studio:deploy` | Puts the Studio live at Sanity |
| `npm run typegen` | Updates the types after a change in `src/sanity` |
| `npm run check` | Runs every check, and builds the site |

---

© 2026 [WOWEN](https://wowen.se). All rights reserved.
