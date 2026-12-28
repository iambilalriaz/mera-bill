"use client";

import {
  Coins,
  Flame,
  Receipt,
  ShieldCheck,
  ShieldOff,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import { PROTECTED_LIMIT, categoriseConsumer } from "@/lib/billEstimate";
import { formatNumber, formatRupees, formatUnits, plural } from "@/lib/format";
import type { UtilityBillData } from "@/lib/providers/types";
import { buildUsage, usageStats, type UsagePoint } from "@/lib/usage";
import { Card, Meter, Money, SectionTitle, Segmented, Tile } from "../ui";
import { BarChart } from "./BarChart";

const MEASURES = [
  { value: "units", label: "Units" },
  { value: "amount", label: "Rupees" },
] as const;

type Measure = (typeof MEASURES)[number]["value"];

export function UsageTab({ bill }: { bill: UtilityBillData }) {
  const [measure, setMeasure] = useState<Measure>("units");
  const points = useMemo(() => buildUsage(bill), [bill]);
  const stats = useMemo(() => usageStats(points), [points]);
  const isProtected = categoriseConsumer(bill.billHistory) === "protected";
  const over = points.filter((point) => point.units > PROTECTED_LIMIT).length;

  if (!stats) return null;
  const change = Math.round((stats.latestVsAverage ?? 0) * 100);

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <div className="col-span-2 lg:row-span-2">
        <Card order={1}>
          <div className="mb-5">
            <Segmented
              name="measure"
              label="Show"
              value={measure}
              options={MEASURES}
              onChange={setMeasure}
            />
          </div>
          <BarChart
            key={measure}
            bars={points
              .filter((point) => measure === "units" || point.amount !== null)
              .map((point) => ({
                key: point.key,
                label: point.label,
                name: point.name,
                value: measure === "units" ? point.units : (point.amount ?? 0),
              }))}
            unit={measure === "units" ? "units" : "rupees"}
            reference={
              measure === "units"
                ? { value: PROTECTED_LIMIT, label: `Protected limit, ${PROTECTED_LIMIT} units` }
                : undefined
            }
          />
        </Card>
      </div>

      <Tile
        icon={change > 0 ? TrendingUp : TrendingDown}
        tone="primary"
        order={2}
        label="Average month"
        value={formatNumber(stats.averageUnits)}
        note={
          change === 0
            ? "units"
            : `Latest is ${Math.abs(change)}% ${change > 0 ? "above" : "below"}`
        }
      />
      <Tile
        icon={Flame}
        tone="secondary"
        order={3}
        label="Highest month"
        value={formatUnits(stats.highest.units)}
        note={stats.highest.name}
      />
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
        icon={Receipt}
        order={5}
        wide={stats.costPerUnit === null}
        label="Latest bill"
        value={formatUnits(bill.billedUnits)}
        note="units"
      />

      <div className="col-span-full">
        <Card tone="ink" order={6}>
          <div className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-accent text-accent-on">
              {isProtected ? (
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              ) : (
                <ShieldOff className="h-6 w-6" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 className="display text-[28px]">
                {isProtected ? "You are on protected rates" : "You are on unprotected rates"}
              </h2>
              <p className="mt-1.5 max-w-prose opacity-75">
                {isProtected
                  ? `No month on this bill went over ${PROTECTED_LIMIT} units, which is what keeps the lower rates. One month above it can end them.`
                  : bill.billHistory.length === 0
                    ? "This bill has no history to judge by, so the higher rates are assumed."
                    : `${plural(over, "month")} went over ${PROTECTED_LIMIT} units. The lower protected rates need six months in a row at or under it.`}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <SectionTitle>Month by month</SectionTitle>
      {[...points].reverse().map((point, index) => (
        <MonthCard
          key={point.key}
          point={point}
          order={Math.min(index, 8)}
          highest={stats.highest}
        />
      ))}
    </div>
  );
}

function MonthCard({
  point,
  highest,
  order,
}: {
  point: UsagePoint;
  highest: UsagePoint;
  order: number;
}) {
  return (
    <Card order={order}>
      <p className="font-semibold text-muted">{point.shortName}</p>
      <p className="digits mb-3 mt-1 text-[44px] leading-[0.9]">
        {formatUnits(point.units)}
        <span className="ml-1.5 font-sans text-[15px] font-semibold text-muted">units</span>
      </p>
      <Meter
        fraction={highest.units > 0 ? point.units / highest.units : 0}
        fill="bg-primary-ink"
        track="bg-primary-soft"
        order={order}
      />
      {point.amount !== null && <p className="mt-3 font-bold">{formatRupees(point.amount)}</p>}
    </Card>
  );
}
