import { Landmark, Plug, Zap } from "lucide-react";
import type { BillEstimate } from "@/lib/billEstimate";
import { formatNumber, formatRate, formatRupees, formatUnits, plural } from "@/lib/format";
import { CountUp } from "./CountUp";
import { Meter, Money, Tile } from "./ui";

export function EstimateRange({
  estimate,
  duration,
}: {
  estimate: BillEstimate;
  /** Shorter where the figure follows a control the user is dragging. */
  duration?: number;
}) {
  return (
    <p className="digits text-[clamp(44px,13vw,60px)] leading-[0.9]">
      <Money>
        <CountUp value={estimate.low} format={formatNumber} duration={duration} />
      </Money>{" "}
      <span className="opacity-60">–</span>{" "}
      <CountUp value={estimate.high} format={formatNumber} duration={duration} />
    </p>
  );
}

/** Three cards for a two-up grid: what the estimate is made of. */
export function EstimateTiles({ estimate }: { estimate: BillEstimate }) {
  return (
    <>
      <Tile
        wide
        icon={Zap}
        order={3}
        label="Electricity"
        value={<Money>{formatNumber(estimate.energyCharge)}</Money>}
        note={plural(estimate.units, "unit")}
      />
      <Tile
        icon={Plug}
        order={4}
        label="Fixed charge"
        value={<Money>{formatNumber(estimate.fixedCharge)}</Money>}
        note={`${formatUnits(estimate.loadKw)} kW load`}
      />
      <Tile
        icon={Landmark}
        order={5}
        label="Taxes, about"
        value={<Money>{formatNumber(estimate.surcharges)}</Money>}
        note="and surcharges"
      />
    </>
  );
}

export function EstimateSource({ estimate }: { estimate: BillEstimate }) {
  return (
    <p className="col-span-full px-1 text-sm text-faint">
      {estimate.categoryLabel} rates from the{" "}
      <a
        href={estimate.source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-content"
      >
        {estimate.source.label}
      </a>
      . Fuel adjustments change monthly, so the real bill can fall outside this range.
    </p>
  );
}

/** How close the next price band is, and what stepping into it does. For a lime card. */
export function BandNotice({ estimate }: { estimate: BillEstimate }) {
  const { slab, next, units } = estimate;
  if (!next || slab.to === null) return null;

  return (
    <>
      <p className="font-semibold">
        {next.unitsLeft === 0 ? "On the edge of the next slab" : "Units left in this slab"}
      </p>
      <p className="digits mt-1.5 text-[84px] leading-[0.82]">
        <CountUp value={next.unitsLeft} format={formatNumber} duration={400} />
      </p>
      <div className="mt-5">
        <Meter
          fraction={(units - slab.from + 1) / (slab.to - slab.from + 1)}
          fill="bg-accent-on"
          track="bg-black/15"
        />
        <p className="mt-1.5 flex justify-between text-sm font-semibold tabular-nums">
          <span>{slab.from}</span>
          <span>{slab.to}</span>
        </p>
      </div>
      <p className="mt-3 text-[15px]">
        {next.repricesAll
          ? `At ${next.from} units ${next.leavesProtected ? "the protected rate ends and " : ""}every unit is charged ${formatRate(next.rate)}, adding about ${formatRupees(Math.round(next.jump / 10) * 10)}.`
          : `Units from ${next.from} are charged ${formatRate(next.rate)} each. The ones before keep their rate.`}
      </p>
    </>
  );
}
