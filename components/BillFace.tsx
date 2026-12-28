import { lastBillTotal } from "@/lib/billEstimate";
import { dueStatus, type DueStatus } from "@/lib/dueStatus";
import { formatNumber, plural } from "@/lib/format";
import { meterName, type SavedMeter } from "@/lib/meters";
import { discoLabel } from "@/lib/providers/discos";
import { Bolt } from "./Bolt";
import { CountUp } from "./CountUp";
import { Money } from "./ui";

/** The bill at a glance: the same on the home card and at the head of its own screen. */
export function BillFace({ meter, heading = false }: { meter: SavedMeter; heading?: boolean }) {
  const { bill } = meter;
  const total = bill ? lastBillTotal(bill.chargesBreakdown) : null;
  const due = bill ? dueStatus(bill) : null;
  const Name = heading ? "h1" : "p";

  return (
    <>
      <Bolt className="absolute -bottom-12 -right-4 h-64 text-primary-bright" />
      <div className={`relative flex flex-col ${bill || !heading ? "min-h-[220px]" : ""}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Name className="line-clamp-2 text-xl font-bold leading-tight">{meterName(meter)}</Name>
            <p className="mt-1 text-[15px] tabular-nums opacity-75">
              {discoLabel(meter.providerCode)} {meter.referenceNo}
            </p>
          </div>
          {due && <DueRing due={due} />}
        </div>

        <div className={bill || !heading ? "mt-auto pt-6" : ""}>
          {bill ? (
            <>
              <p className="digits text-[clamp(68px,21vw,104px)] leading-[0.85]">
                {total !== null ? (
                  <Money>
                    <CountUp value={total} format={formatNumber} />
                  </Money>
                ) : (
                  <CountUp value={bill.billedUnits} format={formatNumber} />
                )}
              </p>
              <p className="mt-5 flex flex-wrap gap-2 text-[15px] font-semibold">
                {due && (
                  <span className="rounded-full bg-accent px-3 py-1 text-accent-on">
                    {due.label}
                  </span>
                )}
                <span className="rounded-full bg-white/15 px-3 py-1">
                  {plural(bill.billedUnits, "unit")}
                </span>
              </p>
            </>
          ) : heading ? null : (
            <p className="inline-block rounded-full bg-accent px-4 py-2 font-semibold text-accent-on">
              Open to get the bill
            </p>
          )}
        </div>
      </div>
    </>
  );
}

const RADIUS = 34;
const LENGTH = 2 * Math.PI * RADIUS;

/** Days left as a ring that empties. Past the date it simply shows the date. */
function DueRing({ due }: { due: DueStatus }) {
  const upcoming = due.daysLeft >= 0;

  return (
    <div className="relative h-[80px] w-[80px] shrink-0">
      <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="38"
          cy="38"
          r={RADIUS}
          fill="none"
          strokeWidth="6"
          className="stroke-white/20"
        />
        {due.fraction > 0 && (
          <circle
            cx="38"
            cy="38"
            r={RADIUS}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${LENGTH * due.fraction} ${LENGTH}`}
            className="stroke-accent"
          />
        )}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="digits text-[32px] leading-[0.9]">
          {upcoming ? due.daysLeft : due.day}
        </span>
        <span className="text-[13px] font-semibold leading-none opacity-75">
          {upcoming ? (due.daysLeft === 1 ? "day" : "days") : due.month}
        </span>
      </p>
    </div>
  );
}
