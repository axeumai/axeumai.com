import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";

// Inlined, so the logo arrives with the page and cannot fail on its own.
import lockupOnLight from "../../../public/branding/axeum-lockup-full_on-white_small_screen.svg?inline";
import { AXEUM_ADDRESS } from "@/components/axeum/LegalPage";
import { openConsentSettings } from "@/lib/consent";

const NAV = [
  { label: "The Honor System", hash: "honor-system" },
  {
    label: (
      <span>
        What <span className="text-copper">AXEUM</span> Is
      </span>
    ),
    hash: "what-axeum-is",
  },
  { label: "The Market", hash: "market" },
  { label: "How It Works", hash: "how-it-works" },
  { label: "Engage", hash: "engage" },
  { label: "Running Today", hash: "running-today" },
];

const navLinkClass =
  "whitespace-nowrap font-sans text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground transition-colors hover:text-foreground";

export function SiteNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background">
      <div className="shell flex h-20 items-center justify-between gap-3 sm:gap-6">
        <Link
          to="/"
          hash="top"
          className="flex shrink-0 items-center"
          aria-label="AXEUM — Registry of Record"
        >
          <img
            src={lockupOnLight}
            alt="AXEUM Registry of Record"
            width={147}
            height={44}
            className="h-11 w-auto max-w-none"
          />
        </Link>

        <nav className="hidden items-center gap-5 xl:flex min-[88rem]:gap-7" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.hash} to="/" hash={item.hash} className={navLinkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://verify.axeumai.com/RCP-mt05uoxo-6340c2af44b9f5ed"
            target="_blank"
            rel="noreferrer"
            className="btn-copper group whitespace-nowrap px-3 py-2.5 text-[0.6875rem] tracking-[0.04em] max-[374px]:px-2 max-[374px]:tracking-normal max-[359px]:hidden sm:px-4 sm:text-[0.8125rem] sm:tracking-[0.08em]"
          >
            Verify a receipt
            <span
              aria-hidden
              className="hidden sm:inline transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[10px] border border-input text-muted-foreground transition-colors hover:text-foreground xl:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Primary mobile"
          className="border-t border-border/80 bg-background xl:hidden"
        >
          <ul className="shell flex flex-col py-2">
            {NAV.map((item) => (
              <li key={item.hash}>
                <Link
                  to="/"
                  hash={item.hash}
                  onClick={() => setOpen(false)}
                  className={`${navLinkClass} flex min-h-11 items-center`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="on-obsidian py-16">
      <div className="shell">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <img
              src="/branding/axeum-lockup-full_on-nocturne_screen.svg"
              alt="AXEUM Registry of Record"
              width={220}
              height={64}
              className="h-16 w-auto"
            />
            <address className="mt-6 space-y-1 font-mono text-[0.75rem] uppercase not-italic tracking-[0.14em] text-muted-foreground">
              <span className="block">{AXEUM_ADDRESS.street}</span>
              <span className="block">{AXEUM_ADDRESS.city}</span>
              <a
                href={AXEUM_ADDRESS.phoneHref}
                className="block py-1 transition-colors hover:text-foreground"
              >
                {AXEUM_ADDRESS.phone}
              </a>
            </address>
          </div>
          <div className="flex flex-col gap-1 font-mono text-[0.75rem] uppercase tracking-[0.16em] text-muted-foreground">
            <a
              href="https://verify.axeumai.com/RCP-mt05uoxo-6340c2af44b9f5ed"
              target="_blank"
              rel="noreferrer"
              className="py-1.5 transition-colors hover:text-foreground"
            >
              verify.axeumai.com
            </a>
            <Link
              to="/"
              hash="engage-the-registry"
              className="py-1.5 transition-colors hover:text-foreground"
            >
              Engage the Registry
            </Link>
            <Link to="/" hash="market" className="py-1.5 transition-colors hover:text-foreground">
              Trust Infrastructure
            </Link>

            <Link to="/privacy" className="py-1.5 transition-colors hover:text-foreground">
              Privacy Policy
            </Link>
            <Link to="/terms" className="py-1.5 transition-colors hover:text-foreground">
              Terms of Use
            </Link>
            <Link to="/disclaimer" className="py-1.5 transition-colors hover:text-foreground">
              Disclaimer
            </Link>
            {/* Withdrawing consent must be as easy as granting it. */}
            <button
              type="button"
              onClick={openConsentSettings}
              className="py-1.5 text-left uppercase tracking-[0.16em] transition-colors hover:text-foreground"
            >
              Cookie settings
            </button>
          </div>
        </div>

        <div className="rule-top mt-12 flex flex-col gap-2 pt-6 font-mono text-[0.75rem] uppercase tracking-[0.16em] text-muted-foreground sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Axeum Technologies, Inc.</span>
          <span>FRE 902(13) · 902(14) · eIDAS 2.0 QEL-aligned</span>
        </div>

        <p className="mt-6 max-w-4xl font-mono text-[0.75rem] normal-case leading-relaxed tracking-[0.06em] text-muted-foreground">
          AXEUM™, Registry of Record™, Receipt of Record™, and Governed Orchestration™ are
          trademarks of Axeum Technologies, Inc. Patent pending. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
