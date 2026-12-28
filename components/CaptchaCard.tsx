"use client";

import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { Alert, Button, Card, Label, SectionHeader, Skeleton, inputClass } from "./ui";

/**
 * The bill portal's own captcha, passed through for the user to answer. Mount it with
 * a `key` per image, so a new image always starts with an empty field.
 */
export function CaptchaCard({
  image,
  error,
  submitting,
  onSubmit,
  onRefresh,
}: {
  /** null while the image is on its way. */
  image: string | null;
  error: string | null;
  submitting: boolean;
  onSubmit: (code: string) => void;
  onRefresh: () => void;
}) {
  const [code, setCode] = useState("");
  const ready = image !== null && code.trim() !== "";

  return (
    <Card>
      <SectionHeader
        title="Enter the security code"
        subtitle="The electricity company's website asks for this before it shows a bill."
      />

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready && !submitting) onSubmit(code.trim());
        }}
      >
        {error && <Alert tone="error">{error}</Alert>}

        <div className="flex items-center gap-3">
          {image ? (
            // A data: URL — next/image has nothing to optimise here.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt="Security code from the bill portal"
              width={200}
              height={60}
              className="h-[60px] w-[200px] rounded-xl border border-ink-200 bg-white"
            />
          ) : (
            <Skeleton className="h-[60px] w-[200px] rounded-xl" />
          )}
          <Button
            type="button"
            variant="subtle"
            fullWidth={false}
            icon={RefreshCw}
            aria-label="Show a different code"
            disabled={image === null || submitting}
            onClick={onRefresh}
          />
        </div>

        <div>
          <Label htmlFor="captchaCode">Code from the image</Label>
          <input
            id="captchaCode"
            type="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            value={code}
            disabled={submitting}
            onChange={(event) => setCode(event.target.value)}
            className={`${inputClass} font-mono text-xl tracking-widest`}
          />
        </div>

        <Button type="submit" icon={Search} disabled={!ready} loading={submitting}>
          {submitting ? "Fetching bill…" : "Show my bill"}
        </Button>
      </form>
    </Card>
  );
}
