---
paths:
  - "src/components/axeum/Contact.tsx"
  - "src/lib/contact-*.ts"
  - "src/lib/submit-contact.ts"
---
# Contact form

- **Submissions are emailed and never stored.** The email is the record. No database, no log of what a visitor typed.
- **How it sends:** Microsoft Graph, signed in as an application, not a person. The app is "axeumai.com Contact Mailer" in Entra (`31ddda15-b0e6-4051-b85f-77bb9fbbca64`). It sends from `notify@axeumai.com` to the address in `CONTACT_TO_ADDRESS`, with Reply-To set to the visitor. An Exchange access policy limits the app to the `notify@` mailbox (set in August 2026, not checked again since).
- **Settings, by name only:** `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `CONTACT_FROM_ADDRESS`, `CONTACT_TO_ADDRESS`. In Vercel they exist for production and development, not preview (checked 2026-12-29), so a send from a preview site fails.
- **Keep the mail code on the server.** `contact-mailer.server.ts` is loaded only inside the server function, so its settings never reach the browser. The server checks every field again with `contact-schema.ts`; never rely on the browser's check alone.
- **A failed send must say so.** The visitor is told that nothing was delivered and is given an email address. Never show success for a send that failed.
- **Text message opt-in:** never rename the `sms-opt-in` element, tick consent in advance, make the phone number required, or reword the consent, HELP or STOP text. The phone carrier registration cites that address. Consent stays optional and separate from the Terms.
- **Testing the server function directly:** hand-written JSON won't reach it. `MEMORY.md`, "Dead ends ruled out", has the format and headers it needs.
- If what the form collects or does with data changes, the privacy policy changes in the same commit. See `legal-and-analytics.md`.
