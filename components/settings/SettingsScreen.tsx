"use client";

import { FileText, Moon, ShieldCheck, Smartphone, Sun, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { plural } from "@/lib/format";
import { forgetAllMeters, useMeters } from "@/lib/meters";
import { getSchedule } from "@/lib/tariffs";
import { saveThemeChoice, useThemeChoice, type ThemeChoice } from "@/lib/theme";
import { Page } from "../Page";
import { Sheet } from "../Sheet";
import { showToast } from "../toast";
import { Button, Card } from "../ui";

const THEMES: { value: ThemeChoice; label: string; icon: LucideIcon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Automatic", icon: Smartphone },
];

/** Miniatures of the app, drawn in the theme's own colours whatever theme is showing. */
const PREVIEWS = {
  light: { page: "#f4f3fa", card: "#ffffff" },
  dark: { page: "#0b0a14", card: "#2b264a" },
} as const;

export function SettingsScreen() {
  const meters = useMeters() ?? [];
  const theme = useThemeChoice();
  const [confirming, setConfirming] = useState(false);
  const { source } = getSchedule();

  return (
    <Page title="Settings">
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <Card order={1} title="Appearance">
          <fieldset className="grid grid-cols-3 gap-3">
            <legend className="sr-only">Appearance</legend>
            {THEMES.map(({ value, label, icon: Icon }) => (
              <label key={value} className="press cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  checked={theme === value}
                  onChange={() => saveThemeChoice(value)}
                  className="peer sr-only"
                />
                <span className="block overflow-hidden rounded-[20px] ring-2 ring-line transition-shadow duration-200 peer-checked:ring-[3px] peer-checked:ring-primary-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary-ink">
                  <span className="flex h-28">
                    {value === "system" ? (
                      <>
                        <Preview theme="light" />
                        <Preview theme="dark" />
                      </>
                    ) : (
                      <Preview theme={value} />
                    )}
                  </span>
                </span>
                <span className="mt-2.5 flex items-center justify-center gap-1.5 text-[15px] font-semibold text-muted peer-checked:text-content">
                  <Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />
                  {label}
                </span>
              </label>
            ))}
          </fieldset>
        </Card>

        <Card tone="ink" order={2}>
          <ShieldCheck className="mb-6 h-8 w-8 text-accent" aria-hidden="true" />
          <h2 className="display text-[32px]">Your data stays with you</h2>
          <p className="mb-5 mt-2 opacity-75">
            Meters, bills and readings are saved on this device only. There is no account. Meter
            photos are sent to Google Gemini to be read.
          </p>
          <Button
            variant="danger"
            icon={Trash2}
            disabled={meters.length === 0}
            onClick={() => setConfirming(true)}
          >
            {meters.length === 0 ? "Nothing saved" : `Delete ${plural(meters.length, "meter")}`}
          </Button>
        </Card>

        <Card order={3}>
          <FileText className="mb-6 h-8 w-8 text-primary-ink" aria-hidden="true" />
          <h2 className="display text-[32px]">Where the numbers come from</h2>
          <div className="mt-2 space-y-3 text-muted">
            <p>
              Bills come from the public PITC portal. Mera Bill is not run by any electricity
              company.
            </p>
            <p>
              Estimates use the{" "}
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary-ink underline underline-offset-2"
              >
                {source.label}
              </a>
              . The bill your company sends is always the final figure.
            </p>
          </div>
        </Card>
      </div>

      <Sheet open={confirming} title="Delete everything?" onClose={() => setConfirming(false)}>
        <p className="mb-5 text-muted">
          All saved meters, bills and readings will be deleted from this device. This cannot be
          undone.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setConfirming(false)}>
            Keep them
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              forgetAllMeters();
              setConfirming(false);
              showToast("Everything deleted");
            }}
          >
            Delete
          </Button>
        </div>
      </Sheet>
    </Page>
  );
}

function Preview({ theme }: { theme: keyof typeof PREVIEWS }) {
  const { page, card } = PREVIEWS[theme];

  return (
    <span aria-hidden="true" className="flex-1 space-y-1.5 p-2.5" style={{ background: page }}>
      <span className="block h-10 rounded-[9px] bg-[#3524e6] p-1.5">
        <span className="block h-2 w-1/2 rounded-full bg-[#cdf64a]" />
      </span>
      <span className="grid grid-cols-2 gap-1.5">
        <span className="h-8 rounded-[8px] bg-[#ff6a2b]" />
        <span className="h-8 rounded-[8px]" style={{ background: card }} />
      </span>
    </span>
  );
}
