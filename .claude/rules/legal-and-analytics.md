---
paths:
  - "src/routes/privacy.tsx"
  - "src/routes/terms.tsx"
  - "src/routes/disclaimer.tsx"
  - "src/routes/__root.tsx"
  - "src/lib/consent.ts"
  - "src/components/axeum/ConsentBanner.tsx"
  - "src/components/axeum/LegalPage.tsx"
  - "public/*.html"
---
# Legal pages and analytics

- **The legal pages describe the code.** `/privacy` names the Google Analytics ID (G-PY5CXN1NHJ) and describes the consent step. If you change what analytics collects, or what the contact form does with data, edit `src/routes/privacy.tsx` and its `effective` date in the same commit. The policy's own section on changes requires it.
- **Wording beyond that is Stephen's.** Legal text is a CEO-ONLY decision: bring him the exact words. That includes the trademark list in `terms.tsx`, which still shows "ERI™" and "Execution Receipts™". He handles the trademarks himself.
- **`public/hipaa-notice.html` and `public/acceptable-use.html` are real pages.** The privacy and terms pages link to them by full address, so deleting or renaming one breaks a legal link. They carry their own copy of the brand colors and type, so restyle them whenever the site is restyled.
- **Consent first, then Google Analytics.** Everything is denied until the visitor accepts. Advertising signals stay denied for good, even after they accept. The order lives in one inline script in `__root.tsx`; never split it. Check the served page: `'consent', 'default'` must come before `googletagmanager`.
- Visitors change their choice with **Cookie settings** in the footer. Keep that link working.
- In the cookie banner, Accept is the main button and Decline the second. That weighting is Stephen's call; don't change it on your own.
