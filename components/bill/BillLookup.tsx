"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchBill, openChallenge } from "@/lib/billLookup";
import { isReferenceNo } from "@/lib/meters";
import { BillProviderError, type BillChallenge, type UtilityBillData } from "@/lib/providers/types";
import { Alert, Button, IconButton, Label, Skeleton, bigInputClass } from "../ui";

function messageFor(error: unknown): string {
  return error instanceof BillProviderError
    ? error.message
    : "Something went wrong while fetching your bill. Please try again.";
}

/**
 * Fetches a bill: shows the portal's captcha, submits what the user typed, and asks
 * again with a new image if it was wrong. Starts when mounted, abandons when unmounted.
 */
export function BillLookup({
  providerCode,
  referenceNo,
  onBill,
}: {
  providerCode: string;
  referenceNo: string;
  onBill: (bill: UtilityBillData) => void;
}) {
  const [challenge, setChallenge] = useState<BillChallenge | null>(null);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  /** Identifies the newest request, so a slower, older one cannot overwrite it. */
  const latestRequest = useRef(0);

  const loadChallenge = useCallback(
    async (reason: string | null = null) => {
      const requestId = ++latestRequest.current;
      setChallenge(null);
      setCode("");
      setCodeError(reason);
      setError(null);
      setSubmitting(false);

      try {
        const next = await openChallenge(providerCode, referenceNo);
        if (requestId !== latestRequest.current) return;
        setChallenge(next);
        inputRef.current?.focus();
      } catch (err) {
        if (requestId === latestRequest.current) setError(messageFor(err));
      }
    },
    [providerCode, referenceNo],
  );

  useEffect(() => {
    void loadChallenge();
    return () => {
      latestRequest.current += 1;
    };
  }, [loadChallenge]);

  async function submit() {
    if (!challenge || submitting || code.trim() === "") return;

    const requestId = ++latestRequest.current;
    setSubmitting(true);
    setCodeError(null);

    try {
      const bill = await fetchBill(providerCode, referenceNo, {
        session: challenge.session,
        code: code.trim(),
      });
      if (requestId === latestRequest.current) onBill(bill);
    } catch (err) {
      if (requestId !== latestRequest.current) return;

      // A code works once, so a wrong one always needs a new image.
      if (err instanceof BillProviderError && err.kind === "captcha") {
        void loadChallenge(err.message);
        return;
      }
      setError(messageFor(err));
      setSubmitting(false);
    }
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert tone="error" title="Could not get this bill">
          {error}
        </Alert>
        {isReferenceNo(referenceNo) && (
          <Button
            variant="secondary"
            fullWidth
            icon={RefreshCw}
            onClick={() => void loadChallenge()}
          >
            Try again
          </Button>
        )}
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <p className="text-muted">
        The electricity company asks for this code before it shows a bill.
      </p>
      {codeError && <Alert tone="error">{codeError}</Alert>}

      <div className="flex items-center gap-3">
        {challenge ? (
          // eslint-disable-next-line @next/next/no-img-element -- a data: URL, nothing to optimise
          <img
            src={challenge.image}
            alt="Security code from the bill portal"
            width={200}
            height={60}
            className="h-[84px] w-[280px] max-w-[calc(100%-3.5rem)] rounded-control bg-white object-contain ring-1 ring-line"
          />
        ) : (
          <Skeleton className="h-[84px] w-[280px] max-w-[calc(100%-3.5rem)]" />
        )}
        <IconButton
          label="Show a different code"
          icon={RefreshCw}
          disabled={!challenge || submitting}
          onClick={() => void loadChallenge()}
        />
      </div>

      <div>
        <Label htmlFor="captchaCode">Code in the picture</Label>
        <input
          ref={inputRef}
          id="captchaCode"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          value={code}
          disabled={submitting}
          onChange={(event) => setCode(event.target.value)}
          className={`${bigInputClass} !tracking-[0.2em]`}
        />
      </div>

      <Button
        type="submit"
        fullWidth
        loading={submitting}
        disabled={!challenge || code.trim() === ""}
      >
        {submitting ? "Getting your bill" : "Show bill"}
      </Button>
    </form>
  );
}
