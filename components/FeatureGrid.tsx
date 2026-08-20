"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import gsap from "gsap";
import Reveal from "./Reveal";

const FEATURES = [
  {
    href: "/pipeline",
    title: "Pipeline board",
    body: "A real kanban of candidates moving through screening, interview, and offer — with an approval gate on every transition.",
    accent: "stamp",
  },
  {
    href: "/bias",
    title: "Bias & fairness audit",
    body: "Score distributions grouped by proxy fields, checked against the four-fifths rule so disparate impact doesn't hide in the average.",
    accent: "redline",
  },
  {
    href: "/evals",
    title: "Classifier evals",
    body: "Precision, recall, and a confusion matrix computed against a held-out labeled set — not a vibe check.",
    accent: "clearance",
  },
  {
    href: "/monitoring",
    title: "Live monitoring",
    body: "Every scoring request logged with latency and outcome, so drift is something you can see, not guess at.",
    accent: "manila-line",
  },
] as const;

const ACCENT_VAR: Record<(typeof FEATURES)[number]["accent"], string> = {
  stamp: "var(--stamp)",
  redline: "var(--redline)",
  clearance: "var(--clearance)",
  "manila-line": "var(--manila-line)",
};

// Gentle tilt-toward-cursor, in the same spirit as a card sliding to face
// whoever's looking at the folder. Skipped on touch devices.
function onCardMove(e: MouseEvent<HTMLAnchorElement>) {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const px = (e.clientX - rect.left) / rect.width - 0.5;
  const py = (e.clientY - rect.top) / rect.height - 0.5;
  gsap.to(card, {
    rotateX: py * -4,
    rotateY: px * 4,
    duration: 0.4,
    ease: "power2.out",
    transformPerspective: 800,
  });
}

function onCardLeave(e: MouseEvent<HTMLAnchorElement>) {
  gsap.to(e.currentTarget, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" });
}

export default function FeatureGrid() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <Reveal as="p" className="font-mono text-[11px] uppercase tracking-widest text-stamp">
        What's actually running
      </Reveal>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {FEATURES.map((feature, i) => (
          <Reveal key={feature.href} delay={i * 0.05} variant="clip-wipe">
            <Link
              href={feature.href}
              onMouseMove={onCardMove}
              onMouseLeave={onCardLeave}
              style={{ ["--accent" as string]: ACCENT_VAR[feature.accent] }}
              className="group relative block h-full overflow-hidden rounded-sm border border-ink/12 bg-white p-7 [transform-style:preserve-3d] transition-colors duration-300 hover:border-[var(--accent)]/50 hover:shadow-[0_18px_40px_-22px_var(--accent)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-ink/[0.05] to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              <div className="relative flex items-center justify-between">
                <h3 className="font-display text-2xl text-ink">{feature.title}</h3>
                <span className="font-mono text-ink-soft transition-transform group-hover:translate-x-1">
                  →
                </span>
              </div>
              <p className="relative mt-3 text-sm leading-relaxed text-ink-soft">{feature.body}</p>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
