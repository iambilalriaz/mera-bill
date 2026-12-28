import type { Config } from "tailwindcss";

/** Colours live in app/globals.css as RGB channels, so one class serves both themes. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

/**
 * Tokens are named by role, never by hue, so a component is right in light and dark
 * without a second set of classes. The three brand colours have fixed jobs:
 *
 * - primary (ultramarine): the bill itself, and anything the user can act on
 * - secondary (tangerine): what is being used right now
 * - accent (lime): the one thing on screen to look at first
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"),
        surface: token("surface"),
        sunken: token("sunken"),
        /** The chosen segment, raised off `sunken` in both themes. */
        selected: token("selected"),
        line: { DEFAULT: token("line"), strong: token("line-strong") },
        content: token("content"),
        muted: token("muted"),
        faint: token("faint"),
        primary: {
          DEFAULT: token("primary"),
          /** Shapes drawn on top of a primary card. */
          bright: token("primary-bright"),
          /** Primary as text, icons and chart marks, legible on a surface. */
          ink: token("primary-ink"),
          soft: token("primary-soft"),
          rest: token("primary-rest"),
        },
        secondary: {
          DEFAULT: token("secondary"),
          bright: token("secondary-bright"),
          on: token("secondary-on"),
          soft: token("secondary-soft"),
        },
        accent: { DEFAULT: token("accent"), on: token("accent-on") },
        ink: token("ink"),
        warn: { DEFAULT: token("warn"), soft: token("warn-soft") },
        danger: { DEFAULT: token("danger"), soft: token("danger-soft") },
      },
      borderRadius: { control: "16px", card: "26px" },
      boxShadow: { card: "var(--card-shadow)" },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        digits: ["var(--font-digits)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      // Opacity and transform only: both run on the compositor, so they stay smooth on
      // the low-end phones most lookups come from.
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(18px) scale(0.98)" } },
        grow: { from: { transform: "scaleY(0)" } },
        fill: { from: { transform: "scaleX(0)" } },
        "sheet-up": { from: { transform: "translateY(48px)", opacity: "0" } },
        pulse: { "50%": { opacity: "0.45" } },
        "disc-mark": {
          from: { transform: "translateX(-20px)" },
          to: { transform: "translateX(280px)" },
        },
      },
      animation: {
        rise: "rise 380ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        grow: "grow 600ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        fill: "fill 800ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        "sheet-up": "sheet-up 260ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        pulse: "pulse 1.4s ease-in-out infinite",
        "disc-mark": "disc-mark 2.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
