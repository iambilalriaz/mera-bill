"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cleanReferenceNo, isReferenceNo, rememberMeter } from "@/lib/meters";
import { useAppNavigation } from "@/lib/navigation";
import type { ProviderOption } from "@/lib/providers/catalog";
import { billHref } from "@/lib/routes";
import { Button, Label, inputClass } from "../ui";

/** Survives a trip to the bill and back, so a mistyped digit is fixed, not retyped. */
let draft = { providerCode: "", referenceNo: "" };

export function AddMeterForm({
  providers,
  replaceOnSubmit = false,
}: {
  providers: ProviderOption[];
  /** For a screen that back should skip once the bill is open. */
  replaceOnSubmit?: boolean;
}) {
  const router = useRouter();
  const { replace } = useAppNavigation();
  const available = providers.filter((provider) => provider.enabled);
  const upcoming = providers.filter((provider) => !provider.enabled);

  const [providerCode, setProviderCode] = useState(draft.providerCode || available[0]?.code);
  const [referenceNo, setReferenceNo] = useState(draft.referenceNo);
  const [error, setError] = useState<string | null>(null);

  const href = billHref(providerCode, cleanReferenceNo(referenceNo));
  const valid = isReferenceNo(cleanReferenceNo(referenceNo));

  useEffect(() => {
    draft = { providerCode, referenceNo };
  }, [providerCode, referenceNo]);

  // Ready before the button is pressed, so the next screen opens at once.
  useEffect(() => {
    if (valid) router.prefetch(href);
  }, [router, href, valid]);

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) {
          setError("Enter the 14 digits printed as “Reference No” on your bill.");
          return;
        }
        rememberMeter({ providerCode, referenceNo: cleanReferenceNo(referenceNo) });
        if (replaceOnSubmit) replace(href);
        else router.push(href);
      }}
    >
      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold">Electricity company</legend>
        <div className="grid grid-cols-3 gap-2">
          {available.map((provider) => (
            <label key={provider.code} className="cursor-pointer">
              <input
                type="radio"
                name="provider"
                checked={provider.code === providerCode}
                onChange={() => setProviderCode(provider.code)}
                className="peer sr-only"
              />
              <span className="press flex min-h-[76px] flex-col justify-center rounded-control bg-sunken px-3 transition-colors duration-300 peer-checked:bg-primary peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-ink">
                <span className="display text-2xl">{provider.label}</span>
                <span className="mt-0.5 text-sm opacity-75">{provider.region}</span>
              </span>
            </label>
          ))}
        </div>
        {upcoming.length > 0 && (
          <p className="mt-2 text-sm text-faint">
            Not available yet: {upcoming.map((provider) => provider.label).join(", ")}.
          </p>
        )}
      </fieldset>

      <div>
        <Label htmlFor="referenceNo">Reference number</Label>
        <input
          id="referenceNo"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="14 digits"
          value={referenceNo}
          aria-invalid={error !== null}
          aria-describedby="referenceNoHelp"
          onChange={(event) => {
            setReferenceNo(event.target.value);
            setError(null);
          }}
          className={`${inputClass} tabular-nums tracking-wide`}
        />
        <p
          id="referenceNoHelp"
          className={`mt-1.5 text-sm ${error ? "text-danger" : "text-faint"}`}
        >
          {error ?? "It is near the top of any old bill. Spaces are fine."}
        </p>
      </div>

      <Button type="submit" fullWidth>
        Get my bill
      </Button>
    </form>
  );
}
