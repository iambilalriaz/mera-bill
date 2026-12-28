import type { Metadata } from "next";
import { BillScreen } from "@/components/bill/BillScreen";
import { discoLabel } from "@/lib/providers/discos";
import type { BillTabName } from "@/lib/routes";

type Params = { provider: string; refno: string };

const TABS: BillTabName[] = ["bill", "month", "usage"];

/** A reference number leads to someone's name and usage, so it stays out of search. */
export function generateMetadata({ params }: { params: Params }): Metadata {
  return {
    title: `${discoLabel(decodeURIComponent(params.provider))} bill`,
    robots: { index: false, follow: false },
  };
}

/** A bill has its own URL, so it can be bookmarked and returned to. */
export default function BillPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: { tab?: string | string[] };
}) {
  return (
    <BillScreen
      providerCode={decodeURIComponent(params.provider)}
      referenceNo={decodeURIComponent(params.refno)}
      initialTab={TABS.find((tab) => tab === searchParams.tab) ?? "bill"}
    />
  );
}
