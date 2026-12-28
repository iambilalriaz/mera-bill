"use client";

import { Calculator, House, Settings, SunMoon } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { useAppNavigation, useNavigationTracking } from "@/lib/navigation";
import { applyTheme, toggleTheme } from "@/lib/theme";
import { Bolt } from "./Bolt";
import { Toaster } from "./toast";
import { IconButton } from "./ui";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/calculator", label: "Calculator", icon: Calculator },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** What surrounds every screen: navigation, theme upkeep and confirmations. */
export function AppChrome({ children }: { children: React.ReactNode }) {
  const { pathname, switchTab } = useAppNavigation();
  useNavigationTracking();

  useEffect(() => {
    applyTheme();
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function onTabClick(event: React.MouseEvent, href: string) {
    // Leave "open in a new tab" to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    switchTab(href);
  }

  // Inner screens have their own back button and use the full height on a phone.
  const current = TABS.findIndex((tab) => tab.href === pathname);
  const isTab = current !== -1;

  return (
    <>
      <header className={`pt-[env(safe-area-inset-top)] ${isTab ? "" : "hidden md:block"}`}>
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            onClick={(event) => onTabClick(event, "/")}
            className="press flex items-center gap-2.5 rounded-control display text-[26px]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-primary text-accent">
              <Bolt className="h-6" />
            </span>
            Mera Bill
          </Link>
          <div className="flex items-center gap-3">
            <nav aria-label="Main" className="hidden gap-1 rounded-full bg-sunken p-1 md:flex">
              {TABS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={(event) => onTabClick(event, href)}
                  aria-current={href === pathname ? "page" : undefined}
                  className="rounded-full px-4 py-2 text-[15px] font-semibold text-muted transition-colors hover:text-content aria-[current]:bg-ink aria-[current]:text-white"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <IconButton
              label="Switch between light and dark"
              icon={SunMoon}
              onClick={toggleTheme}
            />
          </div>
        </div>
      </header>

      <div className={isTab ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-0" : ""}>
        {children}
      </div>

      {isTab && (
        <nav
          aria-label="Main"
          className="on-color fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm rounded-[24px] bg-ink p-1.5 text-white shadow-[0_16px_32px_-12px_rgb(0_0_0/0.5)] md:hidden"
        >
          <ul className="relative grid grid-cols-3">
            <li
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/3 rounded-[18px] bg-accent transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${current * 100}%)` }}
            />
            {TABS.map(({ href, label, icon: Icon }) => (
              <li key={href} className="relative">
                <Link
                  href={href}
                  onClick={(event) => onTabClick(event, href)}
                  aria-current={href === pathname ? "page" : undefined}
                  className="flex h-14 flex-col items-center justify-center gap-0.5 rounded-[18px] text-[13px] font-semibold text-white/75 transition-colors duration-300 aria-[current]:text-accent-on"
                >
                  <Icon className="h-[21px] w-[21px]" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <Toaster />
    </>
  );
}
