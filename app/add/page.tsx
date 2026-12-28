import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { AddMeterForm } from "@/components/home/AddMeterForm";
import { Card } from "@/components/ui";
import { getProviderOptions } from "@/lib/providers/catalog";

export const metadata: Metadata = { title: "Add a meter" };

export default function AddMeterPage() {
  return (
    <Page title="Add a meter" back>
      <div className="max-w-lg">
        <Card>
          <AddMeterForm providers={getProviderOptions()} replaceOnSubmit />
        </Card>
      </div>
    </Page>
  );
}
