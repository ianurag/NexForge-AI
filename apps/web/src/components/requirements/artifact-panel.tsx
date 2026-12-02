"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import type { ArtifactKind, RequirementArtifact } from "./data";

const kindMeta: Record<
  ArtifactKind,
  { label: string; className: string }
> = {
  pdf: {
    label: "PDF",
    className: "border-danger/25 bg-danger-soft text-danger",
  },
  md: {
    label: "MD",
    className: "border-info/25 bg-info-soft text-info",
  },
  xlsx: {
    label: "XLSX",
    className: "border-success/25 bg-success-soft text-success",
  },
  docx: {
    label: "DOCX",
    className: "border-brand/25 bg-brand-soft text-brand",
  },
};

export function ArtifactPanel({
  artifacts,
  selectedId,
  onSelect,
  onAddFile,
  onDownload,
  onDownloadAll,
  onRename,
  onRemove,
}: {
  artifacts: RequirementArtifact[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAddFile: (file: File) => void;
  onDownload: (artifact: RequirementArtifact) => void;
  onDownloadAll: () => void;
  onRename: (artifact: RequirementArtifact) => void;
  onRemove: (artifact: RequirementArtifact) => void;
}) {
  const [menuId, setMenuId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const totalMb = artifacts.reduce((sum, artifact) => sum + artifact.sizeMb, 0);

  return (
    <aside className="nf-card flex min-w-0 flex-col xl:sticky xl:top-5">
      <div className="flex items-start justify-between gap-2 border-b border-line px-4 pb-2.5 pt-3.5">
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-ink">
            Requirement Artifacts
          </h2>
          <p className="mt-0.5 text-[10.5px] text-subtle">
            {artifacts.length} files · {totalMb.toFixed(1)} MB
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md border border-brand/25 bg-brand-soft px-1.5 text-[10.5px] font-medium text-brand transition-colors hover:bg-brand/15"
        >
          <Icon name="plus" className="h-3 w-3" />
          Add
        </button>
      </div>

      <ul className="flex-1 space-y-1 p-2">
        {artifacts.map((artifact) => {
          const selected = artifact.id === selectedId;
          const kind = kindMeta[artifact.kind];
          const menuOpen = menuId === artifact.id;

          return (
            <li
              key={artifact.id}
              className={cn(
                "group relative rounded-lg border transition-colors",
                selected
                  ? "border-brand/30 bg-brand-soft"
                  : "border-transparent hover:border-line hover:bg-elevated/50",
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(artifact.id)}
                aria-pressed={selected}
                className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 pr-8 text-left"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                    kind.className,
                  )}
                  aria-hidden
                >
                  <Icon name="file-text" className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-[11.5px] font-medium leading-snug",
                      selected ? "text-ink" : "text-muted group-hover:text-ink",
                    )}
                    title={artifact.name}
                  >
                    {artifact.name}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[9.5px] text-subtle">
                    <span className="font-mono">{kind.label}</span>
                    <span aria-hidden>·</span>
                    <span>{artifact.meta.split(" · ")[1]}</span>
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMenuId(menuOpen ? null : artifact.id)}
                aria-label={`Actions for ${artifact.name}`}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className={cn(
                  "absolute right-1.5 top-2 flex h-6 w-6 items-center justify-center rounded-md text-subtle transition-colors hover:bg-overlay hover:text-ink",
                  selected ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus:opacity-100",
                )}
              >
                <Icon name="ellipsis" className="h-3.5 w-3.5" />
              </button>

              {menuOpen ? (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setMenuId(null)}
                    aria-hidden
                  />
                  <div
                    role="menu"
                    aria-label={`Actions for ${artifact.name}`}
                    className="absolute right-1 top-[34px] z-30 w-44 rounded-lg border border-line-strong bg-overlay p-1 shadow-pop"
                  >
                    {[
                      {
                        label: "Open source",
                        icon: "eye",
                        action: () => onSelect(artifact.id),
                      },
                      {
                        label: "Download",
                        icon: "download",
                        action: () => onDownload(artifact),
                      },
                      {
                        label: "Rename",
                        icon: "edit",
                        action: () => onRename(artifact),
                      },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          item.action();
                          setMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-muted transition-colors hover:bg-elevated hover:text-ink"
                      >
                        <Icon name={item.icon} className="h-3.5 w-3.5 text-subtle" />
                        {item.label}
                      </button>
                    ))}
                    <div className="my-1 h-px bg-line" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onRemove(artifact);
                        setMenuId(null);
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[11.5px] text-danger transition-colors hover:bg-danger-soft"
                    >
                      <Icon name="trash" className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="border-t border-line p-2">
        <Button size="sm" className="w-full" onClick={onDownloadAll}>
          <Icon name="download" className="h-3.5 w-3.5" />
          Download All
        </Button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.md,.markdown,.xlsx,.xls,.docx"
        className="sr-only"
        aria-label="Add requirement artifact"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onAddFile(file);
          event.target.value = "";
        }}
      />
    </aside>
  );
}
