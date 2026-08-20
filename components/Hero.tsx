"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import Link from "next/link";
import ResumeScan from "./ResumeScan";
import PipelineField from "./PipelineField";

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const masks = rootRef.current?.querySelectorAll<HTMLElement>(".mask i") ?? [];
    const rest = rootRef.current?.querySelectorAll<HTMLElement>("[data-hero-fade]") ?? [];

    if (reduceMotion) return; // CSS default is already the fully-visible end state

    // Set the pre-animation hidden state ourselves, synchronously, rather than
    // relying on a CSS default — so a visitor without JS (or before this effect
    // runs) simply sees the finished layout instead of a permanently hidden one.
    gsap.set(masks, { yPercent: 110 });
    gsap.set(rest, { opacity: 0, y: 16 });

    document.documentElement.style.overflow = "hidden";
    const release = () => {
      document.documentElement.style.overflow = "";
    };

    const tl = gsap.timeline({ delay: 0.15, onComplete: release });
    tl.to(masks, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.045 });
    tl.fromTo(
      rest,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 },
      "-=0.6"
    );

    // Safety net: rAF can stall in backgrounded/throttled tabs. Never let the
    // load choreography leave the hero permanently invisible — force it to its
    // end state if it hasn't finished on its own after a generous window.
    const failsafe = window.setTimeout(() => {
      if (tl.progress() < 1) tl.progress(1);
      release();
    }, 2500);

    return () => {
      window.clearTimeout(failsafe);
      tl.kill();
      release();
    };
  }, []);

  return (
    <section ref={rootRef} className="relative overflow-hidden">
      <PipelineField />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent to-index"
      />
      <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
      <div className="grid items-center gap-16 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p
            data-hero-fade
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-ink-soft opacity-0"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-stamp" />
            Human approves every decision
          </p>
          <h1 className="font-display text-[13vw] leading-[0.95] tracking-tight text-ink sm:text-6xl md:text-7xl">
            <span className="mask">
              <i>Score every</i>
            </span>
            <br />
            <span className="mask">
              <i>resume like a</i>
            </span>
            <br />
            <span className="mask">
              <i className="text-stamp">recruiter would.</i>
            </span>
          </h1>
          <p
            data-hero-fade
            className="mt-7 max-w-md text-lg leading-relaxed text-ink-soft opacity-0"
          >
            Hireflow parses a resume against a job description with a trained
            classifier, explains the score in plain language, and moves the
            candidate through a real pipeline — but it never rejects anyone
            without a human clicking the button.
          </p>
          <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-4 opacity-0">
            <Link
              href="/pipeline"
              className="group relative overflow-hidden rounded-sm bg-ink px-6 py-3 font-mono text-[13px] uppercase tracking-wide text-index transition-transform hover:-translate-y-0.5"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-index/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              <span className="relative">Open the pipeline →</span>
            </Link>
            <Link
              href="/bias"
              className="rounded-sm border border-ink/20 px-6 py-3 font-mono text-[13px] uppercase tracking-wide text-ink transition-colors hover:bg-manila/30"
            >
              View bias audit
            </Link>
          </div>
        </div>
        <div className="flex justify-center md:justify-end">
          <ResumeScan />
        </div>
      </div>
      </div>
    </section>
  );
}
