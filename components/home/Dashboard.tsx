"use client";

import { ArrowUpRight, Calculator, ChartColumn, Coins, Flame, Gauge, Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { BILLING_CYCLE_DAYS } from "@/lib/consumption";
import { formatNumber, formatUnits, plural } from "@/lib/format";
import type { SavedMeter } from "@/lib/meters";
import { monthStatus } from "@/lib/month";
import type { UtilityBillData } from "@/lib/providers/types";
import { billHref } from "@/lib/routes";
import { buildUsage, usageStats, type UsagePoint, type UsageStats } from "@/lib/usage";
import { BillFace } from "../BillFace";
import { CountUp } from "../CountUp";
import { EstimateRange } from "../EstimateBreakdown";
import { MeterRegister } from "../MeterRegister";
import { Meter, Money, Tile, cardClass } from "../ui";

function greeting(hour = new Date().getHours()): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

const meterId = (meter: SavedMeter) => `${meter.providerCode}:${meter.referenceNo}`;

export function Dashboard({ meters }: { meters: SavedMeter[] }) {
  const [active, setActive] = useState(0);
  const meter = meters[Math.min(active, meters.length - 1)];

  return (
    <main className="mx-auto max-w-6xl px-4 pb-6 pt-1 sm:px-6">
      <h1 className="rise display mb-4 text-[42px] sm:text-[56px]">{greeting()}</h1>
      {/* On a wide screen the figures sit under the bill, beside the two taller cards. */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-5">
        <div className="min-w-0 space-y-5 pb-1">
          <BillCarousel meters={meters} active={active} onActive={setActive} />
          <QuickActions meter={meter} />
        </div>
        {/* Keyed by meter, so its cards arrive afresh when the user swipes to another. */}
        <Highlights key={meterId(meter)} meter={meter} />
      </div>
    </main>
  );
}

function BillCarousel({
  meters,
  active,
  onActive,
}: {
  meters: SavedMeter[];
  active: number;
  onActive: (index: number) => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const many = meters.length > 1;

  function onScroll() {
    const list = listRef.current;
    if (!list) return;
    const step = (list.scrollWidth - list.clientWidth) / (meters.length - 1);
    const index = Math.round(list.scrollLeft / step);
    if (index !== active) onActive(index);
  }

  return (
    <div className="rise">
      <ul
        ref={listRef}
        onScroll={many ? onScroll : undefined}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:mx-0 sm:px-0"
      >
        {meters.map((meter) => (
          <li
            key={meterId(meter)}
            className={`shrink-0 snap-center ${many ? "w-[90%]" : "w-full"}`}
          >
            <Link
              href={billHref(meter.providerCode, meter.referenceNo)}
              className={`press block h-full ${cardClass("primary")}`}
            >
              <BillFace meter={meter} />
            </Link>
          </li>
        ))}
      </ul>
      {many && (
        <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
          {meters.map((meter, index) => (
            <span
              key={meterId(meter)}
              className={`h-2 rounded-full transition-all duration-300 ${index === active ? "w-6 bg-primary-ink" : "w-2 bg-line-strong"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function QuickActions({ meter }: { meter: SavedMeter }) {
  const { providerCode, referenceNo } = meter;

  return (
    <ul className="grid grid-cols-4 gap-2">
      <Action href={billHref(providerCode, referenceNo, "month")} icon={Gauge} order={1}>
        Read meter
      </Action>
      <Action href={billHref(providerCode, referenceNo, "usage")} icon={ChartColumn} order={2}>
        Usage
      </Action>
      <Action href="/calculator" icon={Calculator} order={3}>
        Calculator
      </Action>
      <Action href="/add" icon={Plus} order={4}>
        Add meter
      </Action>
    </ul>
  );
}

function Action({
  href,
  icon: Icon,
  order,
  children,
}: {
  href: string;
  icon: LucideIcon;
  order: number;
  children: React.ReactNode;
}) {
  return (
    <li className="rise" style={{ "--i": order } as React.CSSProperties}>
      <Link
        href={href}
        className="press flex flex-col items-center gap-2 rounded-control py-1 text-center text-sm font-semibold"
      >
        <span className="flex h-[62px] w-[62px] items-center justify-center rounded-[22px] bg-surface text-primary-ink shadow-card">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        {children}
      </Link>
    </li>
  );
}

function Highlights({ meter }: { meter: SavedMeter }) {
  const { bill } = meter;

  const points = useMemo(() => (bill ? buildUsage(bill) : []), [bill]);
  const stats = useMemo(() => usageStats(points), [points]);

  if (!bill) {
    return (
      <div className={`rise ${cardClass("surface")}`}>
        <h2 className="display text-[28px]">One step left</h2>
        <p className="mt-2 text-muted">
          Open the bill once, and your usage, costs and forecast appear here.
        </p>
      </div>
    );
  }
  return (
    <>
      <div className="min-w-0 space-y-4 lg:row-span-2">
        <ThisMonth meter={meter} bill={bill} />
        {stats && <Trend meter={meter} points={points} stats={stats} />}
      </div>
      {stats && <Figures stats={stats} />}
    </>
  );
}

function CardLink({
  href,
  tone,
  order,
  children,
}: {
  href: string;
  tone: "surface" | "secondary";
  order: number;
  children: React.ReactNode;
}) {
  return (
    <div className="rise" style={{ "--i": order } as React.CSSProperties}>
      <Link href={href} className={`press block ${cardClass(tone)}`}>
        <ArrowUpRight className="absolute right-5 top-5 h-6 w-6 opacity-75" aria-hidden="true" />
        {children}
      </Link>
    </div>
  );
}

function ThisMonth({ meter, bill }: { meter: SavedMeter; bill: UtilityBillData }) {
  const href = billHref(meter.providerCode, meter.referenceNo, "month");
  const latest = meter.readings?.[0];

  if (!latest) {
    return (
      <CardLink href={href} tone="secondary" order={2}>
        <h2 className="display pr-8 text-[32px]">How is this month going?</h2>
        <p className="mb-5 mt-1.5 opacity-75">Read your meter to see the bill coming.</p>
        <MeterRegister value={bill.presentReading} size="large" />
        <p className="mt-2.5 text-[15px] opacity-75">Where your last bill left off</p>
      </CardLink>
    );
  }

  const { used, soFar, projected } = monthStatus(bill, latest);
  const estimate = projected ?? soFar;

  return (
    <CardLink href={href} tone="secondary" order={2}>
      <h2 className="mb-1.5 pr-8 font-semibold">
        {projected ? "Next bill, at this pace" : "Used so far would cost"}
      </h2>
      {estimate ? (
        <EstimateRange estimate={estimate} />
      ) : (
        <p className="display text-[40px]">Nothing used yet</p>
      )}
      <div className="mt-6">
        <Meter
          fraction={(used.daysElapsed ?? 0) / BILLING_CYCLE_DAYS}
          fill="bg-secondary-on"
          track="bg-black/15"
        />
      </div>
      <p className="mt-2.5 flex justify-between gap-3 text-[15px] font-semibold">
        <span>{plural(used.unitsConsumed, "unit")} used</span>
        {used.daysElapsed !== null && (
          <span>
            Day {used.daysElapsed} of {BILLING_CYCLE_DAYS}
          </span>
        )}
      </p>
    </CardLink>
  );
}

function Trend({
  meter,
  points,
  stats,
}: {
  meter: SavedMeter;
  points: UsagePoint[];
  stats: UsageStats;
}) {
  const top = Math.max(1, stats.highest.units);
  const change = Math.round((stats.latestVsAverage ?? 0) * 100);

  return (
    <CardLink
      href={billHref(meter.providerCode, meter.referenceNo, "usage")}
      tone="surface"
      order={3}
    >
      <h2 className="font-semibold text-muted">Average month</h2>
      <p className="digits mt-1.5 text-[64px] leading-[0.85]">
        <CountUp value={Math.round(stats.averageUnits)} format={formatNumber} />
        <span className="ml-2 font-sans text-lg font-semibold text-muted">units</span>
      </p>
      {change !== 0 && (
        <p className="mt-3 text-[15px] text-muted">
          Latest bill is{" "}
          <strong className="text-content">
            {Math.abs(change)}% {change > 0 ? "above" : "below"}
          </strong>{" "}
          your usual.
        </p>
      )}
      <div aria-hidden="true" className="mt-5 flex h-28 items-end gap-1.5">
        {points.map((point, index) => (
          <span
            key={point.key}
            className={`flex-1 origin-bottom animate-grow rounded-md ${index === points.length - 1 ? "bg-primary-ink" : "bg-primary-rest"}`}
            style={{
              height: `${Math.max(4, (point.units / top) * 100)}%`,
              animationDelay: `${200 + index * 35}ms`,
            }}
          />
        ))}
      </div>
    </CardLink>
  );
}

function Figures({ stats }: { stats: UsageStats }) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-4">
      {stats.costPerUnit !== null && (
        <Tile
          icon={Coins}
          tone="accent"
          order={4}
          label="Each unit costs"
          value={<Money>{formatUnits(stats.costPerUnit)}</Money>}
          note="taxes included"
        />
      )}
      <Tile
        icon={Flame}
        tone="ink"
        order={5}
        wide={stats.costPerUnit === null}
        label="Highest month"
        value={formatUnits(stats.highest.units)}
        note={`units, ${stats.highest.name}`}
      />
    </div>
  );
}
