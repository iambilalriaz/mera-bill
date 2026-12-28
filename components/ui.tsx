import type { LucideIcon } from "lucide-react";
import { LoaderCircle } from "lucide-react";

/**
 * The shared vocabulary. Screens are built from these, so changing how a card or a
 * button looks is a change here rather than in a dozen files. Variants are props, not
 * className overrides: two utilities of equal specificity resolve by stylesheet order.
 */

const BUTTON_VARIANTS = {
  primary: "bg-primary text-white hover:bg-primary-bright",
  secondary: "bg-sunken text-content hover:bg-line",
  accent: "bg-accent text-accent-on hover:brightness-95",
  danger: "bg-danger-soft text-danger hover:brightness-95",
} as const;

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

/** Shared with links that look like buttons. */
export function buttonClass(variant: ButtonVariant = "primary", fullWidth = false): string {
  return `inline-flex min-h-[52px] items-center justify-center gap-2 rounded-control px-5 text-base font-semibold transition duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 ${BUTTON_VARIANTS[variant]} ${fullWidth ? "w-full" : ""}`;
}

export function Button({
  children,
  variant = "primary",
  loading = false,
  icon: Icon,
  fullWidth = false,
  disabled,
  type = "button",
  ...props
}: {
  variant?: ButtonVariant;
  loading?: boolean;
  icon?: LucideIcon;
  fullWidth?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      className={buttonClass(variant, fullWidth)}
    >
      {loading ? (
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="h-5 w-5" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}

/** An icon alone, so the label is required. */
export function IconButton({
  label,
  icon: Icon,
  onColor = false,
  ...props
}: {
  label: string;
  icon: LucideIcon;
  onColor?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      title={label}
      className={`press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:opacity-45 ${
        onColor
          ? "bg-white/15 text-white hover:bg-white/25"
          : "bg-sunken text-content hover:bg-line"
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

const CARD_TONES = {
  surface: "bg-surface shadow-card",
  primary: "on-color bg-primary text-white",
  secondary: "on-color bg-secondary text-secondary-on",
  accent: "on-color bg-accent text-accent-on",
  ink: "on-color bg-ink text-white",
} as const;

export type CardTone = keyof typeof CARD_TONES;

/** The surface alone, for a card that is itself a link. */
export const cardClass = (tone: CardTone = "surface") =>
  `relative overflow-hidden rounded-card p-5 ${CARD_TONES[tone]}`;

/**
 * `order` is the card's place in the entrance; `wide` takes the full row of a two-up
 * grid. Quieter text inside a coloured card is `opacity-75`, never another colour.
 */
export function Card({
  tone = "surface",
  order = 0,
  wide = false,
  title,
  action,
  children,
}: {
  tone?: CardTone;
  order?: number;
  wide?: boolean;
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{ "--i": order } as React.CSSProperties}
      className={`rise ${cardClass(tone)} ${wide ? "col-span-2" : ""}`}
    >
      {title && (
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-snug">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

const TILE_ICON_TONES: Record<CardTone, string> = {
  surface: "bg-primary-soft text-primary-ink",
  primary: "bg-white/15",
  secondary: "bg-black/10",
  accent: "bg-black/10",
  ink: "bg-white/15",
};

/** One fact: icon, what it is, the figure, and a line of context. */
export function Tile({
  icon: Icon,
  label,
  value,
  note,
  tone = "surface",
  order = 0,
  wide = false,
  text = false,
  action,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  tone?: CardTone;
  order?: number;
  wide?: boolean;
  /** For words and codes rather than a figure. */
  text?: boolean;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div
      style={{ "--i": order } as React.CSSProperties}
      className={`rise flex min-w-0 flex-col ${cardClass(tone)} ${wide ? "col-span-2" : ""}`}
    >
      <div className="mb-4 flex items-start justify-between">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-[13px] ${TILE_ICON_TONES[tone]}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {action}
      </div>
      <p className={`mt-auto text-[15px] ${tone === "surface" ? "text-muted" : "opacity-75"}`}>
        {label}
      </p>
      <p
        className={
          text
            ? "mt-0.5 text-lg font-bold leading-snug [overflow-wrap:anywhere]"
            : "digits mt-1 text-[38px] leading-none"
        }
      >
        {value}
      </p>
      {note && (
        <p className={`mt-1 text-sm ${tone === "surface" ? "text-faint" : "opacity-75"}`}>{note}</p>
      )}
      {children}
    </div>
  );
}

/** Rupees with a small "Rs", so the number itself carries the weight. */
export function Money({ children }: { children: React.ReactNode }) {
  return (
    <span className="whitespace-nowrap">
      <span className="mr-[0.2em] text-[0.6em] font-bold opacity-75">Rs</span>
      {children}
    </span>
  );
}

export function SectionTitle({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <header className="col-span-full mb-1 mt-4 first:mt-0">
      <h2 className="display text-[28px]">{children}</h2>
      {note && <p className="mt-0.5 text-[15px] text-muted">{note}</p>}
    </header>
  );
}

/** How full something is. Give the colours of the fill and its track. */
export function Meter({
  fraction,
  fill,
  track,
  order = 0,
}: {
  fraction: number;
  fill: string;
  track: string;
  order?: number;
}) {
  return (
    <div className={`h-2.5 overflow-hidden rounded-full ${track}`}>
      <div
        className={`h-full origin-left animate-fill rounded-full ${fill}`}
        style={{
          width: `${Math.min(1, Math.max(0, fraction)) * 100}%`,
          animationDelay: `${200 + order * 55}ms`,
        }}
      />
    </div>
  );
}

const ALERT_TONES = {
  error: "bg-danger-soft text-danger",
  warning: "bg-warn-soft text-warn",
} as const;

export function Alert({
  tone,
  title,
  children,
}: {
  tone: keyof typeof ALERT_TONES;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-control px-4 py-3 text-[15px] ${ALERT_TONES[tone]}`} role="alert">
      {title && <p className="font-bold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}

export function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[15px] font-semibold">
      {children}
    </label>
  );
}

const INPUT_BASE =
  "block w-full rounded-control border-2 border-transparent bg-sunken px-4 text-content transition-colors placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-faint hover:border-line-strong focus:border-primary-ink focus:bg-surface focus:outline-none disabled:opacity-60";

/** 16px text: anything smaller makes iOS zoom the page when the field is focused. */
export const inputClass = `${INPUT_BASE} min-h-[56px] text-[17px] font-semibold`;

/** For the one number a screen is about. */
export const bigInputClass = `${INPUT_BASE} digits min-h-[72px] text-[40px] leading-none`;

/** One choice out of a few, all visible. Radios underneath, so arrow keys just work. */
export function Segmented<T extends string>({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const index = options.findIndex((option) => option.value === value);

  return (
    <fieldset className="rounded-[18px] bg-sunken p-1">
      <legend className="sr-only">{label}</legend>
      <div className="relative flex">
        {/* One indicator that slides, so the change reads as a move rather than a swap. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 rounded-[14px] bg-selected shadow-sm transition-transform duration-300 ease-out"
          style={{ width: `${100 / options.length}%`, transform: `translateX(${index * 100}%)` }}
        />
        {options.map((option) => (
          <label key={option.value} className="relative flex-1 cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-[44px] items-center justify-center rounded-[14px] px-2 text-center text-[15px] font-semibold text-muted transition-colors hover:text-content peer-checked:text-content peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary-ink">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Skeleton({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-card bg-sunken ${className}`}
    />
  );
}
