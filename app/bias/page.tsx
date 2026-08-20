import { generateHistoricalDataset } from "@/lib/synthetic-history";
import { runFairnessCheck } from "@/lib/bias-audit";
import StatTile from "@/components/charts/StatTile";
import GroupBarChart, { type BarDatum } from "@/components/charts/GroupBarChart";
import Reveal from "@/components/Reveal";

const CATEGORICAL = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"];
const ORDINAL_BLUE = { tier1: "#1c5cab", tier2: "#3987e5", tier3: "#86b6ef" };

const TIER_LABEL: Record<string, string> = {
  tier1: "Tier 1 school",
  tier2: "Tier 2 school",
  tier3: "Tier 3 school",
};
const GROUP_LABEL: Record<string, string> = {
  groupA: "Group A",
  groupB: "Group B",
  groupC: "Group C",
  groupD: "Group D",
};

export const dynamic = "force-dynamic";

export default function BiasPage() {
  const dataset = generateHistoricalDataset();
  const schoolCheck = runFairnessCheck(dataset, "schoolTier");
  const originCheck = runFairnessCheck(dataset, "nameOriginProxy");

  const schoolBars: BarDatum[] = schoolCheck.groups.map((g) => ({
    key: g.group,
    label: TIER_LABEL[g.group] ?? g.group,
    value: g.advancedRate,
    n: g.n,
    color: ORDINAL_BLUE[g.group as keyof typeof ORDINAL_BLUE] ?? "#3987e5",
  }));

  const originBars: BarDatum[] = originCheck.groups.map((g, i) => ({
    key: g.group,
    label: GROUP_LABEL[g.group] ?? g.group,
    value: g.advancedRate,
    n: g.n,
    color: CATEGORICAL[i % CATEGORICAL.length],
  }));

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <Reveal as="p" className="font-mono text-[11px] uppercase tracking-widest text-stamp">
        Bias & fairness audit
      </Reveal>
      <Reveal as="h1" className="mt-3 font-display text-4xl text-ink md:text-5xl">
        Every score, checked for disparate impact.
      </Reveal>
      <Reveal
        as="p"
        className="mt-4 max-w-2xl text-ink-soft"
        delay={0.05}
      >
        Computed live from {dataset.length} historical candidate records, scored by
        the same classifier used in the pipeline. The four-fifths rule flags a group
        if its advancement rate falls below 80% of the highest-advancing group&rsquo;s
        rate — the threshold used in real adverse-impact analysis.
      </Reveal>

      <Reveal variant="stamp-in" className="mt-10 grid gap-4 sm:grid-cols-3">
        <StatTile label="Records audited" value={String(dataset.length)} />
        <StatTile
          label="Impact ratio — school tier"
          value={schoolCheck.impactRatio.toFixed(2)}
          tone={schoolCheck.flagged ? "critical" : "good"}
          hint={schoolCheck.flagged ? "Below 0.80 — flagged" : "Clears 0.80"}
        />
        <StatTile
          label="Impact ratio — origin proxy"
          value={originCheck.impactRatio.toFixed(2)}
          tone={originCheck.flagged ? "critical" : "good"}
          hint={originCheck.flagged ? "Below 0.80 — flagged" : "Clears 0.80"}
        />
      </Reveal>

      <Reveal variant="clip-wipe" className="mt-12 rounded-sm border border-ink/12 bg-white p-7">
        <h2 className="font-display text-2xl text-ink">Advancement rate by school tier</h2>
        <p className="mt-1 text-sm text-ink-soft">Ordinal — darker means a more selective tier.</p>
        <div className="mt-6">
          <GroupBarChart data={schoolBars} legend={false} />
        </div>
      </Reveal>

      <Reveal variant="clip-wipe" className="mt-6 rounded-sm border border-ink/12 bg-white p-7">
        <h2 className="font-display text-2xl text-ink">Advancement rate by name-origin proxy</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Nominal groups — synthetic proxy fields, not real protected-class data.
        </p>
        <div className="mt-6">
          <GroupBarChart data={originBars} />
        </div>
        {originCheck.flagged && (
          <div className="mt-6 rounded-sm border border-redline/30 bg-redline-soft px-4 py-3 text-sm text-redline">
            <strong>Flagged:</strong> {GROUP_LABEL[originCheck.groups.sort((a, b) => a.advancedRate - b.advancedRate)[0].group]} advances
            at {originCheck.impactRatio.toFixed(2)}× the top group&rsquo;s rate. The
            classifier never sees this field — the gap traces back to correlated
            input features (skills-overlap, years of experience) in the sourcing
            pipeline, which is exactly the kind of hidden disparate impact this
            audit exists to surface.
          </div>
        )}
      </Reveal>
    </main>
  );
}
