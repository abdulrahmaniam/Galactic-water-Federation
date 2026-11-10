# Galactic Water Federation

A small static site for a real Discord community. The community reminds people to drink water, runs hydration cycles, and lets people apply to help host. “Galactic” is a metaphor in the name. The site does not pretend GWF is a space agency, a water company, or a medical organisation.

The rule for every page: **small and truthful rather than big and fake.**

## Pages

- `index.html` — what GWF is, the current cycle, and the two ways in.
- `about.html` — the full explanation, what GWF does and does not do, FAQ, and who runs it.
- `results.html` — the Cycle 1 public record. The table is intentionally not filled in until real results exist.
- `join.html` — the Discord invite and the host application form.
- `privacy.html` — what the host form stores, why, and how to have it deleted.

## Run it locally

No build step. From the project folder:

```bash
python -m http.server 4321
```

Then open <http://localhost:4321>.

The host form works in preview mode until Supabase is connected. It shows a receipt, but does not send anything.

## Before launch

1. Replace every `https://discord.gg/REPLACE-ME` with the real invite. There is one on every page.
2. Replace `gwf-official.vercel.app` in `sitemap.xml` and `robots.txt` with the real domain.
3. Put the Supabase project URL and anon key in `js/config.js`, then run `supabase/schema.sql`.
4. Add the real Cycle 1 standings to `results.html` when they are available. Do not invent names, scores, or dates.
5. Make the Open Graph and canonical URLs absolute if the host or social scraper needs it. See `CONTENT-GUIDE.md`.

## Files

- `style.css` — the whole visual system, including locally hosted fonts.
- `js/water.js` — the WebGL water field. Decorative only; no data collection.
- `js/site.js` — navigation, Discord placeholder handling, and the host form.
- `js/config.js` — Supabase URL, anon key, and table name.
- `supabase/schema.sql` — the insert-only host application table and RLS policy.
- `assets/` — logo, favicon, app icons, share image, and font files.

## Content rule

Do not add a fact to the site unless it is true and can be backed up. If the real number, name, or date is not available, say it is not available. A short honest page is better than a long invented one.

`CONTENT-GUIDE.md` has the setup details, placeholder list, and SEO checklist.
