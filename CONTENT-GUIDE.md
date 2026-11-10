# GWF content and setup guide

This is the practical guide for the rebuilt site. It covers every placeholder, the Supabase form, the results page, and the SEO steps that need a real domain.

The content rule comes first: **do not add a fact unless it is true.** The old site failed because it presented invented lore, statistics, people, and awards as real. A short honest page is the fix.

## 1. Placeholders

### Discord invite

Every page uses this link:

```text
https://discord.gg/REPLACE-ME
```

It appears in the hero, the join section, the footer, and the page-level calls to action. Use your editor's find-and-replace across the project (`Ctrl+Shift+F` in VS Code) and replace **all** of them with the real invite.

To check:

```bash
grep -rn "REPLACE-ME" *.html
```

The `data-discord-link` attribute is what `js/site.js` uses. If the invite is still a placeholder, clicking one shows a short message instead of opening a dead link. Once the real invite is in place, that check turns itself off.

The host form redirects to the first `data-discord-link` link on the page after a successful, stored submission. It does not redirect in preview mode, and it does not redirect while the invite is a placeholder.

### Domain

These files use `gwf-official.vercel.app`:

- `robots.txt`
- `sitemap.xml`

Replace it with the real domain, including `https://`. Then submit `https://your-domain/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

### Contact

There is no contact email on the site. The privacy page tells people to ask an organizer in the Discord server. If you add an email address, add it to `privacy.html` and remove the “ask in Discord” wording where it no longer applies.

## 2. Supabase setup

The form stores host applications in one table: `gwf_host_applications`.

1. Create a Supabase project.
2. Open **SQL Editor** and run the contents of `supabase/schema.sql`.
3. Open **Project Settings → API**.
4. Copy the **Project URL** and the **anon public** key.
5. Put them in `js/config.js`:

```js
window.GWF_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "YOUR-ANON-PUBLIC-KEY",
  table: "gwf_host_applications"
};
```

6. Reload the join page and submit a test application.
7. Open **Table Editor → gwf_host_applications** and confirm the row is there.
8. Delete the test row when you are done.

**Never put the `service_role` key in this file.** It bypasses row-level security. The anon key is the only key that belongs in browser code.

### What the table allows

The public site can **insert** a row. It cannot **select**, **update**, or **delete**. That is enforced by the grants and the RLS policy in `supabase/schema.sql`.

Organizers read the table in the Supabase dashboard. To delete a record, delete the row there. The privacy page says records are kept until someone asks for deletion; there is no automatic deletion job.

### Preview mode

If `supabaseUrl` or `supabaseAnonKey` is blank, the form runs in preview mode:

- it validates the fields,
- it shows a receipt marked **Preview record / Not sent**,
- it does **not** send or store anything,
- it does not redirect to Discord.

This is deliberate. The site should not look broken before the database exists.

### If the form fails

Check these in order:

1. The URL in `js/config.js` is the project URL, not the REST endpoint.
2. The anon key is the public key, not the service role key.
3. `supabase/schema.sql` ran without errors.
4. The table name is exactly `gwf_host_applications`.
5. RLS is enabled and the insert policy exists.

The browser console and the Supabase API logs show the actual error. The page shows a generic message so visitors do not see database internals.

### If you change the form fields

Update all four places together:

- `join.html` (the form),
- `js/site.js` (the row object),
- `supabase/schema.sql` (the columns and checks),
- `privacy.html` (what is stored).

Do not add a field to the form that the privacy page does not mention.

## 3. Cycle 1 results

Cycle 1 is closed. The results page is intentionally a **pending record**, not a fabricated table.

When the real standings are available:

1. Replace the `.notice` block inside the “What is public right now” section with the real table.
2. Update the “Public table” value in the page head and the facts list from “Not yet added” / “Pending” to the real status.
3. Use only fields you can verify: names or handles as the people agreed to have them shown, and the actual result.
4. Keep the JSON-LD `WebPage` description in `results.html` in sync with the visible page.
5. Add a short note saying what the result measures.

Do not add invented winners, scores, dates, or “top 3” names to fill the page.

If Cycle 1 results are never going to be published, say that plainly instead. “Cycle 1 is closed. The community does not publish standings” is a valid and honest page.

## 4. SEO checklist

Every page already has:

- a unique `<title>` and meta description,
- a canonical link,
- Open Graph and Twitter card tags,
- a 1200×630 share image,
- descriptive visible headings,
- JSON-LD for the organisation, website, and page, plus breadcrumbs on the inner pages,
- FAQ structured data on `about.html` that matches the visible FAQ.

Before launch:

1. Replace `gwf-official.vercel.app` in `robots.txt` and `sitemap.xml`.
2. Make the canonical, `og:url`, `og:image`, and `twitter:image` values absolute, for example `https://your-domain/assets/og-image.png`. Relative canonicals are accepted by Google, but some social scrapers will not resolve a relative share image.
3. Test the share card with the Facebook Sharing Debugger, LinkedIn Post Inspector, and the X card validator.
4. Validate the JSON-LD with Google's Rich Results Test.
5. Submit the sitemap in Google Search Console and Bing Webmaster Tools.
6. Check that the old `roster.html`, `engage.html`, and `terminal.html` URLs return a useful 404 or redirect. The files are deleted; if the site was already live, add redirects at the host.

There is no analytics script. If you add one later, update `privacy.html` first. The current privacy page says there are no analytics, no cookies, and no third-party scripts, so adding one without changing that page would make the site lie.

## 5. Logo, icons, and fonts

- `assets/logo.svg` — the source mark: ring, water drop, two wave lines.
- `assets/favicon.svg` — the small browser icon.
- `assets/icon-192.png`, `assets/icon-512.png` — app icons.
- `assets/apple-touch-icon.png` — iOS home-screen icon.
- `assets/og-image.png` — the 1200×630 share image.

The PNGs were exported from the SVG. If you change the mark, re-export all of them. The share image also contains live text, so it has to be regenerated rather than just recoloured.

The three fonts are self-hosted in `assets/fonts/` and declared with `@font-face` at the top of `style.css`. There are no Google Fonts requests. The fonts are:

- Saira Condensed — display type.
- EB Garamond — body type.
- JetBrains Mono — labels and data.

If you replace them, update both the files and the `@font-face` block. Keep the fallback stacks.

## 6. Content rules

Keep these rules when editing:

- “Galactic” is a metaphor. Do not turn the site into science fiction.
- GWF is a Discord community, not a space agency, water utility, or medical organisation.
- Do not add a council, directorate, sector map, rank, secret audit, or invented title.
- Do not add statistics, compliance percentages, awards, donations, or dates that are not real.
- Do not give medical advice. Point people to a medical professional.
- Do not claim partnerships, endorsements, or a legal entity that does not exist.
- Keep the hosting-log sentence in `privacy.html` unless you know the host keeps no access logs.
- Say “organizers” unless a person has agreed to be named.
- Keep the directive exactly as written: **Drink your fluids, everyone.**
- If something is unknown, write that it is unknown. That is allowed. Inventing it is not.

## 7. Launch checklist

- [ ] Real Discord invite replaced on every page.
- [ ] Real domain in `robots.txt` and `sitemap.xml`.
- [ ] Canonical and social image URLs made absolute.
- [ ] Supabase URL and anon key in `js/config.js`.
- [ ] `supabase/schema.sql` run.
- [ ] Live form tested, then the test row deleted.
- [ ] Cycle 1 page either has real results or still says they are pending.
- [ ] Privacy page matches the fields and services actually used.
- [ ] Share card checked in at least one social debugger.
- [ ] Mobile header, nav, form, and receipt checked at 360px wide.
- [ ] Old page URLs redirected or returning a useful 404.
