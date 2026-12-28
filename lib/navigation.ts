"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Back has to do what the user expects from an app: bill → list, any tab → home,
 * home → leave. The phone's own back button walks the browser history, so the rule is
 * kept by building that history correctly — tabs replace one another instead of piling
 * up, and going home steps back to it rather than adding a second copy.
 */

/** The in-app part of the history, so we know whether there is a screen to go back to. */
let stack: string[] = [];
let replacing = false;

function track(path: string): void {
  const last = stack.length - 1;
  if (stack[last] === path) return;

  if (replacing && last >= 0) stack[last] = path;
  else if (stack[last - 1] === path) stack.pop();
  else stack.push(path);
  replacing = false;
}

/** Mounted once, in the root layout. */
export function useNavigationTracking(): void {
  const pathname = usePathname();
  useEffect(() => track(pathname), [pathname]);
}

export function useAppNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  function replace(href: string) {
    replacing = true;
    router.replace(href);
  }

  /** `fallback` is for a screen opened directly from a link, with nothing behind it. */
  function back(fallback = "/") {
    if (stack.length > 1) router.back();
    else replace(fallback);
  }

  function switchTab(href: string) {
    if (href === pathname) window.scrollTo({ top: 0, behavior: "smooth" });
    else if (href === "/") {
      if (stack[stack.length - 2] === "/") router.back();
      else replace("/");
    } else if (pathname === "/") router.push(href);
    else replace(href);
  }

  return { pathname, replace, back, switchTab };
}
