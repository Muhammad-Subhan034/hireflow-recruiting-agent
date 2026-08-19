import { classify, type FeatureVector } from "./classifier";
import type { DemographicProxy } from "./types";

/** Deterministic PRNG so the "historical" seed dataset is stable across restarts/deploys. */
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCHOOL_TIERS: DemographicProxy["schoolTier"][] = ["tier1", "tier2", "tier3"];
const NAME_ORIGIN_GROUPS: DemographicProxy["nameOriginProxy"][] = [
  "groupA",
  "groupB",
  "groupC",
  "groupD",
];

export type HistoricalRecord = {
  id: string;
  proxy: DemographicProxy;
  vector: FeatureVector;
  score: number;
  label: string;
  advanced: boolean;
};

/**
 * Generates a synthetic "historical hiring" dataset for the bias/fairness audit.
 *
 * Important: the classifier (lib/classifier.ts) scores every record identically from
 * its feature vector regardless of the proxy fields — it never sees them. The bias
 * this dataset demonstrates comes from upstream sourcing correlation instead: groupC
 * candidates were historically drawn from a pipeline with systematically thinner
 * skills-overlap and experience features (a stand-in for a real, well-documented
 * failure mode — biased sourcing funnels producing disparate outcomes even through a
 * feature-blind scorer) — which is exactly the kind of disparate impact a four-fifths
 * check is supposed to catch even when no one wrote a biased rule anywhere.
 */
export function generateHistoricalDataset(n = 220, seed = 1337): HistoricalRecord[] {
  const rng = mulberry32(seed);
  const records: HistoricalRecord[] = [];

  for (let i = 0; i < n; i++) {
    const schoolTier = SCHOOL_TIERS[Math.floor(rng() * SCHOOL_TIERS.length)];
    const nameOriginProxy = NAME_ORIGIN_GROUPS[Math.floor(rng() * NAME_ORIGIN_GROUPS.length)];

    // Sourcing-pipeline skew: groupC candidates draw from a slightly thinner
    // upstream funnel on average. This is the "hidden" correlation the audit exists
    // to surface — nothing in the classifier itself references this group.
    const sourcingPenalty = nameOriginProxy === "groupC" ? 0.14 : 0;

    const skillsOverlapRatio = Math.max(0, Math.min(1, rng() * 0.9 + 0.08 - sourcingPenalty));
    const yearsDelta = rng() * 12 - 5 - sourcingPenalty * 8;
    const seniorityGap = Math.round(rng() * 4 - 2);
    const seniorityMatch = seniorityGap >= 0 ? 1 : 0;
    const extraSkills = Math.max(0, Math.min(10, Math.round(rng() * 8 - sourcingPenalty * 6)));

    const vector: FeatureVector = {
      skillsOverlapRatio,
      yearsDelta,
      seniorityMatch,
      seniorityGap,
      extraSkills,
    };

    const result = classify(vector);
    records.push({
      id: `hist-${i}`,
      proxy: { schoolTier, nameOriginProxy },
      vector,
      score: result.score,
      label: result.label,
      advanced: result.label !== "weak",
    });
  }

  return records;
}
