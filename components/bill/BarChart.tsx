"use client";

import { useState } from "react";
import { formatCompact, formatNumber, formatRupees, plural } from "@/lib/format";
import { axisTop } from "@/lib/usage";
import { CountUp } from "../CountUp";
import { Money } from "../ui";

export type Bar = { key: string; label: string; name: string; value: number };

const PLOT_HEIGHT = 200;

/**
 * One value per month. The chosen month is spelled out above the plot rather than in a
 * floating tooltip: it works by touch, and a thumb never covers the number.
 *
 * Plain elements rather than a chart library, which would weigh more than the screen.
 */
export function BarChart({
  bars,
  unit,
  reference,
}: {
  bars: Bar[];
  unit: "units" | "rupees";
  /** A threshold worth reading the bars against. */
  reference?: { value: number; label: string };
}) {
  const [selected, setSelected] = useState(bars.length - 1);
  const [hovered, setHovered] = useState<number | null>(null);
  if (bars.length === 0) return <p className="text-muted">Nothing to show yet.</p>;

  const active = Math.min(hovered ?? selected, bars.length - 1);
  const top = axisTop(Math.max(...bars.map((bar) => bar.value), reference?.value ?? 0));
  const describe = (value: number) =>
    unit === "units" ? plural(value, "unit") : formatRupees(value);
  const height = (value: number) => `${(Math.max(value, 0) / top) * 100}%`;

  return (
    <figure>
      <figcaption className="mb-5">
        <span className="digits block text-[56px] leading-[0.85]">
          {unit === "units" ? (
            <CountUp value={bars[active].value} format={formatNumber} duration={350} />
          ) : (
            <Money>
              <CountUp value={bars[active].value} format={formatNumber} duration={350} />
            </Money>
          )}
        </span>
        <span className="mt-1.5 block font-semibold text-muted">
          {bars[active].name}
          {unit === "units" ? ", in units" : ""}
        </span>
      </figcaption>

      <div className="flex">
        <div
          aria-hidden="true"
          className="relative w-10 shrink-0 text-[13px] tabular-nums text-faint"
          style={{ height: PLOT_HEIGHT }}
        >
          {[1, 0.5, 0].map((step) => (
            <span
              key={step}
              className="absolute left-0 translate-y-1/2"
              style={{ bottom: `${step * 100}%` }}
            >
              {formatCompact(top * step)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0"
            style={{ height: PLOT_HEIGHT }}
          >
            {[1, 0.5, 0].map((step) => (
              <span
                key={step}
                className="absolute inset-x-0 border-t border-line"
                style={{ bottom: `${step * 100}%` }}
              />
            ))}
          </div>

          <div className="relative flex" onPointerLeave={() => setHovered(null)}>
            {bars.map((bar, index) => (
              <button
                key={bar.key}
                type="button"
                aria-label={`${bar.name}: ${describe(bar.value)}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                onFocus={() => setSelected(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(index)}
                className="min-w-0 flex-1 rounded-sm"
              >
                <span
                  className="flex items-end justify-center px-px"
                  style={{ height: PLOT_HEIGHT }}
                >
                  <span
                    className={`w-full max-w-[24px] origin-bottom animate-grow rounded-t-md transition-colors duration-200 ${index === active ? "bg-primary-ink" : "bg-primary-rest"}`}
                    style={{ height: height(bar.value), animationDelay: `${index * 35}ms` }}
                  />
                </span>
                <span
                  className={`mt-1.5 block text-center text-[13px] ${
                    index === active ? "font-semibold text-content" : "text-faint"
                  } ${(bars.length - 1 - index) % 2 === 1 && index !== active ? "max-sm:invisible" : ""}`}
                >
                  {bar.label}
                </span>
              </button>
            ))}
          </div>

          {reference && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0"
              style={{ height: PLOT_HEIGHT }}
            >
              <span
                className="absolute inset-x-0 border-t-[1.5px] border-dashed border-muted"
                style={{ bottom: height(reference.value) }}
              />
            </span>
          )}
        </div>
      </div>

      {reference && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted">
          <span aria-hidden="true" className="w-5 border-t-[1.5px] border-dashed border-muted" />
          {reference.label}
        </p>
      )}
    </figure>
  );
}
