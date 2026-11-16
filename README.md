# Galactic Water Federation (GWF)

A four-page static site for a Discord community that reminds people to drink water.
No build step, no framework, no bundler: open a page and it runs.

**Content rule for the whole site:** everything must be true, plain and short.
No invented numbers, people, history or prizes. See `SETUP-GUIDE.md`.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: headline, the one rule, what actually happens, two ways to join |
| `about.html` | Why the name is a joke, what GWF does and doesn't do, how cycles work |
| `join.html` | Join the Discord community, or apply to the team (name, preferred name, email, Discord) |
| `results.html` | First Cycle final standings and the winner key check |

Shared assets:

- `style.css`: the complete design system (tokens, layout, components, responsive rules).
- `js/config.js`: Supabase project URL and public anon key (leave blank for preview mode).
- `js/site.js`: mobile navigation, team application submission, receipt, Discord redirect.
- `js/water.js`: fixed WebGL caustic field with pointer ripples and reduced-motion fallback.
- `js/terminal.js`: SHA-256 winner key check, attempt limiting, reward reveal.
- `assets/`: logo (`logo.png`, `logo-180.png`, `favicon.svg`) and the OG share image (`og.png`).
- `supabase/schema.sql`: table, constraints, row level security (insert-only).
- `robots.txt`, `sitemap.xml`: search engine files (replace the domain placeholder).

## Run locally

Any static server works. Browsers restrict some APIs on `file://`, so use a server:

```bash
python -m http.server 4321
# http://localhost:4321
```

or `npx serve .` if Node is available.

## Typography

Loaded from Google Fonts with `preconnect` and `display=swap`:

- **Saira Condensed**: display headlines, the wordmark.
- **EB Garamond**: body copy.
- **JetBrains Mono**: labels, tables, the terminal.

Body copy is 16px with generous line height and a measure under 70 characters. Remove the
Google Fonts `<link>` tags and the site falls back to Georgia and the system sans stack.

## Look and feel

An editor's annual report, not a SaaS dashboard: flat surfaces, hairline rules, ruled
tables, editorial type. Palette: deep ocean blue-black, pale foam, cyan. The water-drop
logo inside an orbit ring is the only decoration — the ring is the "galactic" part of the
name, which is a joke the site explains openly.

## Connect Supabase

The team application form works immediately in **preview mode**: it validates and renders a
receipt, but nothing leaves the browser. To store real submissions:

1. Create a Supabase project.
2. SQL Editor → paste `supabase/schema.sql` → run.
3. Project Settings → API → copy the **Project URL** and the **anon public** key.
4. Paste both into `js/config.js`.

The anon key is public by design. The table grants `insert` to `anon` and revokes `select`,
so visitors can submit but can never read anything back. Never put a `service_role` key in
`js/config.js` or anywhere in the browser.

## Winner keys

`results.html` checks winner keys entirely in the browser (SHA-256 digests in
`js/terminal.js`). Placeholder keys: `pass1`, `pass2`, `pass3` — rotate them before launch
(the rotation command is in `SETUP-GUIDE.md`). This is obfuscation, not security; rewards
are claimed by showing the screen to a host in the Discord.

## Deploying

Upload the HTML files, `style.css`, `assets/` and `js/` to any static host (Cloudflare
Pages, Netlify, Vercel, GitHub Pages). Everything is relative-path based, so subdirectory
hosting works. Keep `supabase/` and `.claude/` out of the public root.

## Before you go live

Search the project for: `YOUR-INVITE-HERE`, `WINNER-`, `YOUR-DOMAIN-HERE`.
All of them must be replaced. The full checklist is in `SETUP-GUIDE.md`.
