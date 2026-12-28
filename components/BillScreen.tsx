"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchBill, openChallenge } from "@/lib/billLookup";
import { calculateConsumption } from "@/lib/consumption";
import {
  BillProviderError,
  type BillChallenge,
  type UtilityBillData,
} from "@/lib/providers/types";
import { rememberSearch } from "@/lib/searchHistory";
import { AppShell } from "./AppShell";
import { BillSummaryCard } from "./BillSummaryCard";
import { BillSummarySkeleton } from "./BillSummarySkeleton";
import { CaptchaCard } from "./CaptchaCard";
import { ConsumptionCard } from "./ConsumptionCard";
import { CurrentReadingCard, type ReadingMode } from "./CurrentReadingCard";
import { EstimatedBillCard } from "./EstimatedBillCard";
import { Alert, Button, Card } from "./ui";

function messageFor(error: unknown): string {
  return error instanceof BillProviderError
    ? error.message
    : "Something went wrong while fetching your bill. Please try again.";
}

export function BillScreen({
  providerCode,
  referenceNo,
}: {
  providerCode: string;
  referenceNo: string;
}) {
  const [bill, setBill] = useState<UtilityBillData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<BillChallenge | null>(null);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  /** Identifies the newest request, so a slower, older one cannot overwrite it. */
  const latestRequest = useRef(0);

  const [mode, setMode] = useState<ReadingMode>("photo");
  const [currentReading, setCurrentReading] = useState<number | null>(null);

  /** Starts the lookup over with a new image; `reason` says why the last one failed. */
  const loadChallenge = useCallback(
    async (reason: string | null = null) => {
      const requestId = ++latestRequest.current;
      setError(null);
      setBill(null);
      setCurrentReading(null);
      setChallenge(null);
      setSubmitting(false);
      setCaptchaError(reason);

      try {
        const next = await openChallenge(providerCode, referenceNo);
        if (requestId === latestRequest.current) setChallenge(next);
      } catch (err) {
        if (requestId === latestRequest.current) setError(messageFor(err));
      }
    },
    [providerCode, referenceNo],
  );

  useEffect(() => {
    // Recorded before the fetch, so a bill that fails to load is still one tap away
    // from being retried rather than retyped.
    rememberSearch({ providerCode, referenceNo });
    void loadChallenge();

    return () => {
      latestRequest.current += 1;
    };
  }, [providerCode, referenceNo, loadChallenge]);

  async function submitCode(code: string) {
    if (!challenge) return;

    const requestId = ++latestRequest.current;
    setSubmitting(true);
    setCaptchaError(null);

    try {
      const fetched = await fetchBill(providerCode, referenceNo, {
        session: challenge.session,
        code,
      });
      if (requestId !== latestRequest.current) return;

      setBill(fetched);
      // The consumer name only exists once the bill is back; fold it in so the
      // history entry stops being an anonymous number.
      rememberSearch({ providerCode, referenceNo, consumerName: fetched.consumerName });
    } catch (err) {
      if (requestId !== latestRequest.current) return;

      // A code works once, so a wrong one always needs a new image.
      if (err instanceof BillProviderError && err.kind === "captcha") {
        void loadChallenge(err.message);
        return;
      }
      setError(messageFor(err));
    }
    setSubmitting(false);
  }

  // One source of truth for the numbers, shared by the consumption and cost cards.
  const consumption = useMemo(
    () =>
      bill && currentReading !== null
        ? calculateConsumption(bill.presentReading, currentReading, bill.readingDate)
        : null,
    [bill, currentReading],
  );

  function changeMode(next: ReadingMode) {
    setMode(next);
    // The two inputs are independent, so a fresh mode starts with no reading.
    setCurrentReading(null);
  }

  return (
    <AppShell
      title="Your bill"
      subtitle={submitting ? "Fetching from the DISCO portal…" : undefined}
      back={{ href: "/", label: "All bills" }}
    >
      {!bill && !error && (
        <CaptchaCard
          key={challenge?.session ?? "loading"}
          image={challenge?.image ?? null}
          error={captchaError}
          submitting={submitting}
          onSubmit={(code) => void submitCode(code)}
          onRefresh={() => void loadChallenge()}
        />
      )}

      {submitting && <BillSummarySkeleton />}

      {error && (
        <Card>
          <Alert tone="error" title="Could not load this bill">
            {error}
          </Alert>
          <div className="mt-4">
            <Button variant="secondary" onClick={() => void loadChallenge()}>
              Try again
            </Button>
          </div>
        </Card>
      )}

      {bill && (
        <>
          <BillSummaryCard bill={bill} />

          <CurrentReadingCard
            mode={mode}
            onModeChange={changeMode}
            onReadingChange={setCurrentReading}
            previousReading={bill.presentReading}
          />

          {currentReading !== null && consumption && (
            <ConsumptionCard
              bill={bill}
              currentReading={currentReading}
              consumption={consumption}
            />
          )}

          {consumption && consumption.unitsConsumed > 0 && (
            <EstimatedBillCard bill={bill} unitsConsumed={consumption.unitsConsumed} />
          )}
        </>
      )}
    </AppShell>
  );
}
