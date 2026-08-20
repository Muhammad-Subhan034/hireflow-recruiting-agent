import Board from "@/components/pipeline/Board";
import Reveal from "@/components/Reveal";

export default function PipelinePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <Reveal as="p" className="font-mono text-[11px] uppercase tracking-widest text-stamp">
        Pipeline
      </Reveal>
      <Reveal as="h1" className="mt-3 font-display text-4xl text-ink md:text-5xl">
        Score, review, decide.
      </Reveal>
      <Reveal as="p" className="mt-4 max-w-2xl text-ink-soft" delay={0.05}>
        Every candidate lands in <strong>New</strong> straight from the classifier.
        Moving them anywhere else is always a click you make, not one Hireflow makes
        for you.
      </Reveal>
      <Reveal variant="clip-wipe" delay={0.1} className="mt-10">
        <Board />
      </Reveal>
    </main>
  );
}
