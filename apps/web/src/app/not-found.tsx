import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-base px-6">
      <div className="w-full max-w-[440px] text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">404</p>
        <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink">
          This surface does not exist
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          The project, run or stage you requested could not be found. It may have been
          archived, or the link may be stale.
        </p>
        <div className="mt-5 flex items-center justify-center gap-2">
          <Link
            href="/dashboard"
            className="rounded-lg bg-brand px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-brand-strong"
          >
            Back to Command Center
          </Link>
          <Link
            href="/projects"
            className="rounded-lg border border-line bg-elevated px-3.5 py-2 text-[12.5px] font-medium text-muted transition-colors hover:text-ink"
          >
            View projects
          </Link>
        </div>
      </div>
    </main>
  );
}
