"use client";

import { ArrowLeft } from "lucide-react";
import { useAppNavigation } from "@/lib/navigation";
import { IconButton } from "./ui";

/** The frame of an ordinary screen: one title, one column rhythm. */
export function Page({
  title,
  intro,
  back = false,
  children,
}: {
  title: string;
  intro?: string;
  back?: boolean;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-3 sm:px-6">
      {back && (
        <div className="mb-4 pt-[env(safe-area-inset-top)]">
          <BackButton />
        </div>
      )}
      <header className="rise mb-6">
        <h1 className="display text-[42px] sm:text-[56px]">{title}</h1>
        {intro && <p className="mt-1.5 max-w-prose text-muted">{intro}</p>}
      </header>
      {children}
    </main>
  );
}

export function BackButton({ onColor = false }: { onColor?: boolean }) {
  const { back } = useAppNavigation();
  return <IconButton label="Back" icon={ArrowLeft} onColor={onColor} onClick={() => back()} />;
}
