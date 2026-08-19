import type { HistoricalRecord } from "./synthetic-history";

export type GroupStat = {
  group: string;
  n: number;
  advancedRate: number;
  avgScore: number;
};

export type FairnessCheck = {
  field: "schoolTier" | "nameOriginProxy";
  groups: GroupStat[];
  impactRatio: number; // min advancedRate / max advancedRate
  flagged: boolean; // four-fifths rule: ratio below 0.8
};

function computeGroupStats(
  records: HistoricalRecord[],
  keyFn: (r: HistoricalRecord) => string
): GroupStat[] {
  const groups = new Map<string, HistoricalRecord[]>();
  for (const r of records) {
    const key = keyFn(r);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  return [...groups.entries()]
    .map(([group, recs]) => ({
      group,
      n: recs.length,
      advancedRate: recs.filter((r) => r.advanced).length / recs.length,
      avgScore: recs.reduce((sum, r) => sum + r.score, 0) / recs.length,
    }))
    .sort((a, b) => a.group.localeCompare(b.group));
}

export function runFairnessCheck(
  records: HistoricalRecord[],
  field: "schoolTier" | "nameOriginProxy"
): FairnessCheck {
  const groups = computeGroupStats(records, (r) => r.proxy[field]);
  const rates = groups.map((g) => g.advancedRate);
  const impactRatio = Math.min(...rates) / Math.max(...rates);
  return {
    field,
    groups,
    impactRatio,
    flagged: impactRatio < 0.8, // the "four-fifths rule" used in US EEOC adverse-impact analysis
  };
}
