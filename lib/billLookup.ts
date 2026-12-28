"use client";

import { Capacitor } from "@capacitor/core";
import {
  BillProviderError,
  type BillChallenge,
  type BillChallengeAnswer,
  type UtilityBillData,
} from "@/lib/providers/types";

/**
 * The two steps of a lookup, wherever they have to run. Inside the native app the
 * portal is reachable directly from the device — see lib/providers/pitcNative.ts for
 * why that path exists, and it is loaded only there. On the web both steps go through
 * /api/bill.
 */
async function postJson<T>(path: string, body: Record<string, string>): Promise<T> {
  let response: Response;
  let data;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    data = await response.json();
  } catch (cause) {
    throw new BillProviderError(
      "network",
      "Could not reach the server. Please check your connection and try again.",
      { cause },
    );
  }

  if (!response.ok) {
    throw new BillProviderError(data.kind ?? "network", data.error ?? "Could not fetch that bill.");
  }
  return data as T;
}

export async function openChallenge(
  providerCode: string,
  referenceNo: string,
): Promise<BillChallenge> {
  if (Capacitor.isNativePlatform()) {
    const { openChallengeNative } = await import("@/lib/providers/pitcNative");
    return openChallengeNative(providerCode, referenceNo);
  }
  return postJson("/api/bill/challenge", { providerCode, referenceNo });
}

export async function fetchBill(
  providerCode: string,
  referenceNo: string,
  answer: BillChallengeAnswer,
): Promise<UtilityBillData> {
  if (Capacitor.isNativePlatform()) {
    const { fetchBillNative } = await import("@/lib/providers/pitcNative");
    return fetchBillNative(providerCode, referenceNo, answer);
  }
  return postJson("/api/bill", { providerCode, referenceNo, ...answer });
}
