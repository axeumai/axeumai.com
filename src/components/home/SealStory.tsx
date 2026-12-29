import { useEffect, useRef, useState } from "react";

import type { SealScene } from "./seal-scene";
import { useReducedMotion } from "./use-motion";

const BEATS = [
  {
    t: "Bound",
    d: "At the moment an action crosses into consequence, who acted, under what authority, with what instrument, under which conditions is captured as a header.",
  },
  {
    t: "Sealed",
    d: "Sealed in hardware, bound to an independent timestamp, and chained to its predecessor in the Registry.",
  },
  {
    t: "Self-proving",
    d: "Any attempt to alter history breaks the chain in public view. Tampering isn't impossible; it's self-proving.",
  },
  {
    t: "Public verification",
    d: "Any party can confirm any receipt. Six cryptographic checks, no account, no permission from AXEUM.",
  },
];

// Where the picture rests for each beat, so the words and the picture agree.
const REST = [0.52, 1.6, 2.85, 4];

export function SealStory() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [beat, setBeat] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const sec = section.current;
    const el = stage.current;
    const cv = canvas.current;
    if (!sec || !el || !cv) return;
    let scene: SealScene | undefined;
    let frame = 0;
    let stop = false;
    let near = false;
    let loading = false;
    let shown = 0;

    const size = () => scene?.resize(el.clientWidth, el.clientHeight);
    const tick = (now: number) => {
      if (stop) return;
      frame = requestAnimationFrame(tick);
      if (!near || document.hidden) return;
      const r = sec.getBoundingClientRect();
      const run = Math.max(1, r.height - el.clientHeight);
      const p = Math.min(1, Math.max(0, (80 - r.top) / run)) * 4;
      const b = Math.min(3, Math.floor(p));
      setBeat(b);
      const goal = reduced ? REST[b]! : p;
      shown = reduced ? goal : shown + (goal - shown) * 0.12;
      scene?.render(reduced ? 0 : now / 1000, shown);
    };
    const load = async () => {
      if (loading) return;
      loading = true;
      const { createSealScene } = await import("./seal-scene");
      if (stop) return;
      scene = createSealScene(cv, Math.min(window.devicePixelRatio || 1, 1.75));
      size();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = Boolean(e?.isIntersecting);
        if (near) load().catch(() => undefined); // without WebGL the words still tell it
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(sec);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    frame = requestAnimationFrame(tick);
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      scene?.dispose();
    };
  }, [reduced]);

  return (
    <section
      ref={section}
      id="how-it-works"
      className="on-obsidian relative h-[460svh]"
      aria-label="How an action becomes a receipt"
    >
      <div ref={stage} className="sticky top-20 h-[calc(100svh-5rem)] overflow-hidden">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
        <div aria-hidden className="story-shade absolute inset-0" />
        <div className="shell relative flex h-full flex-col justify-end pb-10 lg:justify-center lg:pb-0">
          <ol className="relative grid max-w-lg">
            {BEATS.map((b, i) => (
              <li
                key={b.t}
                className={`col-start-1 row-start-1 self-end transition-all duration-500 lg:self-center ${
                  beat === i
                    ? "opacity-100"
                    : `opacity-0 ${beat > i ? "-translate-y-6" : "translate-y-6"}`
                }`}
              >
                <h2 className="statement text-foreground">{b.t}</h2>
                <p className="mt-4 text-[1.0625rem] leading-relaxed text-steel sm:mt-6 sm:text-xl sm:leading-relaxed">
                  {b.d}
                </p>
              </li>
            ))}
          </ol>
          <div aria-hidden className="mt-8 flex max-w-lg gap-2 lg:mt-12">
            {BEATS.map((b, i) => (
              <span key={b.t} className="h-[3px] flex-1 overflow-hidden bg-white/15">
                <span
                  className={`conductor-bar block h-full origin-left transition-transform duration-700 ${
                    beat >= i ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
