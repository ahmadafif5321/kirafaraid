"use client";

import { useEffect, useRef, useState } from "react";

const defaultFormat = (n: number) => new Intl.NumberFormat("ms-MY").format(Math.round(n));

export default function AnimatedNumber({
  value,
  format = defaultFormat,
  className = "",
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  // While counting up we hold the in-flight value here; null means "show the
  // final value directly" — the correct render for SSR, no-JS, and reduced motion.
  const [countUp, setCountUp] = useState<number | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    if (!prefersMotion) return;

    const node = ref.current;
    if (!node) return;

    // The count-up owns every state write: its first frame lands at ~0 (progress
    // ≈ 0), so the number visibly grows from zero to `value` once scrolled into
    // view — no synchronous reset needed in the effect body.
    const runCountUp = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const duration = 700;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        setCountUp(value * progress);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            runCountUp();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {format(countUp ?? value)}
    </span>
  );
}
