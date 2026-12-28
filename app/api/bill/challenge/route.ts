import { NextResponse } from "next/server";
import { billErrorResponse, readStringFields, requireLookup } from "@/lib/billApi";
import { getProvider } from "@/lib/providers/registry";

export const runtime = "nodejs";

/** Step 1 of a lookup: the portal's captcha image, for the user to read. */
export async function POST(request: Request) {
  try {
    const { providerCode, referenceNo } = await readStringFields(request, [
      "providerCode",
      "referenceNo",
    ]);
    requireLookup(providerCode, referenceNo);

    return NextResponse.json(await getProvider(providerCode).openChallenge(referenceNo));
  } catch (error) {
    return billErrorResponse(error, "api/bill/challenge");
  }
}
