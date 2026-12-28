"use client";

import { Camera, ChartColumn, Coins } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProviderOption } from "@/lib/providers/catalog";
import { Bolt } from "../Bolt";
import { MeterRegister } from "../MeterRegister";
import { Card, cardClass } from "../ui";
import { AddMeterForm } from "./AddMeterForm";

export function Welcome({ providers }: { providers: ProviderOption[] }) {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
        <section className={`rise ${cardClass("primary")}`}>
          <Bolt className="absolute -right-10 top-24 h-[420px] text-primary-bright" />
          <div className="relative flex h-full flex-col sm:p-4">
            <h1 className="display text-[clamp(52px,16vw,92px)] !leading-[0.88]">
              See your bill before it hits
            </h1>
            <p className="mt-4 max-w-md text-lg opacity-75">
              Open your electricity bill, read your meter with a photo, and know what is coming.
            </p>
            <div className="mt-auto flex justify-center pt-8">
              <WallMeter />
            </div>
          </div>
        </section>

        <Card order={1}>
          <h2 className="display mb-5 text-[32px]">Add your meter</h2>
          <AddMeterForm providers={providers} />
        </Card>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Feature icon={Camera} tone="secondary" order={2} title="Snap the meter">
          The digits are read from your photo and checked against your bill.
        </Feature>
        <Feature icon={ChartColumn} tone="accent" order={3} title="Spot the pattern">
          A year of units and rupees, month by month.
        </Feature>
        <Feature icon={Coins} tone="ink" order={4} title="Dodge the next slab">
          See how many units are left before every unit costs more.{" "}
          <Link href="/calculator" className="font-semibold underline underline-offset-4">
            Try the calculator
          </Link>
        </Feature>
      </ul>
    </main>
  );
}

function Feature({
  icon: Icon,
  tone,
  order,
  title,
  children,
}: {
  icon: LucideIcon;
  tone: "secondary" | "accent" | "ink";
  order: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li
      style={{ "--i": order } as React.CSSProperties}
      className={`rise flex flex-col ${cardClass(tone)}`}
    >
      <Icon className="mb-8 h-8 w-8" aria-hidden="true" />
      <h2 className="display text-[32px]">{title}</h2>
      <p className="mt-2 opacity-75">{children}</p>
    </li>
  );
}

/** One turn of the disc. Matches the `disc-mark` animation. */
const TURN_MS = 2600;

/** The meter on the wall, running: with every turn of the disc another unit goes by. */
function WallMeter() {
  const [reading, setReading] = useState(34128);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setReading((value) => value + 1);
    }, TURN_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="w-full max-w-[300px] rounded-[34px] bg-white p-3 text-[#14112b] shadow-[0_30px_50px_-20px_rgb(0_0_0/0.55)]"
    >
      <div className="rounded-[24px] bg-[#ebe9f6] px-4 pb-4 pt-3">
        <p className="mb-3 flex items-baseline justify-between font-semibold">
          Units <span className="text-sm">kWh</span>
        </p>
        <div className="flex justify-center">
          <MeterRegister value={reading} size="large" />
        </div>
        <div className="relative mt-5 h-4 overflow-hidden rounded-full bg-[#c9c5de]">
          <span className="absolute inset-y-0 left-0 w-5 animate-disc-mark bg-secondary" />
        </div>
        <div className="mt-4 hidden items-center justify-between sm:flex">
          <span className="h-3 w-3 rounded-full bg-secondary" />
          <Bolt className="h-7 text-primary" />
          <span className="h-3 w-3 rounded-full bg-[#c9c5de]" />
        </div>
      </div>
      <div className="mx-auto mt-3 hidden w-2/3 justify-between px-2 pb-1 sm:flex">
        {[0, 1, 2, 3].map((terminal) => (
          <span key={terminal} className="h-3 w-3 rounded-full bg-[#c9c5de]" />
        ))}
      </div>
    </div>
  );
}
