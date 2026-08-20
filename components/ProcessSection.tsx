import Reveal from "./Reveal";

const STEPS = [
  {
    n: "01",
    title: "Drop in a resume",
    body: "PDF or DOCX, parsed server-side into structured fields — no manual re-typing.",
  },
  {
    n: "02",
    title: "Classifier scores it",
    body: "A model trained on labeled hire/no-hire pairs — not just embedding similarity — scores the match against the role.",
  },
  {
    n: "03",
    title: "You make the call",
    body: "The candidate lands on the pipeline board. Advancing or rejecting is always a deliberate human click.",
  },
  {
    n: "04",
    title: "Every action is audited",
    body: "Score distributions, overrides, and outcomes are logged so bias and drift can be checked, not assumed.",
  },
];

export default function ProcessSection() {
  return (
    <section className="border-t border-ink/10 bg-manila/15">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <Reveal as="p" className="font-mono text-[11px] uppercase tracking-widest text-stamp">
          How it moves
        </Reveal>
        <div className="mt-10 grid gap-px overflow-hidden rounded-sm border border-ink/10 bg-ink/10 md:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal
              key={step.n}
              delay={i * 0.08}
              variant="stamp-in"
              className="bg-index p-6"
            >
              <span className="font-display text-3xl text-manila-line">{step.n}</span>
              <h3 className="mt-4 font-display text-xl text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
