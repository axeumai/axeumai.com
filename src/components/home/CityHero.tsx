import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

import poster from "@/assets/city-hero.jpg";
import type { CityScene } from "./city-scene";
import { ILLUSTRATIVE, REAL_RECEIPT } from "./receipts";
import { useReducedMotion } from "./use-motion";

type Tag = { id: number; x: number; y: number; text: string };

// Each landing of a light line shows one of these. Short, so a tag reads in a second.
const TAGS = ILLUSTRATIVE.filter((e) => e.state === "completed").map((e) => e.action);

export function CityHero({ paused, onPause }: { paused: boolean; onPause: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const [live, setLive] = useState(false);
  const copy = useRef<HTMLDivElement>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const reduced = useReducedMotion();
  pausedRef.current = paused;

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv || reduced) return;

    let scene: CityScene | undefined;
    let frame = 0;
    let stop = false;
    let visible = true;
    let clock = 6;
    let last = 0;
    let tagId = 0;
    let lastTag = -9;
    let slow = 0;
    let counted = 0;
    let ratio = Math.min(window.devicePixelRatio || 1, 1.5);

    const size = () => scene?.resize(el.clientWidth, el.clientHeight);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse")
        scene?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting);
      last = 0;
    });

    const tick = (now: number) => {
      if (stop) return;
      frame = requestAnimationFrame(tick);
      if (!scene || !visible || document.hidden || pausedRef.current) {
        last = 0;
        return;
      }
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      clock += Math.min(dt, 0.1);
      scene.render(clock);

      // Slower machine: draw fewer pixels rather than drop frames.
      counted += 1;
      if (dt > 0.03) slow += 1;
      if (counted === 60) {
        if (slow > 30 && ratio > 0.6) {
          ratio = Math.max(0.6, ratio * 0.72);
          scene.setPixelRatio(ratio);
        }
        counted = 0;
        slow = 0;
      }
    };

    const start = async () => {
      const probe = document.createElement("canvas").getContext("webgl2");
      if (!probe) return;
      probe.getExtension("WEBGL_lose_context")?.loseContext();
      const { createCityScene } = await import("./city-scene");
      if (stop) return;
      const small = el.clientWidth < 768;
      if (small) ratio = Math.min(ratio, 1.25);
      scene = createCityScene(cv, {
        pixelRatio: ratio,
        quality: small ? "low" : "high",
        onSeal: ({ x, y }) => {
          const w = el.clientWidth;
          const h = el.clientHeight;
          if (clock - lastTag < 1.5 || x < 16 || x > w - 250 || y < 90 || y > h * 0.8) return;
          // The tag sits above and right of its roof. Skip it where it would touch the copy.
          const box = el.getBoundingClientRect();
          const range = document.createRange();
          for (const node of copy.current?.children ?? []) {
            range.selectNodeContents(node);
            const r = range.getBoundingClientRect();
            const clear =
              x > r.right - box.left + 16 ||
              x + 260 < r.left - box.left ||
              y + 16 < r.top - box.top ||
              y - 90 > r.bottom - box.top;
            if (!clear) return;
          }
          lastTag = clock;
          const id = tagId++;
          setTags((t) => [...t.slice(-2), { id, x, y, text: TAGS[id % TAGS.length]! }]);
          setTimeout(() => setTags((t) => t.filter((k) => k.id !== id)), 3600);
        },
      });
      size();
      scene.render(clock);
      setLive(true);
      frame = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(size);
    ro.observe(el);
    io.observe(el);
    window.addEventListener("pointermove", move);
    start().catch(() => setLive(false)); // the still picture stays up

    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      scene?.dispose();
    };
  }, [reduced]);

  return (
    <section id="top" className="on-obsidian relative overflow-hidden">
      <div
        ref={wrap}
        className="relative h-[calc(100svh-5rem-3.5rem)] max-h-[70rem] min-h-[38rem] lg:min-h-[34rem]"
      >
        <img
          src={poster}
          alt="A waterfront city at night, seen from the bay, with lines of light joining the hospital and office towers"
          width={1920}
          height={1080}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[62%_50%]"
        />
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${live ? "opacity-100" : "opacity-0"}`}
        />
        <div aria-hidden className="hero-shade absolute inset-0" />

        <div aria-hidden className="pointer-events-none absolute inset-0">
          {tags.map((t) => (
            <div key={t.id} className="seal-tag on-oxide" style={{ left: t.x, top: t.y }}>
              <span className="block font-sans text-[0.8125rem] font-semibold leading-tight text-foreground">
                {t.text}
              </span>
              <span className="mt-1 flex items-center gap-1.5 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-signal">
                <span className="size-1.5 rounded-full bg-seal" />
                Sealed <span className="text-muted-foreground">· Illustrative</span>
              </span>
            </div>
          ))}
        </div>

        <div className="shell relative flex h-full flex-col justify-end pb-10 lg:justify-center lg:pb-0">
          <div ref={copy} className="max-w-[46rem]">
            <h1 className="hero-title text-foreground">
              AXEUM<sup className="tm">™</sup> is the Registry of{" "}
              <span className="conductor-under">Record</span>
              <sup className="tm">™</sup> for the autonomous economy.
            </h1>
            <p className="mt-6 max-w-lg text-[1.0625rem] leading-relaxed text-steel sm:text-xl sm:leading-relaxed lg:mt-8">
              Every system in the modern stack is the sole witness to its own actions.{" "}
              <strong className="font-semibold text-foreground">
                AXEUM removes the actor as witness.
              </strong>
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4 lg:mt-10">
              <a
                href={REAL_RECEIPT.url}
                target="_blank"
                rel="noreferrer"
                className="btn-copper group px-6 py-4"
              >
                Verify a real receipt
                <span aria-hidden className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </a>
              <a href="#honor-system" className="btn-steel px-6 py-4">
                Try to change one
              </a>
            </div>
          </div>
        </div>

        {reduced ? null : (
          <button
            type="button"
            onClick={onPause}
            aria-label={paused ? "Play motion" : "Pause motion"}
            className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full border border-white/25 bg-background/60 text-foreground transition-colors hover:bg-background"
          >
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        )}
      </div>
    </section>
  );
}
