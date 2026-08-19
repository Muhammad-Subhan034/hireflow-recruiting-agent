import {
  extractSkills,
  extractYearsExperience,
  extractSeniority,
  SENIORITY_RANK,
} from "./skills-taxonomy";
import type { FeatureVector } from "./classifier";
import type { JobDescription } from "./types";

export type ExtractedProfile = {
  skills: string[];
  years: number;
  seniority: keyof typeof SENIORITY_RANK;
};

export function extractProfile(text: string): ExtractedProfile {
  return {
    skills: extractSkills(text),
    years: extractYearsExperience(text),
    seniority: extractSeniority(text),
  };
}

export type FeatureBreakdown = {
  vector: FeatureVector;
  matchedSkills: string[];
  missingSkills: string[];
  candidateYears: number;
  requiredYears: number;
  candidateSeniority: string;
  requiredSeniority: string;
};

export function buildFeatures(resumeText: string, jd: JobDescription): FeatureBreakdown {
  const candidate = extractProfile(resumeText);
  const required = extractProfile(jd.text);

  const requiredSkills = required.skills.length > 0 ? required.skills : candidate.skills.slice(0, 1);
  const matchedSkills = requiredSkills.filter((s) => candidate.skills.includes(s));
  const missingSkills = requiredSkills.filter((s) => !candidate.skills.includes(s));
  const skillsOverlapRatio = requiredSkills.length
    ? matchedSkills.length / requiredSkills.length
    : 0;

  const yearsDelta = Math.max(-5, Math.min(10, candidate.years - required.years));

  const candidateRank = SENIORITY_RANK[candidate.seniority];
  const requiredRank = SENIORITY_RANK[required.seniority];
  const seniorityGap = Math.max(-3, Math.min(3, candidateRank - requiredRank));
  const seniorityMatch = candidateRank >= requiredRank ? 1 : 0;

  const extraSkills = Math.max(
    0,
    Math.min(10, candidate.skills.length - matchedSkills.length)
  );

  return {
    vector: {
      skillsOverlapRatio,
      yearsDelta,
      seniorityMatch,
      seniorityGap,
      extraSkills,
    },
    matchedSkills,
    missingSkills,
    candidateYears: candidate.years,
    requiredYears: required.years,
    candidateSeniority: candidate.seniority,
    requiredSeniority: required.seniority,
  };
}
