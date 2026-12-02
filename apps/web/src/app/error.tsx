"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-base px-6">
      <div className="w-full max-w-[460px] text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-danger">500</p>
        <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink">
          Something failed upstream
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          The control plane returned an unexpected error. No run was modified. Retry the
          request, and if it persists, open the incident from Pulse.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[10.5px] text-subtle">digest: {error.digest}</p>
        ) : null}
        <button
          onClick={reset}
          className="mt-5 rounded-lg bg-brand px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-brand-strong"
        >
          Retry
        </button>
      </div>
    </main>
  );
}
