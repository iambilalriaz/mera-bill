"use client";

import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CalendarClock,
  Copy,
  Fuel,
  Gauge,
  Hash,
  History,
  Landmark,
  Plug,
  Receipt,
  TrendingUp,
  Tv,
  User,
  Wallet,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { format } from "date-fns";
import { parseBillDate } from "@/lib/billDate";
import { formatLabel, formatName, formatNumber, formatUnits } from "@/lib/format";
import { discoLabel } from "@/lib/providers/discos";
import type { BillChargeLine, UtilityBillData } from "@/lib/providers/types";
import { CountUp } from "../CountUp";
import { MeterRegister } from "../MeterRegister";
import { copyText } from "../toast";
import { Card, IconButton, Meter, Money, SectionTitle, Tile } from "../ui";

export function BillTab({ bill }: { bill: UtilityBillData }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <Card tone="secondary" order={1} wide>
        <p className="font-semibold">Units used</p>
        <p className="digits mt-1.5 text-[84px] leading-[0.82]">
          <CountUp value={bill.billedUnits} format={formatNumber} />
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <MeterRegister value={bill.previousReading} />
          <ArrowRight className="h-5 w-5" aria-label="to" />
          <MeterRegister value={bill.presentReading} />
        </div>
      </Card>
      <DateTile icon={CalendarClock} tone="accent" order={2} label="Pay by" date={bill.dueDate} />
      <DateTile
        icon={CalendarCheck}
        tone="surface"
        order={3}
        label="Meter read on"
        date={bill.readingDate}
      />

      <Charges lines={bill.chargesBreakdown} />

      <SectionTitle>Connection</SectionTitle>
      <Tile
        text
        wide
        icon={Hash}
        label="Reference number"
        value={<span className="tabular-nums">{bill.referenceNo}</span>}
        action={
          <IconButton
            label="Copy the reference number"
            icon={Copy}
            onClick={() => void copyText(bill.referenceNo, "Reference number copied")}
          />
        }
      />
      <Tile text wide icon={User} label="Registered to" value={formatName(bill.consumerName)} />
      <Tile text icon={Gauge} label="Meter number" value={bill.meterNo} />
      <Tile
        text
        icon={Building2}
        wide={bill.sanctionedLoad === undefined}
        label="Company"
        value={discoLabel(bill.providerCode)}
      />
      {bill.sanctionedLoad !== undefined && (
        <Tile
          text
          wide
          icon={Plug}
          label="Sanctioned load"
          value={`${formatUnits(bill.sanctionedLoad)} kW`}
        />
      )}
    </div>
  );
}

function DateTile({
  icon,
  tone,
  order,
  label,
  date,
}: {
  icon: LucideIcon;
  tone: "accent" | "surface";
  order: number;
  label: string;
  date?: string;
}) {
  const parsed = parseBillDate(date);

  return (
    <Tile
      icon={icon}
      tone={tone}
      order={order}
      label={label}
      text={!parsed}
      value={parsed ? <span className="text-[56px]">{format(parsed, "d")}</span> : (date ?? "–")}
      note={parsed ? format(parsed, "MMMM yyyy") : undefined}
    />
  );
}

/** The portal's wording varies between companies, so icons go by what a label mentions. */
const CHARGE_ICONS: [RegExp, LucideIcon][] = [
  [/arrear|previous|defer/i, History],
  [/tax|gst|duty|levy/i, Landmark],
  [/fuel|fpa|fca|qta/i, Fuel],
  [/\btv\b/i, Tv],
  [/surcharge|adjust/i, TrendingUp],
  [/fixed|\brent\b/i, Gauge],
  [/bill|total|payable/i, Receipt],
  [/elec|energy|unit|cost/i, Zap],
];

const iconFor = (label: string) =>
  CHARGE_ICONS.find(([pattern]) => pattern.test(label))?.[1] ?? Wallet;

const isGrandTotal = (line: BillChargeLine) => /grand total/i.test(line.label);

function Charges({ lines }: { lines: BillChargeLine[] }) {
  if (lines.length === 0) return null;

  const total = lines.find(isGrandTotal);
  const charged = lines.filter((line) => line !== total && line.amount !== 0);
  const nothing = lines.filter((line) => line !== total && line.amount === 0);

  return (
    <>
      <SectionTitle>What you are paying for</SectionTitle>
      {charged.map((line, index) => (
        <Tile
          key={`${index}-${line.label}`}
          icon={iconFor(line.label)}
          order={index}
          // An odd one out takes the whole row instead of leaving a hole beside it.
          wide={index === charged.length - 1 && charged.length % 2 === 1}
          label={formatLabel(line.label)}
          value={<Money>{formatNumber(line.amount)}</Money>}
        >
          {line.percent !== undefined && (
            <div className="mt-3">
              <Meter
                fraction={line.percent / 100}
                fill="bg-primary-ink"
                track="bg-primary-soft"
                order={index}
              />
              <p className="mt-1.5 text-sm text-faint">{formatUnits(line.percent)}% of the bill</p>
            </div>
          )}
        </Tile>
      ))}
      {total && (
        <div className="col-span-full">
          <Card tone="ink">
            <div className="flex items-end justify-between gap-4">
              <p className="font-semibold">
                {formatLabel(total.label)}
                {nothing.length > 0 && (
                  <span className="mt-1 block max-w-[24ch] text-sm font-normal opacity-75">
                    Nothing for {nothing.map((line) => formatLabel(line.label)).join(", ")}
                  </span>
                )}
              </p>
              <p className="digits text-[52px] leading-[0.85] text-accent">
                <Money>{formatNumber(total.amount)}</Money>
              </p>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
