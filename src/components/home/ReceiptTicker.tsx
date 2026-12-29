import { ILLUSTRATIVE, REAL_RECEIPT } from "./receipts";
import { StateChip } from "./StateChip";

/** A stock-board strip with receipts in place of stocks. Oxide: state and telemetry only. */
export function ReceiptTicker({ paused }: { paused: boolean }) {
  const row = (copy: number) => (
    <ul key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center">
      {ILLUSTRATIVE.map((e) => (
        <li key={e.action} className="flex items-center gap-4 border-r border-border px-7">
          <span className="whitespace-nowrap text-[0.875rem] text-foreground">{e.action}</span>
          <StateChip state={e.state} />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Receipt board"
      className="on-oxide relative flex h-14 items-stretch overflow-hidden"
    >
      <p className="relative z-10 flex shrink-0 items-center border-r border-border bg-background px-4 font-mono text-[0.75rem] text-muted-foreground sm:px-6">
        Illustrative
      </p>
      <div className="flex min-w-0 flex-1 overflow-hidden">
        <div className="ticker flex" data-paused={paused || undefined}>
          {row(0)}
          {row(1)}
        </div>
      </div>
      {/* The one real receipt sits outside the moving, illustrative strip. */}
      <a
        href={REAL_RECEIPT.url}
        target="_blank"
        rel="noreferrer"
        className="relative z-10 hidden shrink-0 items-center gap-3 border-l border-border bg-background px-6 text-[0.8125rem] text-foreground transition-colors hover:bg-card lg:flex"
      >
        <span aria-hidden className="size-2 rounded-full bg-seal" />
        <span className="font-semibold">Real receipt</span>
        <span className="font-mono text-signal underline decoration-1 underline-offset-4">
          {REAL_RECEIPT.id}
        </span>
      </a>
    </section>
  );
}
