import type { Config } from "tailwindcss";

/**
 * Colours resolve through RGB channel variables so Tailwind can apply
 * opacity modifiers (`bg-brand/20`) without losing the theme switch.
 * The `-soft` tokens stay as literal rgba() values and must not take
 * an opacity modifier.
 */
const alpha = (name: string) => `rgb(var(--nf-${name}-rgb) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        base: alpha("bg"),
        surface: alpha("surface"),
        elevated: alpha("elevated"),
        overlay: alpha("overlay"),
        line: alpha("line"),
        "line-strong": alpha("line-strong"),
        ink: alpha("ink"),
        muted: alpha("muted"),
        subtle: alpha("subtle"),
        brand: {
          DEFAULT: alpha("brand"),
          strong: alpha("brand-strong"),
          soft: "var(--nf-brand-soft)",
        },
        accent: alpha("accent"),
        success: {
          DEFAULT: alpha("success"),
          soft: "var(--nf-success-soft)",
        },
        warn: {
          DEFAULT: alpha("warn"),
          soft: "var(--nf-warn-soft)",
        },
        danger: {
          DEFAULT: alpha("danger"),
          soft: "var(--nf-danger-soft)",
        },
        info: {
          DEFAULT: alpha("info"),
          soft: "var(--nf-info-soft)",
        },
        chart: {
          1: alpha("chart-1"),
          2: alpha("chart-2"),
          3: alpha("chart-3"),
          4: alpha("chart-4"),
          5: alpha("chart-5"),
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      fontSize: {
        "2xs": ["10.5px", { lineHeight: "14px", letterSpacing: "0.05em" }],
      },
      borderRadius: {
        xl2: "14px",
      },
      boxShadow: {
        card: "var(--nf-shadow-card)",
        pop: "var(--nf-shadow-pop)",
        focus: "0 0 0 2px var(--nf-bg), 0 0 0 4px var(--nf-brand)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 var(--nf-brand-soft)" },
          "70%": { boxShadow: "0 0 0 6px transparent" },
          "100%": { boxShadow: "0 0 0 0 transparent" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-up": "fade-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 1.8s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
