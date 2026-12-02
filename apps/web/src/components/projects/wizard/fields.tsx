"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

const controlBase =
  "h-9 w-full rounded-lg border border-line bg-elevated/50 text-[12.5px] text-ink outline-none transition-colors placeholder:text-subtle hover:border-line-strong focus:border-brand/60 focus:bg-elevated";

export function InfoDot({ text }: { text: string }) {
  return (
    <span
      role="img"
      aria-label={text}
      title={text}
      className="inline-flex h-3.5 w-3.5 cursor-help items-center justify-center text-subtle/80"
    >
      <Icon name="info" className="h-3.5 w-3.5" strokeWidth={1.6} />
    </span>
  );
}

export function Field({
  label,
  htmlFor,
  required,
  info,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  info?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  /**
   * When no `htmlFor` is supplied the control cannot be associated by `for`,
   * so the accessible name is pushed onto the child instead. This keeps the
   * shared control primitives unchanged while guaranteeing every field in the
   * app has a label.
   */
  const labelledChildren =
    htmlFor || !React.isValidElement(children)
      ? children
      : React.cloneElement(
          children as React.ReactElement<Record<string, unknown>>,
          { "aria-label": (children.props as { "aria-label"?: string })["aria-label"] ?? label },
        );

  return (
    <div className={cn("min-w-0", className)}>
      <div className="mb-1.5 flex items-center gap-1.5">
        <label htmlFor={htmlFor} className="nf-label">
          {label}
          {required ? <span className="ml-0.5 text-danger">*</span> : null}
        </label>
        {info ? <InfoDot text={info} /> : null}
      </div>
      {labelledChildren}
      {hint ? <p className="mt-1 text-[10.5px] text-subtle">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  icon,
  valid,
  invalid,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: string;
  valid?: boolean;
  invalid?: boolean;
}) {
  return (
    <div className="relative">
      {icon ? (
        <Icon
          name={icon}
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
        />
      ) : null}
      <input
        className={cn(
          controlBase,
          "px-3",
          icon && "pl-9",
          valid && "pr-9",
          invalid && "border-danger/60",
          className,
        )}
        aria-invalid={invalid || undefined}
        {...props}
      />
      {valid ? (
        <Icon
          name="check-circle"
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-success"
        />
      ) : null}
    </div>
  );
}

export function TextArea({
  className,
  invalid,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      className={cn(
        "w-full resize-none rounded-lg border border-line bg-elevated/50 px-3 py-2 text-[12.5px] leading-relaxed text-ink outline-none transition-colors placeholder:text-subtle hover:border-line-strong focus:border-brand/60 focus:bg-elevated",
        invalid && "border-danger/60",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

export function DomainInput({
  value,
  onChange,
  suffix,
  valid,
  id,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  suffix: string;
  valid?: boolean;
  id?: string;
  placeholder?: string;
}) {
  return (
    <div className="flex h-9 items-center rounded-lg border border-line bg-elevated/50 px-2.5 transition-colors hover:border-line-strong focus-within:border-brand/60 focus-within:bg-elevated">
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none placeholder:text-subtle"
        spellCheck={false}
      />
      <span className="shrink-0 select-none font-mono text-[10.5px] text-subtle">
        {suffix}
      </span>
      {valid ? (
        <Icon name="check-circle" className="ml-1.5 h-3.5 w-3.5 shrink-0 text-success" />
      ) : null}
    </div>
  );
}

export type SelectOption = {
  value: string;
  label: string;
  hint?: string;
  badge?: string;
  icon?: string;
};

export function Select({
  value,
  onChange,
  options,
  icon,
  ariaLabel,
  className,
  placeholder = "Select…",
  align = "left",
  hideBadge = false,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  icon?: string;
  ariaLabel: string;
  className?: string;
  placeholder?: string;
  align?: "left" | "right";
  hideBadge?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-lg border border-line bg-elevated/50 px-3 text-left text-[12.5px] text-ink transition-colors hover:border-line-strong focus:border-brand/60 focus:outline-none focus-visible:border-brand/60",
          open && "border-brand/60 bg-elevated",
        )}
      >
        {selected?.icon ? (
          <Icon name={selected.icon} className="h-4 w-4 shrink-0 text-subtle" />
        ) : icon ? (
          <Icon name={icon} className="h-4 w-4 shrink-0 text-subtle" />
        ) : null}
        <span className={cn("min-w-0 flex-1 truncate", !selected && "text-subtle")}>
          {selected?.label ?? placeholder}
        </span>
        {!hideBadge && selected?.badge ? (
          <span className="shrink-0 rounded bg-success-soft px-1.5 py-0.5 text-[9.5px] font-medium text-success">
            {selected.badge}
          </span>
        ) : null}
        <Icon
          name="chevron-down"
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-subtle transition-transform duration-150",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            "absolute z-40 mt-1 max-h-64 w-full min-w-[180px] overflow-y-auto rounded-lg border border-line-strong bg-overlay p-1 shadow-pop",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {options.map((o) => {
            const active = o.value === value;
            return (
              <li key={o.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition-colors hover:bg-elevated",
                    active ? "text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  {o.icon ? (
                    <Icon name={o.icon} className="h-4 w-4 shrink-0 text-subtle" />
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{o.label}</span>
                    {o.hint ? (
                      <span className="block truncate text-[10.5px] text-subtle">
                        {o.hint}
                      </span>
                    ) : null}
                  </span>
                  {o.badge ? (
                    <span className="shrink-0 rounded bg-success-soft px-1.5 py-0.5 text-[9.5px] font-medium text-success">
                      {o.badge}
                    </span>
                  ) : null}
                  {active ? (
                    <Icon name="check" className="h-3.5 w-3.5 shrink-0 text-brand" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
  compact = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  compact?: boolean;
}) {
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[18px] w-[32px] shrink-0 rounded-full border transition-colors",
        !compact && "mt-0.5",
        checked
          ? "border-brand/60 bg-brand"
          : "border-line-strong bg-elevated hover:bg-overlay",
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-white shadow-sm transition-[left] duration-150",
          checked ? "left-[15px]" : "left-[2px]",
        )}
      />
    </button>
  );

  if (compact) return control;

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium text-ink">{label}</p>
        {hint ? <p className="mt-0.5 text-[11px] leading-snug text-muted">{hint}</p> : null}
      </div>
      {control}
    </div>
  );
}

export function Chip({
  children,
  onRemove,
}: {
  children: React.ReactNode;
  onRemove?: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-elevated/70 px-2 py-1 text-[11.5px] text-ink">
      {children}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${String(children)}`}
          className="text-subtle transition-colors hover:text-ink"
        >
          <Icon name="x" className="h-3 w-3" />
        </button>
      ) : null}
    </span>
  );
}
