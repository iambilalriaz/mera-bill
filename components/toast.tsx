"use client";

import { useEffect, useState } from "react";

const EVENT = "mera-bill:toast";
const VISIBLE_MS = 2400;

/** Short confirmation of something that already happened. Never for errors. */
export function showToast(message: string): void {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

export function Toaster() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: number;
    function onToast(event: Event) {
      window.clearTimeout(timer);
      setMessage((event as CustomEvent<string>).detail);
      timer = window.setTimeout(() => setMessage(null), VISIBLE_MS);
    }
    window.addEventListener(EVENT, onToast);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(EVENT, onToast);
    };
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(7rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4"
    >
      {message && (
        <p className="animate-sheet-up rounded-full bg-accent px-5 py-3 text-[15px] font-semibold text-accent-on shadow-[0_16px_32px_-12px_rgb(0_0_0/0.5)]">
          {message}
        </p>
      )}
    </div>
  );
}

export async function copyText(text: string, confirmation: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(confirmation);
  } catch {
    showToast("Could not copy. Press and hold the text instead.");
  }
}
