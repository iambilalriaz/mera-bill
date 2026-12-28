/** One spelling for every figure. The locale is pinned so server and browser agree. */
export const formatNumber = (value: number, digits = 0) =>
  value.toLocaleString("en-US", { maximumFractionDigits: digits });

/** Joined by a no-break space, so an amount never splits across two lines. */
export const formatRupees = (value: number) =>
  `${value < 0 ? "−" : ""}Rs\u00a0${formatNumber(Math.abs(value))}`;

/** Tariff rates are quoted to the paisa. */
export const formatRate = (value: number) =>
  `Rs\u00a0${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatUnits = (value: number) => formatNumber(value, 1);

/** 12,000 → "12K", for axis ticks where space is short. */
export const formatCompact = (value: number) =>
  value < 10_000 ? formatNumber(value) : `${formatNumber(value / 1000, 1)}K`;

export function plural(count: number, noun: string): string {
  return `${formatNumber(count, 1)} ${noun}${count === 1 ? "" : "s"}`;
}

const isShouting = (text: string) => text === text.toUpperCase() && /[A-Z]{4}/.test(text);

/** The portal prints names in capitals: "MUHAMMAD ALI" → "Muhammad Ali". */
export function formatName(name: string): string {
  return isShouting(name)
    ? name.toLowerCase().replace(/(^|[\s./-])[a-z]/g, (match) => match.toUpperCase())
    : name;
}

/** "GRAND TOTAL" → "Grand total". Short codes such as "FPA" are left alone. */
export function formatLabel(label: string): string {
  return isShouting(label) ? label[0] + label.slice(1).toLowerCase() : label;
}
