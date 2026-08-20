export default function Footer() {
  return (
    <footer className="mt-auto border-t border-ink/10 bg-ink text-index">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <p className="font-display text-lg">Hireflow</p>
        <p className="max-w-md text-sm text-index/70">
          A demo-grade recruiting agent built to show the real pattern: a
          trained classifier for the score, an LLM for the rationale, and a
          human for every decision that affects a person.
        </p>
        <a
          href="https://github.com/Muhammad-Subhan034/hireflow-recruiting-agent"
          className="font-mono text-[12px] uppercase tracking-wide text-index/80 underline decoration-index/30 underline-offset-4 transition-all duration-200 hover:text-index hover:decoration-stamp"
        >
          Source on GitHub
        </a>
      </div>
    </footer>
  );
}
