"use client";

import { useState } from "react";
import {
  DEFAULT_SANCTIONED_LOAD_KW,
  PROTECTED_LIMIT,
  estimateUnits,
  type ConsumerCategory,
} from "@/lib/billEstimate";
import { formatRate, formatRupees } from "@/lib/format";
import { getCategory, getSchedule, type TariffCategory, type TariffSlab } from "@/lib/tariffs";
import { Bolt } from "../Bolt";
import { BandNotice, EstimateRange, EstimateSource, EstimateTiles } from "../EstimateBreakdown";
import { Page } from "../Page";
import { Card, Label, Segmented, inputClass } from "../ui";

const CATEGORIES = [
  { value: "protected", label: "Protected" },
  { value: "unprotected", label: "Unprotected" },
] as const;

const SLIDER_MAX = 1000;
const PRESETS = [100, 200, 300, 500, 700];
/** Quick enough to keep up with the slider. */
const FOLLOW_MS = 250;

export function CalculatorScreen() {
  const [units, setUnits] = useState("250");
  const [loadKw, setLoadKw] = useState(String(DEFAULT_SANCTIONED_LOAD_KW));
  const [category, setCategory] = useState<ConsumerCategory>("unprotected");

  const amount = Number(units);
  const estimate = estimateUnits({ units: amount, category, loadKw: Number(loadKw) });
  const leftProtected = category === "protected" && estimate?.category === "unprotected";
  const rates = getCategory(getSchedule(), estimate?.category ?? category);
  const onSlider = Math.min(Math.max(amount || 0, 0), SLIDER_MAX);

  return (
    <Page title="What will it cost?">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <div className="space-y-4">
          <Card tone="primary" order={1}>
            <Bolt className="absolute -right-6 -top-10 h-72 text-primary-bright" />
            <div className="relative">
              <label htmlFor="units" className="font-semibold">
                Units in a month
              </label>
              <input
                id="units"
                type="number"
                inputMode="numeric"
                min={0}
                value={units}
                onChange={(event) => setUnits(event.target.value)}
                className="digits mt-1 block w-full rounded-control bg-transparent text-[104px] leading-[0.95] outline-offset-4"
              />
              <input
                type="range"
                aria-label="Units in a month"
                min={0}
                max={SLIDER_MAX}
                step={1}
                value={onSlider}
                onChange={(event) => setUnits(event.target.value)}
                className="slider mt-2"
                style={{ "--at": `${(onSlider / SLIDER_MAX) * 100}%` } as React.CSSProperties}
              />
              <div className="mt-3 flex gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={amount === preset}
                    onClick={() => setUnits(String(preset))}
                    className="press min-h-[44px] flex-1 rounded-full bg-white/15 text-[15px] font-bold tabular-nums transition-colors hover:bg-white/25 aria-pressed:bg-accent aria-pressed:text-accent-on"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card order={2}>
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-[15px] font-semibold">Your rates</p>
                <Segmented
                  name="category"
                  label="Your rates"
                  value={category}
                  options={CATEGORIES}
                  onChange={setCategory}
                />
                <p className="mt-2 text-sm text-faint">
                  Protected means {PROTECTED_LIMIT} units or fewer in each of the last six months.
                </p>
              </div>
              <div>
                <Label htmlFor="load">Sanctioned load, in kW</Label>
                <input
                  id="load"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={loadKw}
                  onChange={(event) => setLoadKw(event.target.value)}
                  className={inputClass}
                />
                <p className="mt-2 text-sm text-faint">Printed on your bill as “San Load”.</p>
              </div>
            </div>
          </Card>
        </div>

        {estimate ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Card tone="ink" order={2} wide>
              <p className="mb-2 font-semibold">Your bill, about</p>
              <EstimateRange estimate={estimate} duration={FOLLOW_MS} />
              {leftProtected && (
                <p className="mt-4 font-semibold text-accent">
                  Over {PROTECTED_LIMIT} units, protected homes pay the unprotected rates.
                </p>
              )}
            </Card>
            {estimate.next && (
              <Card tone="accent" order={3} wide>
                <BandNotice estimate={estimate} />
              </Card>
            )}
            <EstimateTiles estimate={estimate} />
            <EstimateSource estimate={estimate} />
          </div>
        ) : (
          <Card order={2}>
            <p className="text-muted">Choose how many units to see the bill.</p>
          </Card>
        )}
      </div>

      {rates && (
        <div className="mt-4 lg:mt-6">
          <Card order={4}>
            <RateSteps rates={rates} current={estimate?.slab} />
          </Card>
        </div>
      )}
    </Page>
  );
}

/** The slabs as a staircase, because climbing them is what makes a bill jump. */
function RateSteps({ rates, current }: { rates: TariffCategory; current?: TariffSlab }) {
  const top = Math.max(...rates.slabs.map((slab) => slab.rate));

  return (
    <>
      <h2 className="display text-[32px]">{rates.label} slabs</h2>
      <p className="mt-1.5 text-muted">
        {rates.billing === "flat"
          ? "Every unit is charged at the rate of the slab your total lands in."
          : "Each slab charges only the units inside it."}
      </p>
      <ul className="no-scrollbar -mx-5 mt-5 flex items-end gap-2 overflow-x-auto px-5">
        {rates.slabs.map((slab, index) => (
          <li
            key={slab.from}
            aria-current={slab === current || undefined}
            className="min-w-[76px] flex-1 text-center"
          >
            <p className="mb-2 text-[13px] text-faint">
              {formatRupees(slab.fixedChargePerKw)}
              <span className="block">per kW</span>
            </p>
            <div
              className={`flex origin-bottom animate-grow items-start justify-center rounded-[18px] pt-3 transition-colors duration-300 ${slab === current ? "bg-primary text-white" : "bg-primary-soft text-primary-ink"}`}
              style={{
                height: 72 + (slab.rate / top) * 110,
                animationDelay: `${200 + index * 60}ms`,
              }}
            >
              <span className="digits text-[28px] leading-none" title={formatRate(slab.rate)}>
                {slab.rate.toFixed(2)}
              </span>
            </div>
            <p
              className={`mt-2 whitespace-nowrap text-sm font-semibold tabular-nums ${slab === current ? "" : "text-muted"}`}
            >
              {slab.to === null ? `${slab.from}+` : `${slab.from}–${slab.to}`}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-faint">
        Rupees per unit inside each step, the monthly fixed charge above it, units below it. Before
        taxes.
      </p>
    </>
  );
}
