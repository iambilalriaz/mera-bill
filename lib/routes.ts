export type BillTabName = "bill" | "month" | "usage";

/** Where a bill lives. One place builds it, so links and the router cannot disagree. */
export function billHref(providerCode: string, referenceNo: string, tab?: BillTabName): string {
  const path = `/bill/${encodeURIComponent(providerCode)}/${encodeURIComponent(referenceNo)}`;
  return tab ? `${path}?tab=${tab}` : path;
}
