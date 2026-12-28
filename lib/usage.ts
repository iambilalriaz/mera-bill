import { format, isSameMonth } from "date-fns";
import { parseBillDate, parseHistoryMonth } from "./billDate";
import { lastBillTotal } from "./billEstimate";
import type { UtilityBillData } from "./providers/types";

export type UsagePoint = {
  key: string;
  /** Short enough to sit under a bar. */
  label: string;
  name: string;
  /** `name` for a narrow table column. */
  shortName: string;
  units: number;
  amount: number | null;
  paid?: number;
};

/** The bill's own charges, without arrears carried over from earlier months. */
function latestAmount(bill: UtilityBillData): number | null {
  const current = bill.chargesBreakdown.find((l) => l.label.toLowerCase() === "current bill");
  return current?.amount ?? lastBillTotal(bill.chargesBreakdown);
}

/** The billed months oldest first, ending with the bill on screen. */
export function buildUsage(bill: UtilityBillData): UsagePoint[] {
  const rows = bill.billHistory.map((entry) => ({ entry, date: parseHistoryMonth(entry.month) }));

  // With an unreadable label there is no order to work out, so the portal's stands.
  if (rows.every((row) => row.date)) {
    rows.sort((a, b) => a.date!.getTime() - b.date!.getTime());
  }

  const points: UsagePoint[] = rows.map(({ entry, date }, index) => ({
    key: `${index}-${entry.month}`,
    label: date ? format(date, "MMM") : entry.month,
    name: date ? format(date, "MMMM yyyy") : entry.month,
    shortName: date ? format(date, "MMM yyyy") : entry.month,
    units: entry.units,
    amount: entry.billedAmount,
    paid: entry.paidAmount,
  }));

  // The history panel may or may not already include the current bill.
  const newest = rows[rows.length - 1];
  const readingDate = parseBillDate(bill.readingDate);
  const alreadyListed =
    newest &&
    (newest.entry.units === bill.billedUnits ||
      (newest.date && readingDate && isSameMonth(newest.date, readingDate)));

  if (!alreadyListed) {
    points.push({
      key: "latest",
      label: "Now",
      name: "Latest bill",
      shortName: "Latest",
      units: bill.billedUnits,
      amount: latestAmount(bill),
    });
  }
  return points;
}

export type UsageStats = {
  averageUnits: number;
  highest: UsagePoint;
  /** Rupees per unit across every month that has both figures. */
  costPerUnit: number | null;
  /** Latest month against the average of the others, as a fraction. */
  latestVsAverage: number | null;
};

export function usageStats(points: UsagePoint[]): UsageStats | null {
  if (points.length === 0) return null;

  const average = (list: UsagePoint[]) => list.reduce((sum, p) => sum + p.units, 0) / list.length;
  const priced = points.filter((p) => p.units > 0 && p.amount !== null && p.amount > 0);
  const pricedUnits = priced.reduce((sum, p) => sum + p.units, 0);
  const others = points.slice(0, -1);
  const otherAverage = others.length > 0 ? average(others) : 0;

  return {
    averageUnits: average(points),
    highest: points.reduce((top, p) => (p.units > top.units ? p : top)),
    costPerUnit:
      pricedUnits > 0 ? priced.reduce((sum, p) => sum + (p.amount ?? 0), 0) / pricedUnits : null,
    latestVsAverage: otherAverage > 0 ? points[points.length - 1].units / otherAverage - 1 : null,
  };
}

/** The top of an axis for `max`: the next round number up, so ticks read cleanly. */
export function axisTop(max: number): number {
  if (max <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(max));
  return ([1, 2, 4, 5, 6, 8, 10].find((step) => max <= step * magnitude) ?? 10) * magnitude;
}
