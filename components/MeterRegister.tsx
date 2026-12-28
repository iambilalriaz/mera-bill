"use client";

import { useEffect, useState } from "react";
import { formatUnits } from "@/lib/format";

const WHEEL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const SIZES = {
  small: "h-9 w-[24px] text-2xl",
  large: "h-14 w-10 text-[42px] sm:h-16 sm:w-11 sm:text-5xl",
} as const;

/**
 * A reading set the way the meter on the wall shows it, so the two are easy to compare.
 * The wheels roll to the number, as the real ones do.
 */
export function MeterRegister({
  value,
  size = "small",
}: {
  value: number;
  size?: keyof typeof SIZES;
}) {
  const digits = String(Math.max(0, Math.trunc(value))).padStart(5, "0");
  const [rolled, setRolled] = useState(false);
  useEffect(() => setRolled(true), []);

  return (
    <span className="flex gap-[3px]" role="img" aria-label={formatUnits(value)}>
      {digits.split("").map((digit, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`digits overflow-hidden leading-none rounded-[7px] bg-[#14112b] text-white ${SIZES[size]}`}
        >
          <span
            className="block transition-transform duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{
              transform: `translateY(-${rolled ? Number(digit) * 10 : 0}%)`,
              transitionDelay: `${index * 70}ms`,
            }}
          >
            {WHEEL.map((step) => (
              <span key={step} className={`flex items-center justify-center ${SIZES[size]}`}>
                {step}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
