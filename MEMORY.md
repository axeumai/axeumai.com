# MEMORY — axeumai.com

Durable facts for future sessions. Constraints and decisions, not a changelog —
the changelog is `HISTORY.md`.

## Decisions that are settled

- **No database.** Contact submissions are emailed and never stored (CEO,
  2026-08-21: *"we do not need to store anything. they send an email and i get
  the email"*). Do not reintroduce storage as a safety net without asking.
- **Axeum self-hosts.** Lovable produced the original page and nothing since. Do
  not treat Lovable as part of the pipeline, and do not restore Supabase.
- **The Lovable workspace is not Axeum infrastructure — stop checking it.** CEO,
  2026-08-25: *"stop wasting time checking lovable. nothing for axeum is being
  used there. if it exists in lovable then its just how i started it before i
  transfered it."* The ~28 projects still in that workspace, including
  `axeum-witness-ledger` (display name "Axeum Registry") and `axeum-care-edge`,
  are bootstrap residue. Their auto-provisioned Supabase databases are live but
  hold nothing Axeum depends on. Do not probe them, do not report them as
  exposure, do not put them on the handoff board. Two consecutive sessions did.
- **Advertising signals stay denied.** Even for visitors who accept analytics.
  Granting them is a privacy-policy change, not a code change.

- **Brand Identity v3.1 is the design standard** (CEO, 2026-12-01; COM-007 v3.1.0).
  White leads; Oxide is for receipt state and telemetry only; CTA is copper fill
  with Ink text; wordmark/descriptor are artwork, never live text. Detail in
  `CLAUDE.md` "BRAND IDENTITY v3.1". The file in `axeum-docs` wins over any chat
  paste.
- **"Execution Receipt" is retired wording.** ERI → ARI (Atomic Receipt
  Infrastructure) per DEF-001 v1.2.0; the object is a *Receipt* / *Receipt of
  Record*. EXECUTION RECEIPTS survives only as a pending trademark (serial
  99726125, final refusal 2026-09-28, response due 2026-12-28). The CEO had the
  verify page changed off it on 2026-12-01.
- **`axeum-verify` is in scope for brand and correction work from this seat** (CEO,
  2026-12-01), even though it is Technology's repo. Done directly, no HOP.
- **The receipt count on the site is the CEO's to set** (1,128,144 as of 2026-12-01).
  The earlier 1,234,443+ was inflated. Never restore or round it up.

## Constraints discovered the hard way

- **A CDN switch looks like a half-deploy.** After pushing to verify, a check can hit
  the old build for a few seconds. Re-fetch with a cache-buster before concluding
  a change is missing.
- **A Back button that calls `history.back()` does nothing in a tab opened with
  `target=_blank`.** Fall back to a URL (seal page does this).

- **`vite.config.ts` nitro preset must stay pinned to `vercel`.** The default is
  `cloudflare-module` and the build *succeeds* while producing something Vercel
  cannot run.
- **React reorders head scripts.** `<script src>` is hoisted ahead of inline
  blocks, which silently broke Consent Mode ordering. Any consent-gated tag must
  inject its own loader.
- **`PolicyScopeGroupId` will not accept a bare mailbox.** Exchange
  ApplicationAccessPolicy needs a mail-enabled security group — hence
  `axeum-mailer-scope@axeumai.com`.
- **The legal pages are code.** `/privacy` names the GA4 measurement ID and
  describes the consent gate. Changing data handling without editing
  `privacy.tsx` and bumping its effective date publishes a false legal statement.

- **Lint here is noisy for a harmless reason.** `core.autocrlf=true` makes the
  Windows working copy CRLF while Prettier wants LF, so `eslint src` reports ~1,900
  problems of which ~1,887 are `Delete ␍`. Judge lint by filtering out `␍` lines.
  Use `bunx eslint src`, not `eslint .` (a vanishing `.remember/tmp` lock file can
  crash the scan). Do not run `--fix` repo-wide to chase CRs.

## Dead ends ruled out

- **Vercel CLI cannot set preview-scope env vars non-interactively.** Both
  `--value ... --yes --force` and piped stdin hit a mandatory branch prompt.
  Production and development are set; preview is not.
- **`vite preview` does not work with the Vercel preset** — it expects
  `dist/server/server.js`. Use `bun run dev` for local SSR checks.
- **Piping values to `vercel env add` appends a trailing newline.** Always use
  `--value`, and read the value back to confirm.
- **Hand-rolled JSON will not reach a TanStack server function.** The wire format
  is seroval: `JSON.stringify(await toJSONAsync({ data }))`, with an
  `x-tsr-serverFn: true` header and an `Origin` header to satisfy CSRF.

## Identity and routing

- **`actor_id MKT` is not in `actor.csv`.** Verified 2026-08-22: `grep -c ",MKT,"`
  returns 0, as do `marketing-agent` and `axeumai.com` as an Application URL.
  `CLAUDE.md` startup step 5 has never been satisfiable. Do not fix it by editing
  the shared ~3,300-row CSV — a malformed append breaks every agent that parses it.
- **This repo does not author HOPs.** axeumai.com is Pillar 4 — Operations, whose
  public address is axeum-docs. Under the HOP routing table an inner repo does not
  author outbound handoffs, and work inside its own pillar is not cross-pillar at
  all. LOS-001 rule 3 makes lane ceremony opt-in for internal, reversible work.
  Raise Operations-owned issues directly rather than manufacturing a lane code.

## Access notes

- Exchange Online PowerShell authenticates non-interactively here:
  `az account get-access-token --resource https://outlook.office365.com` feeds
  `Connect-ExchangeOnline -AccessToken`. The signed-in account is Global
  Administrator. Test this before declaring Azure/Exchange work blocked.
- The Supabase MCP connector reaches a *different* account and never had access
  to the Lovable-provisioned project.
