# HANDOFF — axeumai.com

**2026-12-29, evening:** Stephen asked for last week's site back. Brand v4.0 (`2fd0dab`, live since
2026-12-27) was taken out in `0e9b71d`, and axeumai.com is again exactly the version of `b03e097`,
Brand Identity v3.1. The same evening the agent's instructions were rewritten; no site code changed.
On his computer `.claude/settings.json` may show as modified. It is not this agent's change: do
not commit it.

## First action for the next session

Do what he asked. The redesign is stopped: don't restart it or merge pull requests 4 and 5. Do
**not** open with an audit. Health check:

```sh
curl -s https://axeumai.com/ -o /dev/null -w "%{http_code}\n"
curl -s https://verify.axeumai.com/ -o /dev/null -w "%{http_code}\n"
```

## Read first

1. `CLAUDE.md` — especially the **BRAND IDENTITY v3.1** section and the rulings under it.
2. `MEMORY.md` — "Decisions that are settled" (brand, Execution Receipt retired,
   receipt count is the CEO's, verify repo in scope).
3. `axeum-docs/commercial/com-007-brand-identity.md` §03–§05 and §09 — the file wins
   over any chat paste.

## Waiting on another agent

Nothing. This repo sends no HOPs and has no inbox. When work here needs another agent, write
who, what and why in this section.

## What the 2026-12-01 to 2026-12-09 session did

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
| 2 | The agent's seat in the registry | **DONE 2026-12-29.** Read from the registry database: ACT-0174, role code AWEBSA, reporting to ACT-0025. It has no prompt there, so `CLAUDE.md` is the brief. |
| 3 | "we stand as the witness their buyer can rely on" (`HonorSystem.tsx`) | **Checked against canon 2026-12-29.** It retires only "third-party witness", and the Lexicon still says "Registry as Witness". No change needed. |
| 4 | `terms.tsx` lists "ERI™" and "Execution Receipts™" | **Stephen's.** Legal text, not an engineering edit. He handles the trademarks himself. |
| 5 | Failed verification uses Gap Red on verify | **OPEN — CEO/canon ruling.** RAT-038 has no "verification failed" state; Gap Red is the closest Oxide-safe colour, used provisionally. |
| 6 | Cover-seal previews sit inside the Oxide well on verify | **OPEN — design call.** Seals carry their own slate/white grounds; schema says no copper/marketing inside a well. |
| 7 | Not built from COM-007 §09 | **DEFERRED.** Telemetry strip, Atomic Proof Cube, Sovereign Cube hero. |
| 8 | `public/branding/*` (Entra/Teams assets) and `og-image.jpg` still old palette | **DEFERRED.** Entra consumes the first set externally; og-image cannot be regenerated from artwork here. |
| 9 | Consent banner Reject/Accept weighting | **DEFERRED — CEO.** Accept is now the copper CTA; Decline is an outlined button. Unchanged decision. |
| 10 | GA4 receiving data | **UNVERIFIABLE** from here (GA UI only). |
| 11 | Vercel preview settings for the contact form | **Still missing**, checked in Vercel 2026-12-29. A form send from a preview site fails. The command line needs a person at the keyboard; try the Vercel connector. |
| 12 | Draft PR #1 "Install Vercel Web Analytics" (opened 2026-03-31) | Edits pages that no longer exist and adds tracking the privacy policy doesn't name. Close it. |
| 13 | UNCOMMITTED WORK | `.claude/settings.json` modified — not mine; do not commit or widen it. |

## Do not

- Do not rename `#sms-opt-in`, pre-check consent, or reword its disclosures.
- Do not split the GA4 head script back into two entries.
- Do not put marketing copy or copper inside an Oxide well; do not put a
  receipt-state colour anywhere but Oxide, and never without a glyph and a label.
- Do not restore "Execution Receipt" wording, or the 1,234,443 count.
- Do not redraw the lockup; use the masters.
- Do not report another agent's open items to the CEO.
- Push to `main` **is** a production deploy.
