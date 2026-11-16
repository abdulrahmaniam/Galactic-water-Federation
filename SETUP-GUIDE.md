# GWF — Setup guide (what the heck is going on everywhere)

This is the rebuild of the site as a **small, truthful site**. Everything fictional was removed:
no sectors, no charter, no "Concord of New Geneva", no fake audit numbers, no fake council bios,
no fake funding form. What's left is the real thing: a Discord community that reminds people to
drink water, run in cycles, with results published after every cycle.

**The one content rule for this site, forever:** if a sentence on the site isn't true, it doesn't
go on the site. No invented numbers, no invented people, no invented prizes. Plain, human writing.

---

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: your headline, what GWF actually does, the two ways to join |
| `about.html` | Why the name is a joke, what GWF does / doesn't do, how cycles work, the team |
| `join.html` | The two paths: Discord community, or team application form |
| `results.html` | First Cycle final standings + winner key check |

Deleted in the rebuild: `engage.html`, `roster.html`, `terminal.html` (all fictional content).

---

## Placeholders you must replace

Open your editor and **Ctrl+Shift+F** (search across all files) for each token below.

### 1. `YOUR-INVITE-HERE` — the Discord invite (most important)

Appears in `index.html`, `about.html`, `join.html`, `results.html` — as
`https://discord.gg/YOUR-INVITE-HERE` on every "Join the community" button and in the footer.

Replace **every occurrence** with your real, permanent Discord invite link
(Discord → server → Invite people → "Edit invite link" → set expiry to **Never** → copy).

The form's automatic redirect also reads this link from the page. Until you replace it,
the join form shows a receipt but says the invite isn't set up yet.

### 2. `WINNER-1-TAG`, `WINNER-2-TAG`, `WINNER-3-TAG` — First Cycle winners

In `results.html`, in the standings table. Replace with the real Discord tags of the
First Cycle's top three, e.g. `@fluffy_drinker`. That's the whole results table on purpose —
nothing else is claimed about them.

### 3. Supabase keys — in `js/config.js`

```js
window.GWF_CONFIG = {
  supabaseUrl: "",        // paste your Project URL: https://xxxx.supabase.co
  supabaseAnonKey: "",    // paste your anon / public key (safe to be public)
  tables: { applications: "gwf_applications" }
};
```

Only the **team application form** uses the database. It stores exactly four fields:
full name, preferred name, email, Discord username. Nothing else is collected anywhere.

Setup:
1. Create a project at supabase.com (free tier is fine).
2. SQL Editor → paste all of `supabase/schema.sql` → Run.
   (It also cleans up the old `gwf_endowments` table if you ever ran the old schema.)
3. Project Settings → API → copy the **Project URL** and the **anon public** key.
4. Paste both into `js/config.js` and deploy.

Until you paste them, the form runs in preview mode: it validates and shows a receipt,
but nothing is sent. The anon key is designed to be public; what protects the data is that
the table only accepts inserts and can never be read from the browser.

### 4. `YOUR-DOMAIN-HERE` — your final domain

In `robots.txt`, `sitemap.xml`, and the `<link rel="canonical">` tag in each page's head.
Replace with your final domain (with `https://`, no trailing slash), e.g.
`https://gwf.example.com`. The sitemap lists the pages as `/`, `/join`, `/results`, `/about`
— if your host needs `.html` suffixes (e.g. GitHub Pages), change the `<loc>` URLs to
`/index.html`, `/join.html`, etc.

---

## Winner keys (the reward check on the results page)

Winners type a key into `results.html` and see their "claim your reward" screen. The check
runs entirely in the browser (SHA-256, `crypto.subtle`); the key is never sent anywhere.

The current keys are throwaway placeholders:

| Key (case-insensitive) | Reveals |
| --- | --- |
| `pass1` | 1st place |
| `pass2` | 2nd place |
| `pass3` | 3rd place |

Rotate a key (do this before going live):

```bash
node -e "console.log(require('crypto').createHash('sha256').update('your-new-key').digest('hex'))"
```

…then replace the matching digest in `js/terminal.js` (the `PLACES` map, in order: 1st, 2nd, 3rd).

This is obfuscation, not security — anyone can read the page source. Fine for joke rewards;
don't use a password you use anywhere else. This is also why the reward screen just says
"show this to a host in the Discord": the host is the check that matters.

---

## What was deliberately NOT done

- **No donation / funding section.** The old "endowment" form was simulated credits — fiction.
  It's gone, along with its database table. If you ever want real donations, pick a provider
  (Ko-fi, Stripe Payment Links, Buy Me a Coffee), and add a plain link — never a fake checkout.
- **No fake stats.** Every number on the old site (4.81B litres audited, 41 sectors, 78.4 index,
  4,812 nodes, 99.99% compliance…) was invented. All of it is gone.
- **No invented people.** The old "High Council" bios were fiction. The About page now says the
  team is visible in the Discord, and the Join page lets real people apply. If you later want
  named team profiles on the site, add them with real names and one true sentence each.
- **No fake dates or history.** No "chartered in Cycle 118". GWF started when it started — say
  it in your own words on the About page if you want a history section.

---

## Run locally

Any static server works (browsers restrict some APIs on `file://`):

```bash
python -m http.server 4321
# http://localhost:4321
```

---

## SEO — what's already done, and what to do at launch

Already done:
- Unique `<title>` and meta description on every page, written for humans first.
- `robots.txt` and `sitemap.xml`.
- Open Graph + Twitter card tags on every page, using `assets/og.png` (1200×630).
- JSON-LD structured data on the home page (Organization: name, alternate name GWF, slogan).
- One `<h1>` per page, semantic headings, descriptive link text, `lang`, canonical tags.
- Fast: no framework, no build step, one stylesheet, deferred scripts, fonts preconnected
  with `display=swap`. The water background turns off under reduced-motion and on
  unsupported browsers.

At launch (after the domain is final):
1. Replace `YOUR-DOMAIN-HERE` everywhere (see above).
2. Deploy, then open [Google Search Console](https://search.google.com/search-console),
   verify the domain, and submit `sitemap.xml`.
3. Do the same in Bing Webmaster Tools (takes two minutes, feeds other engines).
4. Check the share preview at https://www.opengraph.xyz or by pasting the URL into a Discord
   channel — the logo card should appear.
5. Get real links: the Discord server's server-discovery/settings, your social profiles,
   friends' sites. For a small site, one or two genuine links matter more than anything technical.

---

## The content rule, one more time

Everything on the site must be: **true, plain, and short.** If you add anything — a new cycle,
a new rule, a new prize — write it the way you'd say it in the Discord. If you catch yourself
writing "leveraging synergies" or "40,000 litres audited", delete it and say the real thing.
