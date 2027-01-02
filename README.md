<div align="center">

# Dewashish Lambore

**My portfolio is a 3D extension board. Every plug is a section.**

[**heydewashish.pages.dev**](https://heydewashish.pages.dev) · [Work](https://heydewashish.pages.dev/projects) · [Resume](https://heydewashish.pages.dev/resume) · [LinkedIn](https://www.linkedin.com/in/dewashish-lambore-927048318/) · [X](https://x.com/DewashishHL)

<a href="https://heydewashish.pages.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/home-dark.webp">
    <img src="docs/home-light.webp" alt="The home page: a 3D extension board with plugs for Work, Social, Time, Code and Yap, a spare socket, a red switch and a toy car" width="100%">
  </picture>
</a>

<sub>Switch GitHub between light and dark and this picture changes too, like the red switch on the board.</sub>

</div>

## The board

It is drawn live with three.js, and everything on it does something:

| Try this | What happens |
| --- | --- |
| Point at a plug | It lifts, and some show a preview card |
| Click a plug | Its page opens, and the board docks at the bottom as the menu |
| Drag a plug | It comes out of its socket, loses power, and springs back when you let go |
| Flip the red switch | The lights go out, the plugs glow and your cursor becomes a torch |
| Click the spare socket | An email to me opens, for your idea |
| Click the toy car | A [flying car game](https://dewashishcodes.github.io/tesla-roadster-sim/) opens |
| Flick the toy car hard | It jumps off the end and flies back in from the other side |

The watch shows the real time in India, and the screen on the Code plug shows my recent GitHub activity.

## What's inside

- **Work**: seven featured projects, each with its own page: problem, build, how it works, proof and links to demos on YouTube and X.
- **Social**, **Time** (Pune clock and the year in dots), **Code** (GitHub calendar and LeetCode), **Yap** (a talk-to-text demo).
- **The board**: plugs pull out of their sockets, the red switch is the dark mode, the spare socket emails me, and the toy car opens a game or jumps off the end when flicked hard.
- **Extras**: ⌘K / `/` command menu, generative ambient music, visitor counter, resume and 404 pages. Without WebGL, plain links replace the board.

## Stack

| Part | Tech |
| --- | --- |
| Frontend | Vite 6, React 18, three.js, Tailwind CSS v4, framer-motion |
| Backend | Cloudflare Pages Functions (GitHub and LeetCode proxies), D1 (visitor counter, 6 h cache) |
| Content | One file: `frontend/src/content/content.json` |

Code map: `src/board/` is the 3D scene in plain three.js, `src/PlugBoard.jsx` connects it to React, `src/sections/` holds the pages.

## Run locally

```bash
cd frontend
npm install
npm run build && npm run api   # Pages Functions + D1 on :8788
npm run dev                    # site on :5173, proxies /api to :8788
```

The first time, create the local database with `npx wrangler d1 execute portfolio --file schema.sql --local`.

The site works without the API: it shows the GitHub and LeetCode numbers saved in `content.json`.

### Secrets

| Where | Variable | Purpose |
| --- | --- | --- |
| `frontend/.dev.vars` (local) and Pages secrets (production) | `GITHUB_TOKEN` | Read-only token for the contributions graph and repo stats |

## Editing content

Everything shown on the site lives in `frontend/src/content/content.json`. Project media is in `frontend/public/media`.

## API

| Route | Description |
| --- | --- |
| `GET /api/github/contributions` | Contribution calendar and streaks |
| `GET /api/leetcode` | Solved counts and active days |
| `GET /api/github/repos?names=owner/repo,...` | Stars, forks, language, last push |
| `POST /api/visit` / `GET /api/visits` | Visitor counter |

Code: `frontend/functions/api/*` (routes), `frontend/server/lib.js` (shared helpers), `frontend/schema.sql` (D1 tables). Tests: `npm test`.

## Deploying

Hosted on Cloudflare Pages (project `heydewashish`, D1 database `portfolio`):

```bash
cd frontend
npx wrangler login        # once
npm run deploy            # build + upload
npx wrangler pages secret put GITHUB_TOKEN --project-name heydewashish   # once
npx wrangler d1 execute portfolio --file schema.sql --remote                     # once, or after schema changes
```

Pages serves `index.html` for unknown paths, so links like `/projects/yap` work.

## Credits

See [CREDITS.md](CREDITS.md).
