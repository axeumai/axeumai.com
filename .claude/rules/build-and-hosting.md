---
paths:
  - "vite.config.ts"
  - "vercel.json"
  - "package.json"
  - "eslint.config.js"
  - "scripts/**"
  - "public/robots.txt"
  - "public/sitemap.xml"
  - "public/llms.txt"
  - "src/lib/lovable-error-reporting.ts"
---
# Build and hosting

- **Vercel builds `main` straight to production.** Its build command is in `vercel.json` and runs `scripts/check-nitro-preset.mjs` first. `package.json` has the same command. Change both together and never drop the check.
- **Vercel refuses a build with a known serious flaw in a package.** That blocked every production build from 2026-10-15 to 2026-10-30. After a push, look at the deployment itself.
- **Local check:** use `bun run dev`. `vite preview` doesn't work with the Vercel setup.
- **Lint:** use `bunx eslint src`, not `eslint .`. On Stephen's Windows computer it reports about 1,900 problems, nearly all of them line endings. Ignore those and never run `--fix` on the whole repo to clear them.
- **Vercel settings from the command line:** use `--value`, because piping a value in adds a stray new line, and read the names back afterwards. The command line can't set preview settings without a person at the keyboard; try the Vercel connector instead.
- **Redirects** are in `vercel.json`: the www address, the old Vercel address, the old `.html` pages and `/home` all go to the current pages.
- **Search files:** when you add or remove a page, update `public/sitemap.xml` and `public/llms.txt`. `llms.txt` repeats the home page's wording, so change it when that wording changes. `robots.txt` lets every crawler in, on purpose.

## Lovable leftovers
Lovable made the first version of the page and nothing since. Axeum hosts the site itself. Two pieces remain and are harmless: `@lovable.dev/vite-tanstack-config` (used only while building) and `src/lib/lovable-error-reporting.ts` (does nothing outside Lovable's editor). The Supabase database it set up was removed in `8a08561`. Find out where an inherited piece came from before you build on it.

`AGENTS.md` still carries Lovable's automatic note that this project is connected to it. Its advice, never rewrite published history and keep `main` working, holds anyway. Nothing about how this site is built or hosted depends on Lovable, and this repo is the system of record.
