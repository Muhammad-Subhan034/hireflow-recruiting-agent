import evalMetrics from "@/data/eval-metrics.json";
import { modelMeta } from "@/lib/classifier";
import StatTile from "@/components/charts/StatTile";
import ConfusionMatrix from "@/components/charts/ConfusionMatrix";
import Reveal from "@/components/Reveal";

export default function EvalsPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <Reveal as="p" className="font-mono text-[11px] uppercase tracking-widest text-stamp">
        Classifier evals
      </Reveal>
      <Reveal as="h1" className="mt-3 font-display text-4xl text-ink md:text-5xl">
        Real numbers, held-out set.
      </Reveal>
      <Reveal as="p" className="mt-4 max-w-2xl text-ink-soft" delay={0.05}>
        A logistic regression trained on {modelMeta.trainedOn.toLocaleString()} labeled
        examples ({modelMeta.featureNames.join(", ")}), evaluated on a{" "}
        {evalMetrics.testSize}-record held-out split it never trained on. This page
        reads directly from{" "}
        <code className="rounded bg-manila/25 px-1.5 py-0.5 font-mono text-[13px]">
          data/eval-metrics.json
        </code>
        , regenerated every time{" "}
        <code className="rounded bg-manila/25 px-1.5 py-0.5 font-mono text-[13px]">
          ml/train_classifier.py
        </code>{" "}
        runs.
      </Reveal>

      <Reveal variant="stamp-in" className="mt-10 grid gap-4 sm:grid-cols-3">
        <StatTile label="Accuracy (held-out)" value={`${Math.round(evalMetrics.accuracy * 100)}%`} />
        <StatTile label="Train / test split" value={`${evalMetrics.trainSize} / ${evalMetrics.testSize}`} />
        <StatTile label="Classes" value={evalMetrics.classes.join(" / ")} />
      </Reveal>

      <Reveal variant="clip-wipe" className="mt-10 overflow-hidden rounded-sm border border-ink/12 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-manila/20 font-mono text-[11px] uppercase tracking-wide text-ink-soft">
            <tr>
              <th className="px-5 py-3">Class</th>
              <th className="px-5 py-3">Precision</th>
              <th className="px-5 py-3">Recall</th>
              <th className="px-5 py-3">F1</th>
              <th className="px-5 py-3">Support</th>
            </tr>
          </thead>
          <tbody>
            {evalMetrics.perClass.map((row) => (
              <tr key={row.label} className="border-t border-ink/8">
                <td className="px-5 py-3 font-medium text-ink">{row.label}</td>
                <td className="px-5 py-3 font-mono tabular-nums">{row.precision.toFixed(2)}</td>
                <td className="px-5 py-3 font-mono tabular-nums">{row.recall.toFixed(2)}</td>
                <td className="px-5 py-3 font-mono tabular-nums">{row.f1.toFixed(2)}</td>
                <td className="px-5 py-3 font-mono tabular-nums">{row.support}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      <Reveal variant="stamp-in" className="mt-10 rounded-sm border border-ink/12 bg-white p-7">
        <h2 className="font-display text-2xl text-ink">Confusion matrix</h2>
        <p className="mt-1 text-sm text-ink-soft">
          The &ldquo;possible&rdquo; class is genuinely the hardest to separate from
          its neighbors — expected for an ordinal weak/possible/strong problem, and
          visible honestly here rather than smoothed over.
        </p>
        <div className="mt-6">
          <ConfusionMatrix classes={evalMetrics.classes} matrix={evalMetrics.confusionMatrix} />
        </div>
      </Reveal>
    </main>
  );
}
