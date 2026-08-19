import Link from "next/link";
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
];

export default function FeatureGrid() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <Reveal as="p" className="font-mono text-[11px] uppercase tracking-widest text-stamp">
        What's actually running
      </Reveal>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {FEATURES.map((feature, i) => (
          <Reveal key={feature.href} delay={i * 0.05}>
            <Link
              href={feature.href}
              className="group block h-full rounded-sm border border-ink/12 bg-white p-7 transition-colors hover:border-ink/25"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl text-ink">{feature.title}</h3>
                <span className="font-mono text-ink-soft transition-transform group-hover:translate-x-1">
                  →
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{feature.body}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
