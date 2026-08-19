"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const FIELDS = [
  { label: "Name", value: "A. Kowalski" },
  { label: "Skills", value: "TypeScript · GraphQL · Postgres" },
  { label: "Experience", value: "6 yrs · Senior Backend" },
  { label: "Match score", value: "87 / 100" },
];

export default function ResumeScan() {
  const cardRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Array<HTMLDivElement | null>>([]);
  const chipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      gsap.set(fieldRefs.current, { opacity: 1, y: 0 });
      gsap.set(chipRef.current, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    const tl = gsap.timeline({ delay: 0.5 });
    tl.set(fieldRefs.current, { opacity: 0, y: 8 })
      .set(chipRef.current, { opacity: 0, y: 10, scale: 0.94 })
      .fromTo(
        scanRef.current,
        { yPercent: -100 },
        { yPercent: 420, duration: 1.6, ease: "power2.inOut" }
      )
      .to(
        fieldRefs.current,
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.18, ease: "power2.out" },
        "-=1.3"
      )
      .to(chipRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.7)" }, "-=0.15")
      .to(scanRef.current, { opacity: 0, duration: 0.3 }, "-=0.4");

    // Safety net — see Hero.tsx: never leave fields/chip stuck mid-animation
    // if rAF stalls (backgrounded tab, slow device).
    const failsafe = window.setTimeout(() => {
      if (tl.progress() < 1) tl.progress(1);
    }, 3000);

    return () => {
      window.clearTimeout(failsafe);
      tl.kill();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative w-full max-w-sm overflow-hidden rounded-sm border border-ink/15 bg-white shadow-[6px_6px_0_var(--manila)]"
    >
      <div
        ref={scanRef}
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-stamp/25 to-transparent"
        aria-hidden="true"
      />
      <div className="border-b border-ink/10 px-6 py-4">
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">
          Resume — parsed live
        </p>
      </div>
      <div className="space-y-4 px-6 py-6">
        {FIELDS.map((field, i) => (
          <div
            key={field.label}
            ref={(el) => {
              fieldRefs.current[i] = el;
            }}
            className="flex items-baseline justify-between gap-4 border-b border-dashed border-ink/10 pb-2 last:border-none"
          >
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">
              {field.label}
            </span>
            <span className="text-right font-medium text-ink">{field.value}</span>
          </div>
        ))}
      </div>
      <div className="px-6 pb-6">
        <div
          ref={chipRef}
          className="inline-flex items-center gap-2 rounded-full bg-clearance-soft px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide text-clearance"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-clearance" />
          Advanced to screening
        </div>
      </div>
    </div>
  );
}
