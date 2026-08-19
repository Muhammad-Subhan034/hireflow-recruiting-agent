import weights from "./model/weights.json";

/**
 * Pure-TS inference for the logistic regression trained in ml/train_classifier.py.
 * Feature order must match FEATURE_NAMES in that script:
 *   [skills_overlap_ratio, years_delta, seniority_match, seniority_gap, extra_skills]
 * Training happens in Python (real sklearn training + real held-out eval, see
 * data/eval-metrics.json); inference is reimplemented here so scoring has zero
 * external latency/cost and works even if no model-serving endpoint is configured.
 */

type Weights = {
  featureNames: string[];
  classes: string[];
  featureMeans: number[];
  featureStds: number[];
  weights: number[][];
  bias: number[];
  trainedOn: number;
  seed: number;
};

const W = weights as Weights;

export type FeatureVector = {
  skillsOverlapRatio: number;
  yearsDelta: number;
  seniorityMatch: number;
  seniorityGap: number;
  extraSkills: number;
};

export function toVector(f: FeatureVector): number[] {
  return [f.skillsOverlapRatio, f.yearsDelta, f.seniorityMatch, f.seniorityGap, f.extraSkills];
}

function softmax(logits: number[]): number[] {
  const max = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export type ClassificationResult = {
  label: string;
  probabilities: Record<string, number>;
  score: number; // 0-100 display score derived from class probabilities
};

const SCORE_WEIGHT: Record<string, number> = { weak: 22, possible: 62, strong: 92 };

export function classify(features: FeatureVector): ClassificationResult {
  const x = toVector(features);
  const standardized = x.map((v, i) => (v - W.featureMeans[i]) / W.featureStds[i]);

  const logits = W.classes.map((_, classIdx) => {
    const row = W.weights[classIdx];
    const dot = row.reduce((sum, w, i) => sum + w * standardized[i], 0);
    return dot + W.bias[classIdx];
  });

  const probs = softmax(logits);
  const probabilities: Record<string, number> = {};
  W.classes.forEach((c, i) => (probabilities[c] = probs[i]));

  const topIdx = probs.indexOf(Math.max(...probs));
  const label = W.classes[topIdx];

  const score = Math.round(
    W.classes.reduce((sum, c, i) => sum + probs[i] * SCORE_WEIGHT[c], 0)
  );

  return { label, probabilities, score };
}

export const modelMeta = {
  featureNames: W.featureNames,
  classes: W.classes,
  trainedOn: W.trainedOn,
};
