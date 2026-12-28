"use client";

import { useMeters } from "@/lib/meters";
import type { ProviderOption } from "@/lib/providers/catalog";
import { Skeleton } from "../ui";
import { Dashboard } from "./Dashboard";
import { Welcome } from "./Welcome";

export function HomeScreen({ providers }: { providers: ProviderOption[] }) {
  const meters = useMeters();

  if (meters === null) {
    return (
      <main className="mx-auto max-w-6xl space-y-4 px-4 pt-3 sm:px-6">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-24 w-full" />
      </main>
    );
  }
  return meters.length === 0 ? <Welcome providers={providers} /> : <Dashboard meters={meters} />;
}
