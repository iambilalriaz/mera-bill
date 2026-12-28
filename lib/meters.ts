"use client";

import { useSyncExternalStore } from "react";
import { formatName } from "./format";
import type { UtilityBillData } from "./providers/types";

/**
 * The user's meters, kept in localStorage with the last bill fetched for each.
 *
 * Storing the bill is what makes the app quick: the portal asks for a captcha on every
 * lookup, so a bill already seen opens straight away and is only fetched again when the
 * user asks. There is no backend — this belongs to the device, not to an account.
 *
 * Every read is defensive: localStorage can be edited by hand and throws outright in
 * some private modes, so bad data has to degrade to an empty list, not a broken page.
 */

/** Predates this module, and is kept so nobody's saved meters disappear. */
const STORAGE_KEY = "unit-tracker:search-history";
const MAX_METERS = 20;
const MAX_READINGS = 31;

export type MeterReading = {
  value: number;
  /** ISO timestamp. */
  takenAt: string;
};

export type SavedMeter = {
  providerCode: string;
  referenceNo: string;
  consumerName?: string;
  nickname?: string;
  lastSearchedAt: string;
  bill?: UtilityBillData;
  fetchedAt?: string;
  /** Readings taken since `bill`, newest first. */
  readings?: MeterReading[];
};

export type MeterKey = { providerCode: string; referenceNo: string };

const REFERENCE_PATTERN = /^\d{10,20}$/;

export const cleanReferenceNo = (raw: string) => raw.replace(/[\s-]/g, "");
export const isReferenceNo = (value: string) => REFERENCE_PATTERN.test(value);

const isSame = (a: MeterKey, b: MeterKey) =>
  a.providerCode === b.providerCode && a.referenceNo === b.referenceNo;

function isBill(value: unknown): value is UtilityBillData {
  const bill = value as UtilityBillData | null;
  return (
    !!bill &&
    typeof bill.consumerName === "string" &&
    typeof bill.readingDate === "string" &&
    Number.isFinite(bill.presentReading) &&
    Number.isFinite(bill.previousReading) &&
    Number.isFinite(bill.billedUnits) &&
    Array.isArray(bill.chargesBreakdown) &&
    Array.isArray(bill.billHistory)
  );
}

function toMeter(value: unknown): SavedMeter | null {
  const meter = value as SavedMeter | null;
  if (
    !meter ||
    typeof meter.providerCode !== "string" ||
    typeof meter.referenceNo !== "string" ||
    !meter.providerCode ||
    !meter.referenceNo
  ) {
    return null;
  }

  return {
    ...meter,
    bill: isBill(meter.bill) ? meter.bill : undefined,
    readings: Array.isArray(meter.readings)
      ? meter.readings.filter((r) => Number.isFinite(r?.value) && typeof r?.takenAt === "string")
      : [],
  };
}

const EMPTY: SavedMeter[] = [];
let cachedRaw: string | null = null;
let cached: SavedMeter[] = EMPTY;
const listeners = new Set<() => void>();

/** Parses only when the stored text changed; React needs a stable reference otherwise. */
function read(): SavedMeter[] {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return cached;
  }
  if (raw === cachedRaw) return cached;

  cachedRaw = raw;
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    cached = Array.isArray(parsed)
      ? parsed.map(toMeter).filter((meter): meter is SavedMeter => meter !== null)
      : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(meters: SavedMeter[]): void {
  const raw = JSON.stringify(meters);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
  } catch {
    // Full or unavailable storage: this session still works, it just is not remembered.
  }
  cached = meters;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** null until the browser has taken over: the server cannot know what is saved. */
export function useMeters(): SavedMeter[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

function update(key: MeterKey, change: (meter: SavedMeter) => SavedMeter): void {
  write(read().map((meter) => (isSame(key, meter) ? change(meter) : meter)));
}

/** Adds the meter if it is new. Existing ones keep their place, so the list stays put. */
export function rememberMeter({ providerCode, referenceNo }: MeterKey): void {
  const meters = read();
  if (meters.some((meter) => isSame({ providerCode, referenceNo }, meter))) return;

  write(
    [{ providerCode, referenceNo, lastSearchedAt: new Date().toISOString() }, ...meters].slice(
      0,
      MAX_METERS,
    ),
  );
}

export function saveBill(key: MeterKey, bill: UtilityBillData): void {
  rememberMeter(key);
  const now = new Date().toISOString();
  update(key, (meter) => ({
    ...meter,
    consumerName: bill.consumerName,
    bill,
    fetchedAt: now,
    lastSearchedAt: now,
    // Readings count from a bill. Once a newer one arrives they are already in it.
    readings: meter.bill?.readingDate === bill.readingDate ? meter.readings : [],
  }));
}

export function renameMeter(key: MeterKey, nickname: string): void {
  update(key, (meter) => ({ ...meter, nickname: nickname.trim() || undefined }));
}

export function addReading(key: MeterKey, value: number): void {
  const reading = { value, takenAt: new Date().toISOString() };
  update(key, (meter) => ({
    ...meter,
    readings: [reading, ...(meter.readings ?? [])].slice(0, MAX_READINGS),
  }));
}

export function removeReading(key: MeterKey, takenAt: string): void {
  update(key, (meter) => ({
    ...meter,
    readings: meter.readings?.filter((reading) => reading.takenAt !== takenAt),
  }));
}

export function forgetMeter(key: MeterKey): void {
  write(read().filter((meter) => !isSame(key, meter)));
}

export function forgetAllMeters(): void {
  write([]);
}

export function findMeter(meters: SavedMeter[] | null, key: MeterKey): SavedMeter | undefined {
  return meters?.find((meter) => isSame(key, meter));
}

export function meterName(meter: SavedMeter): string {
  return meter.nickname || formatName(meter.consumerName ?? "") || "New meter";
}
