"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** A trailing accent alongside the native cursor (never replaces it — no
 *  `cursor: none`) that grows into a small diamond stamp-mark over anything
 *  interactive, echoing the brass approval stamp used throughout the site.
 *  Fine-pointer devices only, and skipped entirely under reduced motion. */
export default function StampCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (reduceMotion || !finePointer) return;

    const dot = dotRef.current;
    const mark = markRef.current;
    if (!dot || !mark) return;

    const moveDot = gsap.quickTo(dot, "x", { duration: 0.1, ease: "power2.out" });
    const moveDotY = gsap.quickTo(dot, "y", { duration: 0.1, ease: "power2.out" });
    const moveMark = gsap.quickTo(mark, "x", { duration: 0.35, ease: "power3.out" });
    const moveMarkY = gsap.quickTo(mark, "y", { duration: 0.35, ease: "power3.out" });

    let visible = false;
    function show() {
      if (visible) return;
      visible = true;
      gsap.to([dot, mark], { opacity: 1, duration: 0.2 });
    }

    function onMove(e: MouseEvent) {
      show();
      moveDot(e.clientX);
      moveDotY(e.clientY);
      moveMark(e.clientX);
      moveMarkY(e.clientY);
    }

    function onOver(e: MouseEvent) {
      const target = e.target as HTMLElement;
      const interactive = target.closest(
        "a, button, [role='button'], input, select, [data-cursor-hover]"
      );
      gsap.to(mark, {
        scale: interactive ? 1.9 : 1,
        opacity: interactive ? 0.55 : 0.85,
        duration: 0.25,
        ease: "power2.out",
      });
    }

    function onLeaveWindow() {
      visible = false;
      gsap.to([dot, mark], { opacity: 0, duration: 0.2 });
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    document.documentElement.addEventListener("mouseleave", onLeaveWindow);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeaveWindow);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-stamp opacity-0 mix-blend-multiply md:block"
      />
      <div
        ref={markRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[3px] border border-stamp opacity-0 md:block"
      />
    </>
  );
}
