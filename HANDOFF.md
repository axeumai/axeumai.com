# HANDOFF — axeumai.com

**Last session:** 2026-12-01 → 2026-12-09 · marketing-agent (MKT)
**State:** `main` == `origin/main` at `49c968f` (wrap `867169c` + lint fix). Brand Identity v3.1 (`5d9a0aa`) is
live (verified 200, Plex served, consent default before GTM loader). Only
`.claude/settings.json` is modified in the working tree — **not mine, not
committed, leave it.** Sister repo `axeum-verify` is also clean and live.

**2026-12-28:** Brand Identity v4.0 supersedes v3.1 on this site and on verify; see
`CLAUDE.md` and `HISTORY.md`. The v3.1 notes below are history.

## First action for the next session

Ask the CEO what he wants worked on. Do **not** open with an audit. Health check:

```sh
curl -s https://axeumai.com/ -o /dev/null -w "%{http_code}\n"
curl -s https://verify.axeumai.com/ -o /dev/null -w "%{http_code}\n"
```

## Read first

1. `CLAUDE.md` — especially the **BRAND IDENTITY v4.0** section.
2. `MEMORY.md` — "Decisions that are settled" (brand, Execution Receipt retired,
   receipt count is the CEO's, verify repo in scope).
3. `axeum-docs/commercial/com-007-brand-identity.md` §03–§05 and §09 — the file wins
   over any chat paste.

## HOP inbox (ops lane), as of 2026-12-09

Empty — nothing open addressed to this lane. (2026-12-06 it held HOP-OPS-421, a CEO
request for GoDaddy DKIM records and AWS SES production access, and HOP-TECH-492,
Technology to Operations; both are the axeum-docs seat's / CEO's, not this repo's.)

## What this session did

- **axeumai.com → Brand Identity v3.1** (`5d9a0aa`): white-led, Plex type, copper+Ink
  CTAs, lockup artwork, Oxide only for the hero receipt card, static legal pages
  restyled, "third-party witness" removed (`HonorSystem.tsx:148`).
- **verify.axeumai.com** (repo `C:\Users\spisc\Projects\axeum-verify`, `master`):
  v3.1 redesign `cbc4fdc`; seal Back button `e795025`; seal overflow `88016a6`;
  "Execution Receipts™" → "Receipt of Record™" `7f7e85f` (CEO: "change it").
  The CEO told me to be able to correct and redesign there; done directly, no HOP.
- The CEO fixed the receipt count to 1,128,144 (`f8690fe`); the old figure was
  inflated.

## Open items

| # | Item | State |
| --- | --- | --- |
| 1 | `bun run lint` | **Checked.** `eslint src`: 1,899 problems, 1,887 are CRLF-vs-LF (`core.autocrlf=true` checkout; committed blobs are LF, so CI is unaffected). The 5 real Prettier errors, all in `HowItWorks.tsx`, were fixed in this wrap. The 7 left are `react-refresh/only-export-components` warnings in `ui/*` and `LegalPage.tsx`, inherited, not mine. `eslint .` crashes if a `.remember/tmp` lock file vanishes mid-scan: run `eslint src`. |
| 2 | Startup step 5 (verify persona in Registry Console) | **FAILED.** `operations.axeumai.com/dashboard/directory` returns 307 to login. `actor.csv` was retired 2026-09-24 — the old "MKT not in actor.csv" item is overtaken, do not chase it. Needs a logged-in look. |
| 3 | Confirm "we stand as the witness their buyer can rely on" (`HonorSystem.tsx:148`) against COM-011 | **OPEN — CEO/positioning.** I removed only "third-party"; the sentence is positioning copy. |
| 4 | `terms.tsx:102` lists "ERI™" | **DEFERRED — CEO / Law.** The ERI application is pending (response due 2026-12-26). Legal text, not an engineering edit. |
| 5 | Failed verification uses Gap Red on verify | **OPEN — CEO/canon ruling.** RAT-038 has no "verification failed" state; Gap Red is the closest Oxide-safe colour, used provisionally. |
| 6 | Cover-seal previews sit inside the Oxide well on verify | **OPEN — design call.** Seals carry their own slate/white grounds; schema says no copper/marketing inside a well. |
| 7 | Not built from COM-007 v4.0 | **DEFERRED.** Hero film, market loops, receipt ticker, telemetry strip, Atomic Proof Cube: the later redesign. |
| 8 | Entra/Teams files in `public/branding/` still old palette | **DEFERRED.** Consumed externally by Entra. |
| 9 | Consent banner Reject/Accept weighting | **DEFERRED — CEO.** Accept is the primary button; Decline is the secondary one. Unchanged decision. |
| 10 | GA4 receiving data | **UNVERIFIABLE** from here (GA UI only). |
| 11 | Vercel preview-scope env vars | **BLOCKED** (CLI needs interactive branch prompt). |
| 12 | Draft PR #1 "Install Vercel Web Analytics" (opened 2026-03-31) | Not mine. Open draft, untouched. |
| 13 | UNCOMMITTED WORK | `.claude/settings.json` modified — not mine; do not commit or widen it. |

## Do not

- Do not rename `#sms-opt-in`, pre-check consent, or reword its disclosures.
- Do not split the GA4 head script back into two entries.
- Do not put marketing copy or copper inside an Oxide well; do not put a
  receipt-state colour anywhere but Oxide, and never without a glyph and a label.
- Do not restore "Execution Receipt" wording, or the 1,234,443 count.
- Do not redraw the lockup; use the masters.
- Do not report other lanes' HOPs to the CEO (HOP-ORC-105/106/107 are Brad's).
- Push to `main` **is** a production deploy.
- `CLAUDE.md` has inherited markdownlint warnings in the governance header; leave them.
