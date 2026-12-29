import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import registry from "@/assets/registry.jpg";
import { REAL_RECEIPT } from "./receipts";
import { useOnScreen, useReducedMotion } from "./use-motion";

const LADDER = [
  { a: "NASDAQ", b: "Equities" },
  { a: "Visa", b: "Card transactions" },
  { a: "DTCC", b: "Securities settlement" },
  { a: "AXEUM", b: "The record of execution" },
];

export function Ladder() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(ref, "-15% 0px", true);
  return (
    <section id="market" className="scroll-mt-20 py-24 lg:py-36">
      <div ref={ref} className={`shell ladder ${seen ? "is-in" : ""}`}>
        {LADDER.map((r, i) => {
          const us = i === LADDER.length - 1;
          return (
            <div
              key={r.a}
              style={{ transitionDelay: `${i * 160}ms` }}
              className={`ladder-row flex flex-col gap-1 border-b border-border py-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-10 lg:py-8 ${us ? "border-b-0" : ""}`}
            >
              <span
                className={`ladder-name font-bold tracking-tight ${us ? "text-copper" : "text-steel-mid"}`}
              >
                {r.a}
              </span>
              <span
                className={`text-xl sm:text-right sm:text-3xl ${us ? "font-semibold text-foreground" : "text-muted-foreground"}`}
              >
                {r.b}
              </span>
            </div>
          );
        })}
        <p className="mt-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          None of them sell software to the parties they serve; each is the thing those parties
          resolve against.
        </p>
      </div>
    </section>
  );
}

const PILLARS = [
  {
    n: "I",
    t: "Independently verifiable",
    d: "Any party can confirm any receipt, with no trust in the system that produced it.",
  },
  {
    n: "II",
    t: "Service warranty",
    d: "AXEUM does not take the liability; it makes the liability assignable.",
  },
  {
    n: "III",
    t: "Sealed and authoritative",
    d: "Tampering isn't impossible; it's self-proving. That is the stronger claim, because it's the one you can check.",
  },
];

export function Pillars() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(ref, "-15% 0px", true);
  return (
    <section id="what-axeum-is" className="scroll-mt-20 pb-24 lg:pb-36">
      <div ref={ref} className={`shell rise grid gap-5 lg:grid-cols-3 ${seen ? "is-in" : ""}`}>
        {PILLARS.map((p) => (
          <article key={p.n} className="plate-aluminium flex min-h-[20rem] flex-col p-8 lg:p-10">
            <span
              aria-hidden
              className="font-serif text-7xl font-semibold leading-none text-copper"
            >
              {p.n}
            </span>
            <h3 className="mt-auto pt-10 text-2xl">{p.t}</h3>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{p.d}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const COUNT = 1128144;

export function RunningNow() {
  const ref = useRef<HTMLElement>(null);
  const seen = useOnScreen(ref, "-35% 0px", true);
  const reduced = useReducedMotion();
  const [n, setN] = useState(COUNT);

  useEffect(() => {
    if (!seen || reduced) return;
    let frame = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1900);
      setN(Math.round(COUNT * (1 - (1 - k) ** 4)));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      setN(COUNT);
    };
  }, [seen, reduced]);

  return (
    <section
      ref={ref}
      id="running-today"
      className="on-obsidian relative scroll-mt-20 overflow-hidden"
    >
      <img
        src={registry}
        alt=""
        width={1600}
        height={912}
        loading="lazy"
        className="aisle absolute inset-0 h-full w-full object-cover"
      />
      <div aria-hidden className="count-shade absolute inset-0" />
      <div className="shell relative flex min-h-[90svh] flex-col justify-end py-20 lg:py-28">
        <p
          aria-label="1,128,144"
          className="count font-mono font-medium tabular-nums text-foreground"
        >
          <span aria-hidden>{n.toLocaleString("en-US")}</span>
        </p>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="max-w-xl text-xl leading-relaxed text-foreground sm:text-2xl">
              production receipts sealed. Each one can be checked by anyone, right now.
            </p>
            <p className="mt-3 text-[0.9375rem] text-steel">Measured, as of 1 December 2026</p>
          </div>
          <a
            href={REAL_RECEIPT.url}
            target="_blank"
            rel="noreferrer"
            className="btn-copper group px-6 py-4"
          >
            Verify one yourself
            <span aria-hidden className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

const WAYS = [
  {
    tab: "Registry as Witness",
    line: "Keep your stack and your logs exactly as they are, and seal the records you already make.",
    body: "Hashing happens inside your boundary, so your data never travels. Every sealed record is tamper-evident from that moment forward.",
    rows: [
      ["You run", "Your stack, your logs, unchanged"],
      ["You add", "An edge hashing kit"],
      ["Pricing", "Per sealed record, volume-banded"],
    ],
  },
  {
    tab: "License the Registry",
    line: "Embed full attribution into workflows you operate yourself.",
    body: "Who acted, under what authority, with what instrument, under which conditions, inside your product and in front of your customers.",
    rows: [
      ["You run", "Your platform, your UX, your customers"],
      ["You add", "Receipt API and SDK"],
      ["Pricing", "Per registered action, plus license"],
    ],
  },
  {
    tab: "Governed Orchestration™",
    line: "A certified workflow that AXEUM designs and builds, with the record built in.",
    body: "It runs on our infrastructure or inside yours. You stay the operator of record, and AXEUM stands behind what it built with a service warranty.",
    rows: [
      ["You run", "Your operation, with your own people"],
      ["You add", "A workflow built around your contracts"],
      ["Pricing", "Engagement, plus per record"],
    ],
  },
] as const;

export function Ways() {
  const [on, setOn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const w = WAYS[on]!;
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const next = (on + d + WAYS.length) % WAYS.length;
    setOn(next);
    tabs.current[next]?.focus();
  };
  return (
    <section id="engage" className="scroll-mt-20 py-24 lg:py-36">
      <div className="shell">
        <h2 className="statement">Three ways in. One record.</h2>
        <div
          role="tablist"
          aria-label="Ways to engage"
          onKeyDown={onKey}
          className="mt-12 grid border-b border-border sm:grid-cols-3"
        >
          {WAYS.map((x, i) => (
            <button
              key={x.tab}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`way-tab-${i}`}
              aria-selected={on === i}
              aria-controls="way-panel"
              tabIndex={on === i ? 0 : -1}
              onClick={() => setOn(i)}
              className={`relative py-4 text-left text-lg font-semibold transition-colors sm:pr-6 lg:text-xl ${on === i ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {x.tab}
              <span
                aria-hidden
                className={`conductor-bar absolute inset-x-0 -bottom-px h-[3px] origin-left transition-transform duration-500 ${on === i ? "scale-x-100" : "scale-x-0"}`}
              />
            </button>
          ))}
        </div>
        <div
          key={on}
          role="tabpanel"
          id="way-panel"
          aria-labelledby={`way-tab-${on}`}
          className="way-panel mt-12 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-20"
        >
          <div>
            <p className="text-2xl font-bold leading-snug tracking-tight sm:text-4xl sm:leading-tight">
              {w.line}
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{w.body}</p>
            <a href="#engage-the-registry" className="btn-copper mt-9 px-6 py-4">
              Talk to us
            </a>
          </div>
          <dl className="self-start">
            {w.rows.map(([k, v]) => (
              <div key={k} className="border-b border-border py-5 first:pt-0">
                <dt className="text-[0.9375rem] text-muted-foreground">{k}</dt>
                <dd className="mt-1 text-lg font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
