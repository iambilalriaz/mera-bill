"use client";

import { Activity, CalendarDays, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { formatBillDate, formatTimestamp } from "@/lib/billDate";
import { BILLING_CYCLE_DAYS } from "@/lib/consumption";
import { formatNumber, formatUnits, plural } from "@/lib/format";
import { addReading, removeReading, type SavedMeter } from "@/lib/meters";
import { monthStatus } from "@/lib/month";
import type { UtilityBillData } from "@/lib/providers/types";
import { CountUp } from "../CountUp";
import { BandNotice, EstimateRange, EstimateSource, EstimateTiles } from "../EstimateBreakdown";
import { MeterRegister } from "../MeterRegister";
import { Alert, Button, Card, IconButton, Meter, SectionTitle, Tile } from "../ui";
import { ReadingForm } from "./ReadingForm";

/** What has been used since the bill, and where the month is heading. */
export function MonthTab({ bill, meter }: { bill: UtilityBillData; meter: SavedMeter }) {
  const readings = meter.readings ?? [];
  const latest = readings[0];
  const [editing, setEditing] = useState(false);

  if (!latest || editing) {
    return (
      <div className="mx-auto max-w-lg">
        <Card order={1}>
          <h2 className="display text-[36px]">What does your meter say?</h2>
          <p className="mb-2.5 mt-3 text-muted">On your bill, {formatBillDate(bill.readingDate)}</p>
          <MeterRegister value={bill.presentReading} size="large" />
          <div className="mt-6">
            <ReadingForm
              previousReading={bill.presentReading}
              onSave={(value) => {
                addReading(meter, value);
                setEditing(false);
              }}
              onCancel={latest ? () => setEditing(false) : undefined}
            />
          </div>
        </Card>
      </div>
    );
  }

  const { used, soFar, projected } = monthStatus(bill, latest);
  const headline = projected ?? soFar;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {used.warning && (
        <div className="col-span-full">
          <Alert tone="warning" title={used.warning.title}>
            {used.warning.detail}
          </Alert>
        </div>
      )}

      <Card tone="secondary" order={1} wide>
        <p className="font-semibold">Used since your bill</p>
        <p className="digits mt-1.5 text-[96px] leading-[0.82]">
          <CountUp value={used.unitsConsumed} format={formatNumber} />
          <span className="ml-2 font-sans text-xl font-semibold">units</span>
        </p>
        <div className="mt-6">
          <Meter
            fraction={(used.daysElapsed ?? 0) / BILLING_CYCLE_DAYS}
            fill="bg-secondary-on"
            track="bg-black/15"
          />
        </div>
        <p className="mt-2.5 text-[15px] font-semibold">
          {used.daysElapsed === null
            ? "The date on your bill could not be read"
            : `Day ${used.daysElapsed} of about ${BILLING_CYCLE_DAYS}`}
        </p>
      </Card>

      {headline && (
        <Card tone="ink" order={2} wide>
          <p className="mb-2 font-semibold">
            {projected ? "Next bill, at this pace" : "Used so far would cost"}
          </p>
          <EstimateRange estimate={headline} />
          <p className="mt-4 opacity-75">
            {projected
              ? `About ${plural(projected.units, "unit")} by day ${BILLING_CYCLE_DAYS}.`
              : `For ${plural(headline.units, "unit")}.`}
          </p>
        </Card>
      )}

      {soFar?.next && (
        <Card tone="accent" order={3} wide>
          <BandNotice estimate={soFar} />
        </Card>
      )}
      <Tile
        icon={Activity}
        order={4}
        label="Every day"
        value={used.unitsPerDay === null ? "–" : formatUnits(used.unitsPerDay)}
        note={used.unitsPerDay === null ? "needs a full day" : "units on average"}
      />
      <Tile
        icon={CalendarDays}
        order={5}
        label="Counting for"
        value={used.daysElapsed === null ? "–" : formatNumber(used.daysElapsed)}
        note={`days, from ${formatBillDate(bill.readingDate)}`}
      />

      {headline && (
        <>
          <SectionTitle>What makes up the estimate</SectionTitle>
          <EstimateTiles estimate={headline} />
          <EstimateSource estimate={headline} />
        </>
      )}

      <div className="col-span-full mt-4 flex items-center justify-between gap-3">
        <h2 className="display text-[28px]">Your readings</h2>
        <Button icon={Plus} onClick={() => setEditing(true)}>
          New
        </Button>
      </div>
      {readings.map((reading, index) => (
        <Card key={reading.takenAt} order={index} wide>
          <div className="flex items-center justify-between gap-3">
            <div>
              <MeterRegister value={reading.value} />
              <p className="mt-2 text-sm text-muted">{formatTimestamp(reading.takenAt)}</p>
            </div>
            <IconButton
              label={`Delete the reading ${formatUnits(reading.value)}`}
              icon={Trash2}
              onClick={() => removeReading(meter, reading.takenAt)}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}
