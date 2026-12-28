import { differenceInCalendarDays, format } from "date-fns";
import { parseBillDate } from "./billDate";
import { plural } from "./format";

export type DueStatus = {
  label: string;
  /** Negative once the date has gone by. */
  daysLeft: number;
  /** How much of the time between the reading and the due date is left, 0 to 1. */
  fraction: number;
  day: string;
  month: string;
};

/**
 * Where a bill stands against its due date; null when the date cannot be read. The
 * portal does not say whether the latest bill was paid, so a past date is stated as a
 * fact rather than called overdue.
 */
export function dueStatus(
  bill: { dueDate?: string; readingDate: string },
  now: Date = new Date(),
): DueStatus | null {
  const due = parseBillDate(bill.dueDate);
  if (!due) return null;

  const reading = parseBillDate(bill.readingDate);
  const daysLeft = differenceInCalendarDays(due, now);
  const window = reading ? Math.max(1, differenceInCalendarDays(due, reading)) : 30;

  return {
    label: labelFor(daysLeft, due),
    daysLeft,
    fraction: Math.min(1, Math.max(0, daysLeft / window)),
    day: format(due, "d"),
    month: format(due, "MMM"),
  };
}

function labelFor(daysLeft: number, due: Date): string {
  if (daysLeft < 0) return `Was due ${format(due, "d MMM")}`;
  if (daysLeft === 0) return "Due today";
  if (daysLeft === 1) return "Due tomorrow";
  return `Due in ${plural(daysLeft, "day")}`;
}
