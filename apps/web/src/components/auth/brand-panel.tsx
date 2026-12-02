"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export function AuthLogo({
  size = "md",
  glyphId = "nf-auth-logo",
}: {
  size?: "md" | "lg";
  glyphId?: string;
}) {
  const mark = size === "lg" ? "h-10 w-10 rounded-xl" : "h-9 w-9 rounded-[10px]";
  const glyph = size === "lg" ? "h-[22px] w-[22px]" : "h-5 w-5";
  const text = size === "lg" ? "text-[21px]" : "text-[19px]";

  return (
    <div className="flex items-center gap-3">
      <span
        className={`relative flex ${mark} items-center justify-center border border-brand/25 bg-brand-soft`}
      >
        <svg viewBox="0 0 24 24" className={glyph} aria-hidden>
          <defs>
            <linearGradient id={glyphId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6BA0FF" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <path
            d="M5 19V5h3.2l7.6 9.4V5H19v14h-3.2L8.2 9.6V19H5Z"
            fill={`url(#${glyphId})`}
          />
        </svg>
      </span>
      <span className={`flex items-baseline gap-1.5 ${text} tracking-[-0.02em]`}>
        <span className="font-semibold text-ink">NexForge</span>
        <span className="font-medium text-brand">AI</span>
      </span>
    </div>
  );
}

const stages = [
  {
    icon: "file-text",
    label: "BRD\nIngestion",
    title: ["From BRD to", "Deployed Application"],
    body: "An autonomous SDLC platform powered by multi-agent orchestration to turn requirements into production-ready applications.",
  },
  {
    icon: "layers",
    label: "Requirement\nMapping",
    title: ["Every requirement,", "traced end to end"],
    body: "Ambiguity is resolved into a testable specification, with a live traceability matrix from clause to code to evidence.",
  },
  {
    icon: "code",
    label: "Build",
    title: ["Specs become code,", "agent by agent"],
    body: "Specialised agents implement each task against the approved plan, with peer review before anything merges.",
  },
  {
    icon: "flask",
    label: "Test",
    title: ["Evidence,", "not assurances"],
    body: "Automated suites, coverage thresholds and security scans produce a signed test packet before the gate can pass.",
  },
  {
    icon: "rocket",
    label: "Deploy",
    title: ["Release with", "confidence"],
    body: "Gated rollout to your cloud with health checks, instant rollback and a complete audit trail for every change.",
  },
];

const features = [
  {
    icon: "zap",
    title: "Multi-Agent Orchestration",
    body: "Plan, design, build, test, and deploy with specialized AI agents.",
  },
  {
    icon: "layers",
    title: "End-to-End Automation",
    body: "Streamline the entire SDLC from requirements to production.",
  },
  {
    icon: "shield",
    title: "Enterprise-Ready",
    body: "Secure, scalable, and compliant for your organization.",
  },
];

const INTERVAL = 6000;

function StageCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const go = useCallback((next: number) => {
    setIndex((next + stages.length) % stages.length);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    timer.current = setInterval(() => {
      setIndex((i) => (i + 1) % stages.length);
    }, INTERVAL);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [paused, reduced, index]);

  return (
    <div
      className="mt-6"
      role="group"
      aria-roledescription="carousel"
      aria-label="Platform stages"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="grid">
        {stages.map((stage, i) => {
          const active = i === index;
          return (
            <div
              key={stage.label}
              className={cn(
                "col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-out",
                active
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-1.5 opacity-0",
              )}
              aria-hidden={!active}
            >
              <h1 className="border-l-2 border-brand pl-5 text-[38px] font-semibold leading-[1.12] tracking-[-0.035em] xl:text-[44px]">
                <span className="block text-ink">{stage.title[0]}</span>
                <span className="block bg-gradient-to-r from-brand-strong via-brand to-accent bg-clip-text text-transparent">
                  {stage.title[1]}
                </span>
              </h1>

              <p className="mt-5 max-w-[470px] text-[14.5px] leading-relaxed text-muted">
                {stage.body}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-9 flex items-start gap-1.5" aria-label="Jump to stage">
        {stages.map((stage, i) => {
          const active = i === index;
          return (
            <div key={stage.label} className="flex items-start">
              <button
                type="button"
                aria-pressed={active}
                aria-label={`Show ${stage.label.replace("\n", " ")}`}
                onClick={() => go(i)}
                className={cn(
                  "group relative flex w-[78px] flex-col items-center gap-2 overflow-hidden rounded-xl border px-1 pb-2.5 pt-3 transition-all duration-300",
                  active
                    ? "border-brand/55 bg-brand-soft text-ink shadow-[0_0_0_1px_rgba(34,211,238,0.14),0_14px_34px_-20px_rgba(47,107,255,0.95)]"
                    : "border-line bg-elevated/40 text-muted hover:border-line-strong hover:text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent transition-opacity duration-300",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <Icon
                  name={stage.icon}
                  className={cn(
                    "h-[18px] w-[18px] transition-colors",
                    active ? "text-accent" : "text-brand/80",
                  )}
                  strokeWidth={1.6}
                />
                <span className="whitespace-pre-line text-center text-[10px] font-medium leading-[13px]">
                  {stage.label}
                </span>
              </button>
              {i < stages.length - 1 ? (
                <Icon
                  name="arrow-right"
                  className="mx-1 mt-[26px] h-3.5 w-3.5 shrink-0 text-subtle/50"
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BrandPanel() {
  return (
    <div className="hidden max-w-[560px] flex-col lg:flex">
      <AuthLogo size="lg" glyphId="nf-logo-brand" />

      <StageCarousel />

      <ul className="mt-9 space-y-4">
        {features.map((f) => (
          <li key={f.title} className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated/60 text-brand">
              <Icon name={f.icon} className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">{f.title}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-muted">{f.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
