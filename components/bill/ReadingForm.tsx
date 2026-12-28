"use client";

import { Camera, Image as ImageIcon, LoaderCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MeterType } from "@/lib/meterVision";
import { resolvePlausibleReading } from "@/lib/readingValidation";
import { Alert, Button, Label, bigInputClass } from "../ui";

type Extraction = {
  reading: number;
  confidence: "high" | "medium" | "low";
  rawText?: string;
  notice?: string;
  meterType?: MeterType;
};

/**
 * One field, filled by typing or by a photo. The photo only ever fills the field in, so
 * a misread digit is corrected in place and nothing counts until the user saves it.
 */
export function ReadingForm({
  previousReading,
  onSave,
  onCancel,
}: {
  /** The bill's own reading, used to sanity-check a scan and refuse a lower one. */
  previousReading: number;
  onSave: (reading: number) => void;
  onCancel?: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inFlight = useRef(false);

  // Object URLs have to be released by hand or the photo stays in memory.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function scan(file: File) {
    // The free Gemini tier allows ten calls a minute, so a duplicate is not free.
    if (inFlight.current) return;
    inFlight.current = true;

    setPreviewUrl(URL.createObjectURL(file));
    setDraft("");
    setError(null);
    setNotice(null);
    setScanning(true);

    try {
      // Phone photos routinely exceed the host's 4.5 MB request limit.
      const { compressImage } = await import("@/lib/compressImage");
      const body = new FormData();
      body.append("image", await compressImage(file));

      const response = await fetch("/api/extract-reading", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not read that photo. Please type the reading instead.");
        return;
      }

      const scanned = data as Extraction;
      const resolved = resolvePlausibleReading(
        scanned.reading,
        scanned.meterType ?? "unknown",
        previousReading,
      );
      setDraft(String(resolved.reading));
      setNotice(
        [scanned.notice, resolved.notice].filter(Boolean).join(" ") ||
          "Read from your photo. Check it against the meter before saving.",
      );
    } catch {
      setError("Could not reach the server. Check your connection, or type the reading.");
    } finally {
      inFlight.current = false;
      setScanning(false);
    }
  }

  function submit() {
    const value = Number(draft);
    if (draft.trim() === "" || !Number.isFinite(value) || value < 0) {
      setError("Enter the number shown on your meter.");
    } else if (value < previousReading) {
      setError(
        "That is lower than the reading on your bill. A meter only counts up, so check the digits.",
      );
    } else {
      onSave(value);
    }
  }

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div>
        <Label htmlFor="reading">Reading now</Label>
        <input
          id="reading"
          type="number"
          inputMode="decimal"
          step="any"
          autoComplete="off"
          enterKeyHint="done"
          placeholder={scanning ? "Reading your photo" : "Digits on the display"}
          value={draft}
          disabled={scanning}
          aria-invalid={error !== null}
          onChange={(event) => {
            setDraft(event.target.value);
            setError(null);
          }}
          className={bigInputClass}
        />
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      {notice && !error && <Alert tone="warning">{notice}</Alert>}

      {/* Two separate inputs: with one, some phones offer the camera and some do not. */}
      <div className="grid grid-cols-2 gap-3">
        <PhotoInput
          icon={Camera}
          label="Take photo"
          capture
          disabled={scanning}
          onPick={(file) => void scan(file)}
        />
        <PhotoInput
          icon={ImageIcon}
          label="From gallery"
          disabled={scanning}
          onPick={(file) => void scan(file)}
        />
      </div>

      {previewUrl && (
        <div className="relative overflow-hidden rounded-control bg-sunken">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview */}
          <img
            src={previewUrl}
            alt="Your meter"
            className={`max-h-56 w-full object-contain ${scanning ? "opacity-50" : ""}`}
          />
          {scanning && (
            <span className="absolute inset-0 flex items-center justify-center">
              <LoaderCircle className="h-8 w-8 animate-spin" aria-label="Reading your photo" />
            </span>
          )}
        </div>
      )}

      <div className="flex gap-3">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" fullWidth disabled={scanning || draft.trim() === ""}>
          Save reading
        </Button>
      </div>
    </form>
  );
}

function PhotoInput({
  icon: Icon,
  label,
  capture = false,
  disabled,
  onPick,
}: {
  icon: LucideIcon;
  label: string;
  capture?: boolean;
  disabled: boolean;
  onPick: (file: File) => void;
}) {
  return (
    <label
      className={`press flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-control bg-primary-soft font-semibold text-primary-ink focus-within:outline focus-within:outline-2 focus-within:outline-primary-ink ${disabled ? "opacity-45" : "cursor-pointer"}`}
    >
      <Icon className="h-7 w-7" aria-hidden="true" />
      {label}
      <input
        type="file"
        accept="image/*"
        capture={capture ? "environment" : undefined}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onPick(file);
          // Allow picking the same file again.
          event.target.value = "";
        }}
      />
    </label>
  );
}
