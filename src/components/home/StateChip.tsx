import { STATE, type LeafState } from "./receipts";

const GLYPH: Record<LeafState, React.ReactNode> = {
  completed: <path d="m4 8.5 2.8 2.8L12 5.5" />,
  partial: (
    <>
      <circle cx="8" cy="8" r="4.4" />
      <path d="M8 3.6a4.4 4.4 0 0 1 0 8.8z" fill="currentColor" />
    </>
  ),
  adverse: (
    <>
      <circle cx="8" cy="8" r="4.4" />
      <path d="m5 11 6-6" />
    </>
  ),
  absence: <path d="m4.6 4.6 6.8 6.8m0-6.8-6.8 6.8" />,
};

/** Receipt state (RAT-038): colour tile, glyph and label together. Oxide ground only. */
export function StateChip({ state }: { state: LeafState }) {
  const s = STATE[state];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap font-sans text-[0.8125rem] font-semibold text-foreground">
      <span
        aria-hidden
        className={`grid size-5 place-items-center rounded-[3px] text-background ${s.tile}`}
      >
        <svg
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          {GLYPH[state]}
        </svg>
      </span>
      {s.label}
    </span>
  );
}
