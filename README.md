# Galactic Water Federation

A five-page static site for a fictional interstellar hydration regulator. No build step, no framework, no bundler: open a page and it runs.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: editorial hero, certified sector ledger, instruments, certification process |
| `about.html` | Mandate, charter history, directives in force, biological tracking, compliance protocol |
| `roster.html` | The High Council: four directors and their registry tags |
| `engage.html` | Personnel application and the Interstellar Funding Manifest |
| `terminal.html` | Cycle 218 standings and the secure winner matrix terminal |

Shared assets:

- `style.css`: the complete design system (tokens, layout, components, responsive rules).
- `js/config.js`: Supabase project URL, public anon key, table names.
- `js/site.js`: mobile navigation, tier selection, form validation, submission, receipts.
- `js/water.js`: fixed WebGL caustic field with pointer ripples and reduced-motion fallback.
- `js/terminal.js`: SHA-256 key verification, attempt limiting, reveal panel.
- `supabase/schema.sql`: tables, constraints, row level security policies.

## Run locally

Any static server works. Browsers restrict some APIs on `file://`, so use a server:

```bash
python -m http.server 4321
# http://localhost:4321
```

or `npx serve .` if Node is available.

## Typography

Loaded from Google Fonts with `preconnect` and `display=swap`:

- **Newsreader**: page titles, section headings, the directive quote, endowment totals.
- **IBM Plex Sans**: body copy, interface labels, tables, telemetry.

Body copy runs at 16px with 1.7 line-height and a measure under 70 characters. Headings use optical sizing and negative tracking at display sizes. Remove the Google Fonts `<link>` tags and the site falls back to Georgia and the system sans stack with no other changes.

## Look and feel

The brief is a regulator's annual report, not a SaaS dashboard. Pages use flat surfaces, hairline rules, ruled tables and editorial type. The palette is deep ocean blue-black, pale foam, cyan and glacial blue, adapted from the monochrome structure of the Bugatti DESIGN.MD system. There are no gradient headings, glow effects, grid overlays, eyebrow kickers, gauge heroes or card grids.

A fixed WebGL caustic field runs behind every page. It is strongest in the home hero and page heads, then fades into near-solid water behind long copy so the text stays readable. Moving the pointer bends the caustics and a click sends a ring through them. The field renders at a capped pixel ratio, stops while the tab is hidden and becomes a still frame under `prefers-reduced-motion`. If WebGL is unavailable, the layered CSS background remains.

## Connect Supabase

The forms work immediately in **preview mode**: they validate and render a receipt, but nothing leaves the browser. To store real submissions:

1. Create a Supabase project.
2. Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it.
3. Go to **Project Settings → API** and copy the **Project URL** and the **anon public** key.
4. Paste both into `js/config.js`:

```js
window.GWF_CONFIG = {
  supabaseUrl: "https://<project-ref>.supabase.co",
  supabaseAnonKey: "<anon public key>",
  tables: { applications: "gwf_applications", endowments: "gwf_endowments" }
};
```

5. Reload the page, submit a test application, then check **Table Editor → gwf_applications**.

### Why `js/config.js` and not `.env`

A static site with no build step never reads `.env`; only server processes do. The anon key is not a secret. It is published in the bundle by design, so it belongs in a browser-readable config file. What protects the data is RLS: both tables grant `insert` to `anon` and revoke `select`, so visitors can submit but cannot read anything back.

Never place a `service_role` key in `js/config.js`, in any HTML file, or in any client-side script. It bypasses RLS entirely.

If the anon key is missing or wrong, the form shows the PostgREST error in a red alert rather than failing silently. Common causes: schema not applied, table names changed in config, or RLS policy missing.

## Terminal keys

The terminal accepts three keys, case-insensitive:

| Key | Revealed rank |
| --- | --- |
| `pass1` | Prime Volumetric Architect |
| `pass2` | Quadrant Hydration Sovereign |
| `pass3` | Orbital Glug Adjudicator |

Only SHA-256 digests are stored in `js/terminal.js`, so the plaintext keys never appear in the source. Verification runs locally with `crypto.subtle`, allows five attempts, then locks the session for 30 seconds. No key is transmitted.

To rotate a key, generate a digest and replace one entry in the `RANKS` map:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('new-key-here').digest('hex'))"
```

This is obfuscation, not security: anyone can read the digests or bypass the UI, and the "prize" is a piece of text. Do not reuse real credentials as keys.

## Content notes

- Every organisation, person, metric, sector and prize is fictional.
- Credits are simulated. No payment processor is integrated and the portal never asks for card numbers, bank details or wallet secrets.
- The footer and the funding form both state that no live currency is processed, so visitors cannot mistake the page for a real charity.
- The terminal reveal ends with a micro-text disclaimer: the physical prize does not exist and the decryption exists to flatter the command team.

## Design skills

Two local design skills were installed into `.claude/skills/` and used to set the rules above:

```bash
npx skills add pbakaus/impeccable -a claude-code -y --copy
npx skills add Leonxlnx/taste-skill -a claude-code -y --copy
```

They are development aids only. Nothing in `.claude/` is loaded by the site.

## Deploying

Upload the HTML files, `style.css` and `js/` to any static host (Cloudflare Pages, Netlify, GitHub Pages, S3). Everything is relative-path based, so subdirectory hosting works. Keep `supabase/` and `.claude/` out of the public root.
