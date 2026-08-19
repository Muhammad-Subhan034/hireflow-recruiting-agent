export type Stage = "new" | "screening" | "interview" | "offer" | "rejected";

export const STAGES: { id: Stage; label: string }[] = [
  { id: "new", label: "New" },
  { id: "screening", label: "Screening" },
  { id: "interview", label: "Interview" },
  { id: "offer", label: "Offer" },
  { id: "rejected", label: "Rejected" },
];

/** Synthetic demographic proxy fields — never real protected-class data.
 *  Used only to demonstrate disparate-impact monitoring on synthetic records. */
export type DemographicProxy = {
  schoolTier: "tier1" | "tier2" | "tier3";
  nameOriginProxy: "groupA" | "groupB" | "groupC" | "groupD";
};

export type Candidate = {
  id: string;
  name: string;
  email: string;
  resumeText: string;
  jdId: string;
  jdTitle: string;
  score: number;
  rationale: string;
  modelSource: "fine-tuned" | "heuristic-fallback";
  stage: Stage;
  proxy: DemographicProxy;
  createdAt: string;
};

export type AuditEvent = {
  id: string;
  candidateId: string;
  candidateName: string;
  actor: "human" | "system";
  action: string;
  fromStage?: Stage;
  toStage?: Stage;
  note?: string;
  timestamp: string;
};

export type JobDescription = {
  id: string;
  title: string;
  text: string;
};
