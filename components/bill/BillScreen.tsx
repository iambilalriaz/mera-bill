"use client";

import { Copy, EllipsisVertical, Pencil, RefreshCw, Share2, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { formatBillDate, formatDaysAgo } from "@/lib/billDate";
import { lastBillTotal } from "@/lib/billEstimate";
import { formatRupees } from "@/lib/format";
import {
  findMeter,
  forgetMeter,
  isReferenceNo,
  meterName,
  rememberMeter,
  renameMeter,
  saveBill,
  useMeters,
  type SavedMeter,
} from "@/lib/meters";
import { useAppNavigation } from "@/lib/navigation";
import { discoLabel } from "@/lib/providers/discos";
import type { UtilityBillData } from "@/lib/providers/types";
import type { BillTabName } from "@/lib/routes";
import { BillFace } from "../BillFace";
import { BackButton } from "../Page";
import { Sheet } from "../Sheet";
import { copyText, showToast } from "../toast";
import { Button, IconButton, Card, Label, Segmented, inputClass } from "../ui";
import { BillLookup } from "./BillLookup";
import { BillTab } from "./BillTab";
import { MonthTab } from "./MonthTab";
import { UsageTab } from "./UsageTab";

const TABS = [
  { value: "bill", label: "Bill" },
  { value: "month", label: "This month" },
  { value: "usage", label: "Usage" },
] as const satisfies readonly { value: BillTabName; label: string }[];

type OpenSheet = "refresh" | "more" | "rename" | "remove" | null;

const SHEET_TITLES = {
  refresh: "Get the latest bill",
  more: "Meter options",
  rename: "Name this meter",
  remove: "Remove this meter?",
};

export function BillScreen({
  providerCode,
  referenceNo,
  initialTab,
}: {
  providerCode: string;
  referenceNo: string;
  initialTab: BillTabName;
}) {
  const key = { providerCode, referenceNo };
  const meters = useMeters();
  const meter = findMeter(meters, key);
  const [tab, setTab] = useState<BillTabName>(initialTab);
  const [sheet, setSheet] = useState<OpenSheet>(null);
  /** True while leaving, so the empty screen does not start a lookup on its way out. */
  const [removed, setRemoved] = useState(false);
  const { back } = useAppNavigation();

  // Listed from the start, so a lookup that fails is one tap from being retried. Runs
  // once per visit: removing the meter must not add it straight back.
  useEffect(() => {
    if (isReferenceNo(referenceNo)) rememberMeter({ providerCode, referenceNo });
  }, [providerCode, referenceNo]);

  const bill = meter?.bill;

  function onBill(next: UtilityBillData) {
    const isNewer = !!bill && bill.readingDate !== next.readingDate;
    saveBill(key, next);
    if (sheet) {
      setSheet(null);
      showToast(isNewer ? "New bill loaded" : "This is still the latest bill");
    }
  }

  function remove() {
    // The sheet's own history entry has to go before the screen's.
    window.addEventListener("popstate", () => back(), { once: true });
    setSheet(null);
    setRemoved(true);
    forgetMeter(key);
    showToast("Meter removed");
  }

  return (
    <main className="mx-auto max-w-6xl px-0 pb-10 sm:px-6 md:pt-2">
      {/* Runs to the edges of a phone, and becomes a card where there is room for one. */}
      <div className="on-color relative overflow-hidden rounded-b-[34px] bg-primary px-5 pb-6 pt-[calc(0.75rem+env(safe-area-inset-top))] text-white sm:rounded-[34px] sm:p-7">
        <div className="relative z-10 mb-6 flex items-center gap-2">
          <BackButton onColor />
          <span className="flex-1" />
          {bill && (
            <>
              <IconButton
                onColor
                label="Get the latest bill"
                icon={RefreshCw}
                onClick={() => setSheet("refresh")}
              />
              <IconButton
                onColor
                label="Share"
                icon={Share2}
                onClick={() => void shareBill(bill, meter)}
              />
            </>
          )}
          {meter && (
            <IconButton
              onColor
              label="Meter options"
              icon={EllipsisVertical}
              onClick={() => setSheet("more")}
            />
          )}
        </div>
        <BillFace heading meter={meter ?? { providerCode, referenceNo, lastSearchedAt: "" }} />
      </div>

      <div className="px-4 pt-4 sm:px-0 sm:pt-5">
        {bill && meter ? (
          <>
            <div className="mb-4 sm:max-w-md">
              <Segmented name="tab" label="Section" value={tab} options={TABS} onChange={setTab} />
            </div>
            {tab === "bill" && <BillTab bill={bill} />}
            {tab === "month" && <MonthTab bill={bill} meter={meter} />}
            {tab === "usage" && <UsageTab bill={bill} />}
            {meter.fetchedAt && (
              <p className="mt-6 text-center text-sm text-faint">
                Bill updated {formatDaysAgo(meter.fetchedAt)}
              </p>
            )}
          </>
        ) : (
          meters !== null &&
          !removed && (
            <div className="mx-auto max-w-md">
              <Card order={1}>
                <h2 className="display mb-3 text-[32px]">Enter the security code</h2>
                <BillLookup {...key} onBill={onBill} />
              </Card>
            </div>
          )
        )}
      </div>

      <Sheet
        open={sheet !== null}
        title={sheet ? SHEET_TITLES[sheet] : ""}
        onClose={() => setSheet(null)}
      >
        {sheet === "refresh" && <BillLookup {...key} onBill={onBill} />}
        {sheet === "more" && (
          <ul className="-mx-2">
            <Option icon={Pencil} onClick={() => setSheet("rename")}>
              {meter?.nickname ? "Change the name" : "Give it a name"}
            </Option>
            <Option
              icon={Copy}
              onClick={() => {
                setSheet(null);
                void copyText(referenceNo, "Reference number copied");
              }}
            >
              Copy the reference number
            </Option>
            <Option icon={Trash2} danger onClick={() => setSheet("remove")}>
              Remove from this device
            </Option>
          </ul>
        )}
        {sheet === "rename" && (
          <RenameForm
            initial={meter?.nickname ?? ""}
            onSave={(name) => {
              renameMeter(key, name);
              setSheet(null);
            }}
          />
        )}
        {sheet === "remove" && (
          <div className="space-y-4">
            <p className="text-muted">
              Its saved bill, readings and name will be deleted from this device. You can add the
              meter again with its reference number.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setSheet(null)}>
                Keep it
              </Button>
              <Button variant="danger" onClick={remove}>
                Remove
              </Button>
            </div>
          </div>
        )}
      </Sheet>
    </main>
  );
}

function Option({
  icon: Icon,
  danger = false,
  onClick,
  children,
}: {
  icon: LucideIcon;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`press flex min-h-[56px] w-full items-center gap-3 rounded-control px-3 text-left font-semibold hover:bg-sunken ${danger ? "text-danger" : ""}`}
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        {children}
      </button>
    </li>
  );
}

function RenameForm({ initial, onSave }: { initial: string; onSave: (name: string) => void }) {
  const [name, setName] = useState(initial);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(name);
      }}
    >
      <div>
        <Label htmlFor="nickname">Name</Label>
        <input
          id="nickname"
          type="text"
          autoFocus
          maxLength={40}
          placeholder="Home, shop, upstairs"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
        />
        <p className="mt-1.5 text-sm text-faint">Leave it empty to show the name on the bill.</p>
      </div>
      <Button type="submit" fullWidth>
        Save
      </Button>
    </form>
  );
}

async function shareBill(bill: UtilityBillData, meter?: SavedMeter): Promise<void> {
  const total = lastBillTotal(bill.chargesBreakdown);
  const text = [
    `${meter ? meterName(meter) : bill.consumerName} (${discoLabel(bill.providerCode)})`,
    `Reference no: ${bill.referenceNo}`,
    total !== null && `Amount: ${formatRupees(total)}`,
    bill.dueDate && `Due date: ${formatBillDate(bill.dueDate)}`,
    `Units: ${bill.billedUnits}`,
  ]
    .filter(Boolean)
    .join("\n");

  // The Android WebView has no share sheet, so copying is the fallback there.
  if (!navigator.share) return copyText(text, "Bill copied. Paste it anywhere to share.");
  try {
    await navigator.share({ text });
  } catch {
    // Dismissing the share sheet rejects too; there is nothing to report.
  }
}
