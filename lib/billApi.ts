import { NextResponse } from "next/server";
import { BillProviderError, type BillErrorKind } from "@/lib/providers/types";

/** Request parsing and error mapping shared by the two /api/bill routes. */

const STATUS_BY_KIND: Record<BillErrorKind, number> = {
  invalid_input: 400,
  unknown_provider: 400,
  not_found: 404,
  captcha: 422,
  network: 502,
  parse: 502,
};

/** The named fields as trimmed strings; anything absent or of another type is "". */
export async function readStringFields<K extends string>(
  request: Request,
  names: readonly K[],
): Promise<Record<K, string>> {
  let body: Record<string, unknown> | null;
  try {
    body = await request.json();
  } catch {
    throw new BillProviderError("invalid_input", "Request body must be valid JSON.");
  }

  return Object.fromEntries(
    names.map((name) => {
      const value = body?.[name];
      return [name, typeof value === "string" ? value.trim() : ""];
    }),
  ) as Record<K, string>;
}

export function requireLookup(providerCode: string, referenceNo: string): void {
  if (!providerCode || !referenceNo) {
    throw new BillProviderError(
      "invalid_input",
      "Please choose an electricity provider and enter your reference number.",
    );
  }
}

export function billErrorResponse(error: unknown, route: string): NextResponse {
  if (error instanceof BillProviderError) {
    // Selector drift is worth a server-side breadcrumb; the user just sees the message.
    if (error.kind === "parse") {
      console.error(`[${route}] parse failure`, {
        message: error.message,
        missingFields: error.missingFields,
      });
    }

    return NextResponse.json(
      {
        error: error.message,
        kind: error.kind,
        ...(error.missingFields ? { missingFields: error.missingFields } : {}),
      },
      { status: STATUS_BY_KIND[error.kind] },
    );
  }

  console.error(`[${route}] unexpected error`, error);
  return NextResponse.json(
    { error: "Something went wrong while fetching your bill. Please try again.", kind: "unknown" },
    { status: 500 },
  );
}
