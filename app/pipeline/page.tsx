import Board from "@/components/pipeline/Board";

export default function PipelinePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <p className="font-mono text-[11px] uppercase tracking-widest text-stamp">Pipeline</p>
      <h1 className="mt-3 font-display text-4xl text-ink md:text-5xl">
        Score, review, decide.
      </h1>
      <p className="mt-4 max-w-2xl text-ink-soft">
        Every candidate lands in <strong>New</strong> straight from the classifier.
        Moving them anywhere else is always a click you make, not one Hireflow makes
        for you.
      </p>
      <div className="mt-10">
        <Board />
      </div>
    </main>
  );
}
