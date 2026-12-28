import { NextResponse } from "next/server";
import { billErrorResponse, readStringFields, requireLookup } from "@/lib/billApi";
import { getProvider } from "@/lib/providers/registry";
import { BillProviderError } from "@/lib/providers/types";

export const runtime = "nodejs";

/** Step 2 of a lookup: submit the code the user typed for /api/bill/challenge's image. */
export async function POST(request: Request) {
  try {
    const { providerCode, referenceNo, session, code } = await readStringFields(request, [
      "providerCode",
      "referenceNo",
      "session",
      "code",
    ]);
    requireLookup(providerCode, referenceNo);

    if (!session || !code) {
      throw new BillProviderError("captcha", "Please enter the code from the image.");
    }

    const bill = await getProvider(providerCode).fetchBill(referenceNo, { session, code });
    return NextResponse.json(bill);
  } catch (error) {
    return billErrorResponse(error, "api/bill");
  }
}
