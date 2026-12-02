"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { PanelHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { projectOptions, workflowSettings } from "./data";

function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[11.5px] font-medium text-muted">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[10.5px] text-subtle">{hint}</span> : null}
    </label>
  );
}

function TextField({
  value,
  onChange,
  prefix,
  suffix,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  ariaLabel: string;
}) {
  return (
    <div className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-elevated/50 px-2.5 transition-colors focus-within:border-brand/60 focus-within:bg-elevated">
      {prefix ? <span className="text-[12px] text-subtle">{prefix}</span> : null}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="min-w-0 flex-1 bg-transparent text-[12px] text-ink outline-none"
        inputMode="numeric"
      />
      {suffix ? <span className="text-[11px] text-subtle">{suffix}</span> : null}
    </div>
  );
}

function SelectField({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="h-9 w-full appearance-none rounded-lg border border-line bg-elevated/50 pl-2.5 pr-8 text-[12px] text-ink outline-none transition-colors hover:border-line-strong focus:border-brand/60"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-subtle"
      />
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-ink">{label}</p>
        <p className="mt-0.5 text-[10.5px] leading-snug text-subtle">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-[18px] w-[32px] shrink-0 rounded-full border transition-colors",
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
    </div>
  );
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-4 border-t border-line px-5 py-4 md:grid-cols-[240px_1fr]">
      <div className="flex items-start gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-brand">
          <Icon name={icon} className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[12.5px] font-medium text-ink">{title}</p>
          <p className="mt-0.5 text-[10.5px] leading-snug text-subtle">{description}</p>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function SettingsPanel({ onSave }: { onSave: () => void }) {
  const [settings, setSettings] = useState(workflowSettings);

  function update<K extends keyof typeof workflowSettings>(
    key: K,
    value: (typeof workflowSettings)[K],
  ) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  return (
    <section className="nf-card">
      <PanelHeader
        icon="settings"
        title="Workflow Settings"
        subtitle="Defaults applied to every new execution in this workspace"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-elevated/60 px-2 py-1 text-[10.5px] text-subtle">
            <Icon name="shield-check" className="h-3 w-3 text-success" />
            Admin only
          </span>
        }
      />

      <Section
        icon="play"
        title="Execution defaults"
        description="Applied when a workflow starts without overrides."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Default project">
            <SelectField
              value={settings.defaultProject}
              onChange={(v) => update("defaultProject", v)}
              options={projectOptions}
              ariaLabel="Default project"
            />
          </Field>
          <Field label="Max concurrent runs" hint="Queued runs start as slots free up.">
            <TextField
              value={settings.concurrency}
              onChange={(v) => update("concurrency", v)}
              suffix="runs"
              ariaLabel="Max concurrent runs"
            />
          </Field>
          <Field label="Monthly budget cap" hint="Executions pause at 100% of budget.">
            <TextField
              value={settings.budget}
              onChange={(v) => update("budget", v)}
              prefix="$"
              suffix="USD"
              ariaLabel="Monthly budget cap"
            />
          </Field>
          <Field label="Log retention">
            <SelectField
              value={settings.retention}
              onChange={(v) => update("retention", v)}
              options={[
                { value: "30", label: "30 days" },
                { value: "90", label: "90 days" },
                { value: "180", label: "180 days" },
                { value: "365", label: "1 year" },
              ]}
              ariaLabel="Log retention"
            />
          </Field>
        </div>
      </Section>

      <Section
        icon="bell"
        title="Notifications"
        description="Who hears about failures and approvals."
      >
        <div className="divide-y divide-line">
          <Switch
            checked={settings.notifyFailure}
            onChange={(v) => update("notifyFailure", v)}
            label="Notify on failure"
            hint="Email the project owner and on-call channel when a run fails."
          />
          <Switch
            checked={settings.notifyApproval}
            onChange={(v) => update("notifyApproval", v)}
            label="Notify on gate approval"
            hint="Alert approvers when a run reaches G3 or G4 and is waiting."
          />
        </div>
      </Section>

      <Section
        icon="shield-check"
        title="Governance"
        description="Guardrails enforced by the orchestrator."
      >
        <div className="divide-y divide-line">
          <Switch
            checked={settings.autoRetry}
            onChange={(v) => update("autoRetry", v)}
            label="Auto-retry failed steps"
            hint="Retry transient failures up to two times before escalating."
          />
          <Switch
            checked={settings.requireReview}
            onChange={(v) => update("requireReview", v)}
            label="Require human review before deploy"
            hint="Hold G4 production releases until an approver signs off."
          />
        </div>
      </Section>

      <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
        <Button
          size="md"
          onClick={() => setSettings(workflowSettings)}
        >
          Reset
        </Button>
        <Button variant="primary" size="md" onClick={onSave}>
          <Icon name="save" className="h-3.5 w-3.5" />
          Save settings
        </Button>
      </div>
    </section>
  );
}
