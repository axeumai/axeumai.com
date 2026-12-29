import { useEffect, useRef, useState } from "react";

import { useOnScreen } from "./use-motion";

/**
 * The argument, as something you can do. The same entry sits in an ordinary log and in a
 * sealed record. Change it: the log takes it, the record does not match its seal.
 * The SHA-256 is computed for real, in the visitor's browser. Nothing is sent anywhere.
 */
const ORIGINAL = "02:14";
const BASE = "2026-12-01 | server room door opened | badge 4471 | ";

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function Hash({ value, against }: { value: string; against: string }) {
  return (
    <span className="block break-all font-mono text-[0.8125rem] leading-relaxed sm:text-[0.9375rem]">
      {[...value].map((c, i) => (
        <span key={i} className={c === against[i] ? "text-signal" : "text-leaf-partial"}>
          {c}
        </span>
      ))}
    </span>
  );
}

export function TamperDemo() {
  const [time, setTime] = useState(ORIGINAL);
  const [seal, setSeal] = useState("");
  const [now, setNow] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(box, "-20% 0px", true);

  useEffect(() => {
    void sha256(BASE + ORIGINAL).then(setSeal);
  }, []);
  useEffect(() => {
    let stale = false;
    void sha256(BASE + time).then((h) => {
      if (!stale) setNow(h);
    });
    return () => {
      stale = true;
    };
  }, [time]);

  const changed = time !== ORIGINAL;

  return (
    <section id="honor-system" className="scroll-mt-20 py-24 lg:py-36">
      <div className="shell">
        <h2 className="statement max-w-[62rem]">
          Every log in the modern stack is written by the party whose conduct is in question.
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-14">
          <label htmlFor="tamper" className="text-lg text-foreground sm:text-xl">
            Go on, change the time.
          </label>
          <input
            id="tamper"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value || ORIGINAL)}
            className="field px-4 py-3 font-mono text-xl text-foreground"
          />
          {changed ? (
            <button
              type="button"
              onClick={() => setTime(ORIGINAL)}
              className="btn-steel px-5 py-3.5"
            >
              Put it back
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setTime("03:40")}
              className="btn-copper px-5 py-3.5"
            >
              Change it for me
            </button>
          )}
        </div>

        <div ref={box} className={`rise mt-10 grid gap-5 lg:grid-cols-2 ${seen ? "is-in" : ""}`}>
          <article className="plate flex flex-col p-6 sm:p-10">
            <h3 className="type-h3">An ordinary log</h3>
            <p className="mt-8 font-mono text-4xl font-medium tabular-nums tracking-tight sm:text-6xl">
              {time}
            </p>
            <p className="mt-3 text-base text-muted-foreground">
              Server room door opened, badge 4471
            </p>
            <p className="mt-auto pt-10 text-lg font-semibold text-foreground" aria-live="polite">
              {changed
                ? "Saved. Nothing shows it was ever different."
                : "Says 02:14, because it says so."}
            </p>
          </article>

          <article className="plaque">
            <div className="well on-oxide flex h-full flex-col p-6 sm:p-9">
              <h3 className="type-h3">The same entry, sealed</h3>
              <p className="mt-8 font-mono text-4xl font-medium tabular-nums tracking-tight sm:text-6xl">
                {time}
              </p>
              <dl className="mt-6 grid gap-4">
                <div>
                  <dt className="text-[0.875rem] text-muted-foreground">Sealed fingerprint</dt>
                  <dd className="mt-1 min-h-[3.2rem]">
                    <Hash value={seal} against={seal} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.875rem] text-muted-foreground">Fingerprint now</dt>
                  <dd className="mt-1 min-h-[3.2rem]">
                    <Hash value={now} against={seal} />
                  </dd>
                </div>
              </dl>
              <p
                className="mt-auto flex items-center gap-3 pt-8 text-lg font-semibold text-foreground"
                aria-live="polite"
              >
                <span
                  aria-hidden
                  className={`size-2.5 shrink-0 rounded-full ${changed ? "bg-leaf-partial" : "bg-seal"}`}
                />
                {changed
                  ? "It no longer matches its seal. Anyone can see that."
                  : "Matches its seal."}
              </p>
            </div>
          </article>
        </div>
        <p className="mt-5 text-[0.875rem] text-muted-foreground">
          Illustrative entry. The fingerprints are real SHA-256, worked out in your browser.
        </p>
      </div>
    </section>
  );
}
