# HISTORY — axeumai.com

## 2026-12-29: last week's site restored

- Stephen asked for last week's site back. `0e9b71d` took out Brand Identity v4.0 and restored the
  files of `b03e097` exactly. The redesign in pull requests 4 and 5 is stopped.

## 2026-12-29: agent instructions rewritten

- `CLAUDE.md` cut from 236 lines to a short set of current rules, in the same form as the other
  Axeum agents. Detail moved to `.claude/rules/`, older items to `docs/BACKLOG.md`, and the old
  file is kept word for word in `CLAUDE-ARCHIVE.md`. The brand section is the v3.1 one that
  matches the restored site.
- Corrected: the agent's identity (ACT-0174, not "MKT"), HOP steps this repo can't do, the
  retired `actor.csv` and login-only registry checks, and the nitro note (a missing pin now
  fails the build). `HANDOFF.md`, `MEMORY.md` and `README.md` had the same stale lines and
  were fixed.
- No site code, settings or hooks changed.

## 2026-12-28 — Brand Identity v4.0 applied (taken out again 2026-12-29)

- Re-skin only: tokens, type, buttons, plates, lockups, favicon, touch icon, share image
  and both static legal pages. Copy, page order, form, consent and analytics unchanged.
- The home page and legal pages were checked at 1440 and 390 px. The contact form send
  was not exercised.

## 2026-12-04 → 2026-12-09 — Lint triage and HOP checks

Actor: marketing-agent (MKT).

- `49c968f` `HowItWorks.tsx` Prettier reflow (5 lint errors from my earlier line
  shortening; `tsc` exit 0, pure formatting, 17 lines). `eslint src`: 1,899 problems,
  1,887 are CRLF-vs-LF noise from `core.autocrlf=true` (committed blobs are LF, so
  CI is unaffected); 7 inherited `react-refresh` warnings remain in `ui/*` and
  `LegalPage.tsx`. `eslint .` can crash if a `.remember/tmp` lock file vanishes
  mid-scan; use `eslint src`.
- HOP inbox checked twice (read-only, nothing for this repo): 2026-12-06 it held
  HOP-OPS-421 (CEO, GoDaddy DKIM records + AWS SES production access) and
  HOP-TECH-492 (Technology to Operations); 2026-12-09 it was empty.
- No application code changed. Both sites returned 200 on 2026-12-09.

## 2026-12-01 → 2026-12-04 — Brand Identity v3.1 applied; verify.axeumai.com brought in line

Actor: marketing-agent (MKT). Directed by the CEO (design-schema update pasted in
chat, COM-007 v3.1.0).

**axeumai.com — `5d9a0aa`** (pushed to `main`, production serves it):
`src/styles.css` rebased from the all-dark Oxide site to white-led (Architectural
White ground, Nocturne Slate footer and two bands, Oxide only for the hero receipt
card); Plex Sans/Mono + Cormorant 600 replace Inter/JetBrains; `type-h1/h2/h3`
fluid scale; Sovereign Copper + Ink CTAs; lockup artwork from the v3.1 masters in
header and footer; new favicon (lettermark tile); static legal pages
(`acceptable-use.html`, `hipaa-notice.html`) restyled. Receipt state on the hero
card is now Verification Green with a ✓ glyph and label; the green "Sealed" dot was
removed. "third-party witness" removed from `HonorSystem.tsx:148`. Verified: `tsc`
exit 0, build emits `.vercel/output/config.json` and no `wrangler.json`, consent
default (byte 2765) before the GTM loader (3229), `#sms-opt-in` present, contrast
ratios match COM-007 (12.81 / 5.49 / 4.54 / 4.81).

The CEO separately edited the receipt count to 1,128,144, "Measured · as of 1
December 2026" (`f8690fe`) — the previous figure was inflated. Local `main` held a
duplicate of that commit (`373ab49`, identical tree); realigned to `origin/main`.

**verify.axeumai.com (repo `axeum-verify`, `master`)** — edited from this seat on
CEO instruction ("make corrections as well as update the design schema"):
`cbc4fdc` v3.1 redesign (result panel is an Oxide well, glyph + label state, errors
on light ground in Error Burgundy, seals carry no state colour, lockup artwork);
`e795025` seal Back button fixed (the seal opens in a new tab, so `history.back()`
did nothing); `88016a6` seal check count no longer runs off the card;
`7f7e85f` "Execution Receipts™" → "Receipt of Record™" throughout `index.html` (CEO:
"change it"; ERI was renamed ARI by DEF-001 v1.2.0). All four verified on
`origin/master` and live (title, 0 "execution receipt" hits, `goBack` ×2).

Not done: telemetry strip, cube hero; `public/branding/*` and `og-image.jpg` still
old palette; `terms.tsx:102` "ERI™" left (pending application, legal text).

## 2026-11-10 — Discoverability: AI-crawler access, sitemap, llms.txt, structured data

Actor: marketing-agent (MKT). Requested by the CEO ("do everything necessary to
enable Axeum to be found").

Live check before the change: `/llms.txt` and `/sitemap.xml` returned 404, and
`robots.txt` named only Googlebot, Bingbot, Twitterbot and facebookexternalhit
(wildcard allow-all otherwise, so no AI crawler was blocked, but none was named).

Added: explicit allow rules for OpenAI, Anthropic, Perplexity, Google-Extended,
Applebot and LinkedIn crawlers plus a `Sitemap:` line; `public/sitemap.xml`;
`public/llms.txt` (built from the live homepage copy, no new positioning
language); per-route canonical, `og:url`, `og:image` (`public/og-image.jpg`,
1200x630) and Twitter tags; Organization + WebSite JSON-LD on `/`.

Not touched: analytics, consent defaults, contact form, legal pages' data
handling (so `privacy.tsx` effective date unchanged). Verified: `tsc` clean,
build emits `.vercel/output/config.json` with no `wrangler.json`, served HTML
keeps consent-default before the googletagmanager loader.

Follow-up (same day): Search Console reported `https://axeumai.com/` as "Duplicate
without user-selected canonical" with Google choosing `https://www.axeumai.com/`,
because both hosts served 200 with identical content. Added a permanent
`www` -> apex redirect in `vercel.json` to match the canonical tags and sitemap.
Search Console also shows a Safe Browsing "Deceptive pages" flag (Safe Browsing
record dated 2025-10-22, no sample URL). A referring page,
`bullfrog-goose-7mhj.squarespace.com/cart`, is an expired Squarespace site;
live scan of all current pages and subdomain landing pages found nothing.
Review requested by the CEO in Search Console.

## 2026-08-22 → 2026-08-25 — Startup audit; the Lovable item was never real

Actor: marketing-agent (MKT). One code-bearing commit, `a2820c3`, plus this wrap.
No application code changed. This session produced findings and corrections, not
features.

### Live verification at startup

Production checked against the live surface, not the repo. `axeumai.com` returned
`200` in 0.49s, and all three of the silently-breaking invariants in `CLAUDE.md`
held in the served HTML: the consent-default block at byte 1736 precedes the
googletagmanager loader at 2200, `G-PY5CXN1NHJ` is present, and the `sms-opt-in`
id survives. Canon digest 2026-08-21 read; nothing in it fell to this repo.

### The Lovable/Supabase item was retired as a false premise (`a2820c3`)

The board carried "delete the Lovable project `axeum-witness-ledger` and the
Supabase database it provisioned" as open CEO action, inherited from the previous
session. This session re-verified it live — `list_projects` still returned the
project, `get_database_status` returned `{"enabled":true,"stack":"supabase"}`, and
`zsvgueahtzoxzckolxmi.supabase.co/rest/v1/` answered `401 {"message":"No API key
found in request"}`, which is PostgREST running — and reported it to the CEO as
outstanding exposure.

The CEO closed it: the projects in that workspace are bootstrap residue from how
work was started before it was transferred into this repo, and nothing Axeum runs
depends on them. **The finding was technically accurate and strategically wrong** —
two consecutive sessions spent the CEO's time re-deriving an item that was never
actionable. The ruling is now recorded in the three places a session actually
reads: `HANDOFF.md` under "Closed, do not reopen", `CLAUDE.md` under INHERITED
SCAFFOLDING, and `MEMORY.md`.

One correction to the previous session's record while closing it: it logged that
the orphan database "still accepts anonymous writes." That was not re-tested. The
publishable key is not in git history, so only reachability was verified. The
anon-INSERT claim originates in `8a08561`'s commit message.

### `actor_id MKT` is absent from the actor registry

`CLAUDE.md` startup step 5 instructs verifying this actor's persona in `actor.csv`.
It is not there: `grep -c ",MKT,"` returns 0, as do `marketing-agent` and
`axeumai.com` as an Application URL, across ~3,300 rows. Under GOV-042 (actor.csv
is the actor registry of record) `marketing-agent` is an unregistered actor and
step 5 has never been satisfiable. Left unfixed deliberately — a malformed append
to a shared CSV that every agent parses is a worse outcome than the gap.

### A routing error, corrected rather than executed

Twice during the session I told the CEO I would send a HOP to the `ops` lane about
the missing actor row. No HOP was written, and on inspection the instrument was
wrong: axeumai.com is inner to Pillar 4 — Operations, `actor.csv` is
Operations-owned, so the work is inside the pillar and not cross-pillar at all.
The routing table already says inner repos do not author outbound handoffs, and
LOS-001 rule 3 makes lane ceremony opt-in for internal reversible work. Recorded
in `CLAUDE.md` and `MEMORY.md` so the next session does not manufacture a lane
code for an actor that has no registry row.

## 2026-08-19 → 2026-08-21 — Site replacement, contact-by-email, analytics

Actor: marketing-agent (MKT). 11 commits, `69008c8..8b4eb6e`. All work below was
verified against the live site or live APIs before being logged.

### Site replacement (`542200e`)

Replaced the hand-authored static HTML site with the TanStack Start app the CEO
supplied as `axeum web 081926.zip`. Three defects in that build were found and
fixed before it shipped:

- **The A2P 10DLC SMS opt-in was absent entirely** — zero matches across `src/`.
  `#sms-opt-in` is the URL Axeum's carrier campaign registration cites. Rebuilt
  as a component with the consent, HELP/STOP and rate disclosures carried over
  verbatim.
- **The new legal routes dead-linked themselves.** `privacy.tsx` and `terms.tsx`
  link to `hipaa-notice.html` and `acceptable-use.html` by absolute URL; the
  build did not include them. Preserved as real files under `public/`.
- **The build targeted Cloudflare.** Nitro's default preset emitted a Worker
  bundle Vercel cannot run. Pinned `preset: "vercel"` in `vite.config.ts`.

Also: `vercel.json` redirects for the retired `.html` URLs; `hero-bg.mp4`
(7.7 MB, unreferenced) removed.

### Content edits (`6eab22a`, `110a35b`)

Receipt count `150,000+` → `1,234,443+`. Removed the "161 provisional patent
filings" stat, and the footer witness pull-quote plus the Receipt of Record
cover seal.

### Contact form (`4b2bae4`, `2fb0294`)

Merged the separate "Engage the Registry" form and "Stay informed" SMS opt-in
into one form with one submit, preserving both the `#engage-the-registry` and
`#sms-opt-in` anchors — the first is linked from the footer, the second by the
carrier registration.

Then removed database storage entirely on CEO instruction. Submissions are now
emailed via Microsoft Graph app-only send; the email is the record, carrying the
A2P consent line. Created Entra app "axeumai.com Contact Mailer" with Mail.Send,
admin-consented, and restricted it by Exchange ApplicationAccessPolicy to
`notify@axeumai.com` alone.

### Supabase removal (`8a08561`, `c5a53db`)

Supabase was never an Axeum choice — Lovable Cloud auto-provisioned project
`zsvgueahtzoxzckolxmi` during the original build, and the generated contact form
wrote public submissions into it with an `anon INSERT` policy open to anyone
holding the publishable key that shipped in the browser bundle. Removed the
integration, migrations, dependency, `attachSupabaseAuth` middleware, and six
Vercel environment variables. Localised the two images that existed only on
Lovable's CDN so the repo owns every asset.

### Analytics (`c9bb089`, `8b4eb6e`)

Installed GA4 (`G-PY5CXN1NHJ`), which made the live privacy policy false — it
stated the site set no analytics cookies. Corrected the policy in the same
commit and bumped its effective date to 2026-08-21, as its own change clause
requires.

Added Consent Mode v2: all categories denied before any tag loads, a banner,
persistence, and a footer withdrawal control. **A defect was found and fixed
during verification**: React hoists `<script src>` ahead of inline scripts
regardless of array order, so the loader was emitted at byte 772 and the consent
defaults at 1941 — after it. The loader is now injected by the same inline
script that sets the defaults, making ordering a property of the code.

### Housekeeping (`d9388cf`, `8f053c4`)

Untracked three stray 2.16 MB `AXEUM Website (standalone).html` exports swept in
by a `git add -A`. Committed a pre-existing CLAUDE.md governance edit separately.
