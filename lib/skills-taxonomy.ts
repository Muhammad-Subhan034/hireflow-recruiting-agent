/** A small controlled skills vocabulary shared between resume parsing, JD authoring,
 *  and the classifier's feature extraction — keeps scoring explainable instead of a
 *  black box, which matters more for a hiring tool than raw accuracy. */
export const SKILLS_TAXONOMY = [
  "typescript", "javascript", "python", "go", "rust", "java", "sql", "graphql",
  "react", "next.js", "node.js", "postgres", "redis", "kafka", "docker", "kubernetes",
  "aws", "gcp", "terraform", "ci/cd", "system design", "microservices",
  "excel", "sql server", "tableau", "power bi", "looker", "a/b testing", "statistics",
  "seo", "content strategy", "campaign management", "crm", "salesforce", "hubspot",
  "figma", "user research", "copywriting", "project management", "stakeholder management",
] as const;

export const SENIORITY_KEYWORDS: Record<"junior" | "mid" | "senior" | "staff", string[]> = {
  junior: ["junior", "associate", "entry-level", "intern"],
  mid: ["mid-level", "mid level"],
  senior: ["senior", "sr.", "lead"],
  staff: ["staff", "principal", "head of", "director"],
};

export const SENIORITY_RANK = { junior: 0, mid: 1, senior: 2, staff: 3 } as const;

export function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  return SKILLS_TAXONOMY.filter((skill) => lower.includes(skill));
}

export function extractYearsExperience(text: string): number {
  const matches = [...text.matchAll(/(\d{1,2})\+?\s*(?:years|yrs)/gi)];
  if (matches.length === 0) return 0;
  return Math.max(...matches.map((m) => parseInt(m[1], 10)));
}

export function extractSeniority(text: string): keyof typeof SENIORITY_RANK {
  const lower = text.toLowerCase();
  if (SENIORITY_KEYWORDS.staff.some((k) => lower.includes(k))) return "staff";
  if (SENIORITY_KEYWORDS.senior.some((k) => lower.includes(k))) return "senior";
  if (SENIORITY_KEYWORDS.mid.some((k) => lower.includes(k))) return "mid";
  if (SENIORITY_KEYWORDS.junior.some((k) => lower.includes(k))) return "junior";
  return "mid";
}

export const EDUCATION_TIERS: Record<"tier1" | "tier2" | "tier3", string[]> = {
  tier1: ["mit", "stanford", "cmu", "berkeley", "lums", "nust"],
  tier2: ["state university", "fast-nuces", "comsats", "giki"],
  tier3: [],
};

export function extractEducationTier(text: string): "tier1" | "tier2" | "tier3" {
  const lower = text.toLowerCase();
  if (EDUCATION_TIERS.tier1.some((k) => lower.includes(k))) return "tier1";
  if (EDUCATION_TIERS.tier2.some((k) => lower.includes(k))) return "tier2";
  return "tier3";
}
