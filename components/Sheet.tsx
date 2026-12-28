"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconButton } from "./ui";

/**
 * A panel over the page: from the bottom on a phone, centred on a larger screen.
 *
 * Opening one adds a history entry, so the phone's back button closes the sheet instead
 * of leaving the screen underneath. Keep it mounted and toggle `open`.
 */
export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    let closedByBack = false;
    function onPopState() {
      closedByBack = true;
      onCloseRef.current();
    }

    dialog.showModal();
    document.body.style.overflow = "hidden";
    window.history.pushState(null, "");
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
      document.body.style.overflow = "";
      dialog.close();
      if (!closedByBack) window.history.back();
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-0 mb-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-[30px] bg-surface p-0 text-content open:animate-sheet-up sm:m-auto sm:max-w-md sm:rounded-[30px]"
    >
      {open && (
        <div className="px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5">
          <header className="mb-3 flex items-center justify-between gap-3">
            <h2 className="display text-[28px]">{title}</h2>
            <IconButton label="Close" icon={X} onClick={onClose} />
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
