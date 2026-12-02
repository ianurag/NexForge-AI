import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand text-white shadow-[0_1px_0_rgba(255,255,255,0.18)_inset,0_6px_16px_-8px_var(--nf-brand)] hover:bg-brand-strong",
  secondary:
    "border border-line-strong bg-elevated text-ink hover:border-subtle/50 hover:bg-overlay",
  ghost: "text-muted hover:bg-elevated hover:text-ink",
  danger:
    "border border-danger/30 bg-danger-soft text-danger hover:bg-danger/15",
};

const sizes: Record<Size, string> = {
  sm: "h-7 px-2.5 text-[12px] rounded-lg gap-1.5",
  md: "h-8 px-3 text-[12.5px] rounded-lg gap-2",
  lg: "h-9 px-4 text-[13px] rounded-[10px] gap-2",
};

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    size?: Size;
  }
>(function Button(
  { className, variant = "secondary", size = "md", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex select-none items-center justify-center font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
});
