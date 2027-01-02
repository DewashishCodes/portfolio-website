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

## Pages

| Work | A project |
| --- | --- |
| ![Work page: a list of seven projects with a preview of the selected one](docs/work.webp) | ![Yap project page with its pitch, demo links, numbers and story](docs/project.webp) |
| **Code, in the dark** | **Home, on a phone** |
| ![Code page: a year of GitHub contributions and LeetCode counts](docs/code.webp) | <p align="center"><img src="docs/phone.webp" alt="Home page on a phone, where the board becomes a tall panel" width="200"></p> |

- **Work**: seven featured projects, each with the problem, what I built, how it works and numbers to back it up.
- **Social**: where to find me.
- **Time**: the clock in Pune, and the year as one dot per day.
- **Code**: GitHub contributions and LeetCode counts.
- **Yap**: what you say, next to what [Yap](https://tryyap.web.app/) types.
- **About** and **Resume**: click my name, or the button in the corner.

## Projects on the board

| Project | What it does | Links |
| --- | --- | --- |
| **Yap** | Voice keyboard for India: speak Hinglish or an Indian language, get clean text in any app | [Story](https://heydewashish.pages.dev/projects/yap) · [Demo](https://tryyap.web.app/) |
| **Clawdford Market** | Gives an AI agent a budget it can't exceed, instead of a wallet it can lose | [Story](https://heydewashish.pages.dev/projects/clawdford) · [Code](https://github.com/DewashishCodes/clawdford-market-aevum) · [Site](https://clawdford-market.pages.dev) |
| **Agent Office** | Coding agents plan, build, review and test your work; you merge from your phone | [Story](https://heydewashish.pages.dev/projects/agent-office) · [Code](https://github.com/DewashishCodes/agent-office) |
| **Dolphin** | Memory for AI apps that lasts from one session to the next | [Story](https://heydewashish.pages.dev/projects/dolphin) · [Code](https://github.com/DewashishCodes/dolphin) |
| **Janus** | An AI agent that recovers failed payments, with fixed rules that overrule the AI | [Story](https://heydewashish.pages.dev/projects/janus) · [Code](https://github.com/DewashishCodes/Janus) |
| **Thahaka** | Records a stand-up set and shows which jokes landed | [Story](https://heydewashish.pages.dev/projects/thahaka) · [Code](https://github.com/DewashishCodes/thahaka) · [Try it](https://thahaka.dewashish-lambore.workers.dev) |
| **Periphery** | Turns the edges of a Windows touchpad into volume, brightness and window controls | [Story](https://heydewashish.pages.dev/projects/periphery) · [Code](https://github.com/DewashishCodes/periphery) · [Download](https://github.com/DewashishCodes/periphery/releases/latest) |

Also on the site: [Tokenmeter](https://github.com/DewashishCodes/tokenmeter) and [BharatPrivacyPrint](https://github.com/DewashishCodes/BharatPrivacyPrint).

## Keyboard and accessibility

| Key | Action |
| --- | --- |
| `Ctrl` `K`, `⌘` `K` or `/` | Open the command menu: pages, projects, theme, music and links |
| `↑` `↓` `Enter` | Move and choose in the menu |
| `Esc` | Step back: project, then Work, then the board |

- **No WebGL?** Plain links take the board's place. Screen readers and keyboards always get those links.
- **Reduced motion** is respected: no cursor tilt, no car jumps, no autoplaying clips.
- **Sound** never plays before you touch the page. The ambient music is off until you turn it on, and is generated in the browser rather than played from a file.

## How it works

```mermaid
flowchart LR
  subgraph Browser
    Content[content.json] --> App[React pages]
    App <--> Board[three.js board]
  end
  App -->|/api| Functions[Cloudflare Pages Functions]
  Functions <--> D1[(D1: 6 h cache, visit count)]
  Functions --> GitHub
  Functions --> LeetCode
```

| Part | Tech |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS 4, Framer Motion |
| 3D | Plain three.js, loaded as a separate chunk |
| Backend | Cloudflare Pages Functions and D1 |
| Hosting | Cloudflare Pages |

A few choices worth knowing:

- **The site never waits for the API.** It starts with the numbers saved in `content.json` and swaps in live ones if they arrive.
- **The board stays mounted** while pages change, so it moves to the dock instead of reloading.
- **The car's physics don't know about three.js**, so they are tested in plain Node.
- **The router is a few lines** in `src/ui.jsx`. Seven pages and the project pages don't need a library.

## Code map

```text
frontend/
├── src/
│   ├── App.jsx            routes and page frame
│   ├── PlugBoard.jsx      connects the 3D board to React, plus the plain links
│   ├── CommandMenu.jsx    Ctrl K menu
│   ├── live.js            live GitHub, LeetCode and visitor numbers
│   ├── board/             the 3D scene, in plain three.js
│   │   ├── index.js       layout, lights and the frame loop
│   │   ├── plugs.js       every plug and its moving parts
│   │   ├── cables.js      cables that swing
│   │   ├── car.js         the toy car's physics
│   │   └── pointer.js     hover, tap and drag
│   ├── sections/          one file per page
│   └── content/           content.json, all the text on the site
├── functions/api/         API routes
├── server/lib.js          helpers shared by the routes
├── public/                images, clips, icons and the resume
└── schema.sql             D1 tables
```

## Run locally

You need Node.js 22 or newer.

```bash
git clone https://github.com/DewashishCodes/portfolio-website.git
cd portfolio-website/frontend
npm install
npm run dev
```

Open <http://localhost:5173>. This is enough for most work: without the API, the site uses its saved numbers.

### With the API

Create the local database once:

```bash
npx wrangler d1 execute portfolio --file schema.sql --local
```

For live GitHub numbers, put a read-only [GitHub token](https://github.com/settings/tokens) in `frontend/.dev.vars`. Git ignores this file.

```ini
GITHUB_TOKEN=your_token
```

Then run the API next to `npm run dev`, in a second terminal:

```bash
npm run build && npm run api
```

It runs on port 8788, and the dev server passes `/api` requests to it.

## Scripts and tests

Run these from `frontend/`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 5173 |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve that build, without the API |
| `npm run api` | Serve that build with the API, on port 8788 |
| `npm test` | Run the tests |
| `npm run deploy` | Build and publish to Cloudflare Pages |

The tests are plain Node scripts with no framework. They cover the API helpers, the contribution levels and the car's physics.

## Editing content

Almost all the text on the site lives in [`content.json`](frontend/src/content/content.json). To add a project, add an entry to `projects`:

| Field | Meaning |
| --- | --- |
| `slug` | The page address: `/projects/<slug>` |
| `title`, `kind`, `pitch` | Name, short label and one-line summary |
| `featured` | `true` puts it in the main Work list, `false` under "Also" |
| `cover`, `clip` | Screenshot and optional demo video, from `public/media` |
| `icon`, `color` | Logo for the command menu; without one, the first letter on this colour |
| `site`, `github`, `youtube`, `x` | Links; leave one empty to hide its button (`null` for `site`) |
| `proof` | Three numbers, each with a `value` and a `label` |
| `problem`, `built`, `how`, `stack`, `note` | The story on the project page |

Projects appear in the order they are listed. Every project needs a `cover`, unless it has a diagram set up in `src/Cover.jsx`.

## API

| Route | Returns |
| --- | --- |
| `GET /api/github/contributions` | Contribution calendar, streaks, public repos, stars and followers |
| `GET /api/github/repos?names=owner/repo,...` | Stars, forks, language and last push, for up to 20 repos |
| `GET /api/leetcode` | Solved counts by difficulty, and active days |
| `GET /api/visits` | Visitor count |
| `POST /api/visit` | Counts a visit and returns the new total |

- **Caching**: GitHub and LeetCode replies are kept in D1 for 6 hours.
- **Errors**: `422` for bad repo names, `429` after 20 visits an hour from one address, `502` if GitHub or LeetCode fails, `503` if `GITHUB_TOKEN` is missing.
- **Privacy**: the visitor counter stores a hash of the IP address, never the address itself. Hashes older than an hour are deleted at the next counted visit.

## Deploying

The site runs on Cloudflare Pages as `heydewashish`, with a D1 database called `portfolio`. Run these from `frontend/`.

First time only:

```bash
npx wrangler login
npx wrangler d1 execute portfolio --file schema.sql --remote
npx wrangler pages secret put GITHUB_TOKEN --project-name heydewashish
```

Every time after that:

```bash
npm test
npm run deploy
```

Run the `d1 execute` line again if `schema.sql` changes. Deploying your own copy? Change the project name and database ID in `frontend/wrangler.toml`, and the address in `seo.url` in `content.json`.

Pages serves `index.html` for unknown paths, so links like `/projects/yap` open directly.

## Credits

Built by [Dewashish Lambore](https://heydewashish.pages.dev) in Pune, India. The mascot, screenshots and demo clips are my own. Fonts, tech logos and three.js are listed with their licences in [CREDITS.md](CREDITS.md).

Got an idea? Plug it into the spare socket, or [find me on LinkedIn](https://www.linkedin.com/in/dewashish-lambore-927048318/).
