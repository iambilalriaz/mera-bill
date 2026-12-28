"use client";

import { useEffect, useRef } from "react";

const FULL_MS = 900;

/**
 * A figure that runs up to its value, and on from there when the value changes.
 *
 * It writes to the element directly: sixty state updates a second would re-render the
 * card around it. The final text is what React renders, so without scripting, motion or
 * a visible page the right number is simply there.
 */
export function CountUp({
  value,
  format,
  duration = FULL_MS,
}: {
  value: number;
  format: (value: number) => string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const formatRef = useRef(format);
  formatRef.current = format;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const still = document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = shown.current;
    const startedAt = performance.now();
    let frame = 0;

    function finish() {
      cancelAnimationFrame(frame);
      shown.current = value;
      if (element) element.textContent = formatRef.current(value);
    }
    if (still || from === value) {
      finish();
      return;
    }

    function step(now: number) {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      const eased = 1 - (1 - progress) ** 4;
      shown.current = from + (value - from) * eased;
      if (element) element.textContent = formatRef.current(Math.round(shown.current));
      if (progress < 1) frame = requestAnimationFrame(step);
      else finish();
    }
    frame = requestAnimationFrame(step);
    // Frames stop while the page is in the background; the number must not.
    const timer = window.setTimeout(finish, duration + 100);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [value, duration]);

  return <span ref={ref}>{format(value)}</span>;
}
