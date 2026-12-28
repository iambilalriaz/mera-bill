import { estimateBillForUnits, type BillEstimate } from "./billEstimate";
import { calculateConsumption, projectCycleUnits, type Consumption } from "./consumption";
import type { MeterReading } from "./meters";
import type { UtilityBillData } from "./providers/types";

export type MonthStatus = {
  used: Consumption;
  /** For the units used up to the reading. */
  soFar: BillEstimate | null;
  /** For the whole cycle at the same pace; null when that would be a guess. */
  projected: BillEstimate | null;
};

/** What the newest reading says about the month since `bill`. */
export function monthStatus(bill: UtilityBillData, reading: MeterReading): MonthStatus {
  const used = calculateConsumption(
    bill.presentReading,
    reading.value,
    bill.readingDate,
    // Pace is measured to the day the meter was read, not to today.
    new Date(reading.takenAt),
  );
  const projectedUnits = projectCycleUnits(used);

  return {
    used,
    soFar: estimateBillForUnits(used.unitsConsumed, bill),
    projected: projectedUnits === null ? null : estimateBillForUnits(projectedUnits, bill),
  };
}
