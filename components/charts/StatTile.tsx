"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const GLOW: Record<"neutral" | "good" | "critical", string> = {
  neutral: "var(--stamp)",
  good: "var(--clearance)",
  critical: "var(--redline)",
};

export default function StatTile({
  label,
  value,
  tone = "neutral",
  hint,
}: {
  label: string;
  value: string;
  tone?: "neutral" | "good" | "critical";
  hint?: string;
}) {
  const toneClass =
    tone === "good" ? "text-clearance" : tone === "critical" ? "text-redline" : "text-ink";
  const valueRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = valueRef.current;
    if (!el) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Only "count up" values that open with a number — e.g. "87%", "0.92",
    // "412ms". Anything else (e.g. "weak / possible / strong") is left as
    // static text rather than force-fit into a counter.
    const match = value.match(/^-?\d+(\.\d+)?/);
    if (reduceMotion || !match) {
      el.textContent = value;
      return;
    }

    const numeric = parseFloat(match[0]);
    const decimals = match[0].includes(".") ? match[0].split(".")[1].length : 0;
    const suffix = value.slice(match[0].length);
    el.textContent = `0${suffix}`;

    let fired = false;
    const counter = { n: 0 };
    const tween = gsap.to(counter, {
      n: numeric,
      duration: 1.3,
      delay: 0.2,
      ease: "power2.out",
      paused: true,
      onUpdate: () => {
        el.textContent = `${counter.n.toFixed(decimals)}${suffix}`;
      },
    });

    const run = () => {
      if (fired) return;
      fired = true;
      tween.play();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) run();
      },
      { threshold: 0.2 }
    );
    observer.observe(el);

    // Safety net: guarantee the real value renders even if the observer
    // never fires or the tween stalls.
    const failsafe = window.setTimeout(() => {
      run();
      tween.progress(1);
      el.textContent = value;
    }, 4000);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
      tween.kill();
    };
  }, [value]);

  return (
    <div
      style={{ ["--glow" as string]: GLOW[tone] }}
      className="rounded-sm border border-ink/12 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--glow)]/45 hover:shadow-[0_14px_32px_-20px_var(--glow)]"
    >
      <p className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">{label}</p>
      <p
        ref={valueRef}
        className={`mt-2 font-body text-3xl font-semibold tabular-nums ${toneClass}`}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}
