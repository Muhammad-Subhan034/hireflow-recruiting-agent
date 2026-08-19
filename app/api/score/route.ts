import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { extractResumeText } from "@/lib/resume-parse";
import { buildFeatures } from "@/lib/features";
import { classify } from "@/lib/classifier";
import { hfChat } from "@/lib/hf";
import { getJD } from "@/data/job-descriptions";
import { insertCandidate, insertAuditEvent, insertRequestLog } from "@/lib/db";
import type { Candidate, DemographicProxy } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function templatedRationale(breakdown: ReturnType<typeof buildFeatures>, label: string): string {
  const matched = breakdown.matchedSkills.length
    ? breakdown.matchedSkills.join(", ")
    : "no listed required skills";
  const missing = breakdown.missingSkills.length
    ? breakdown.missingSkills.join(", ")
    : "none";
  return `Classified as "${label}". Matches on ${matched}. Missing: ${missing}. Candidate reports ~${breakdown.candidateYears} yrs experience vs. ${breakdown.requiredYears} required, at ${breakdown.candidateSeniority} level vs. ${breakdown.requiredSeniority} required.`;
}

// Deterministic synthetic proxy assignment for demo purposes only — never derived
// from real protected-class signals, and never used as a classifier input.
function assignSyntheticProxy(seed: string): DemographicProxy {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const tiers: DemographicProxy["schoolTier"][] = ["tier1", "tier2", "tier3"];
  const groups: DemographicProxy["nameOriginProxy"][] = ["groupA", "groupB", "groupC", "groupD"];
  return {
    schoolTier: tiers[hash % tiers.length],
    nameOriginProxy: groups[Math.floor(hash / 7) % groups.length],
  };
}

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const form = await req.formData();
    const file = form.get("resume") as File | null;
    const jdId = String(form.get("jdId") ?? "");
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();

    if (!file || !name || !email) {
      return NextResponse.json(
        { error: "resume file, name, and email are required" },
        { status: 400 }
      );
    }

    const jd = getJD(jdId);
    const resumeText = await extractResumeText(file);
    if (!resumeText.trim()) {
      return NextResponse.json(
        { error: "Could not extract any text from that file" },
        { status: 422 }
      );
    }

    const breakdown = buildFeatures(resumeText, jd);
    const result = classify(breakdown.vector);

    const llmRationale = await hfChat([
      {
        role: "system",
        content:
          "You are a recruiting analyst. Write a 2-sentence, plain-language, defensible rationale for a resume-to-role match score. Be specific about matched and missing skills. No fluff, no restating the score number.",
      },
      {
        role: "user",
        content: `Role: ${jd.title}\nClassifier label: ${result.label} (score ${result.score}/100)\nMatched skills: ${breakdown.matchedSkills.join(", ") || "none"}\nMissing required skills: ${breakdown.missingSkills.join(", ") || "none"}\nCandidate experience: ~${breakdown.candidateYears} yrs, seniority: ${breakdown.candidateSeniority}\nRequired: ~${breakdown.requiredYears} yrs, seniority: ${breakdown.requiredSeniority}`,
      },
    ]);

    const rationale = llmRationale ?? templatedRationale(breakdown, result.label);

    const candidate: Candidate = {
      id: randomUUID(),
      name,
      email,
      resumeText,
      jdId: jd.id,
      jdTitle: jd.title,
      score: result.score,
      rationale,
      modelSource: "fine-tuned",
      stage: "new",
      proxy: assignSyntheticProxy(email),
      createdAt: new Date().toISOString(),
    };

    await insertCandidate(candidate);
    await insertAuditEvent({
      id: randomUUID(),
      candidateId: candidate.id,
      candidateName: candidate.name,
      actor: "system",
      action: "scored",
      toStage: "new",
      note: `Classifier: ${result.label} (${result.score}/100)`,
      timestamp: candidate.createdAt,
    });
    await insertRequestLog({
      id: randomUUID(),
      candidateName: candidate.name,
      jdTitle: jd.title,
      score: result.score,
      label: result.label,
      modelSource: candidate.modelSource,
      latencyMs: Date.now() - start,
      rationaleFromLlm: Boolean(llmRationale),
      timestamp: candidate.createdAt,
    });

    return NextResponse.json({ candidate, breakdown, probabilities: result.probabilities });
  } catch (err) {
    console.error("scoring failed", err);
    const message = err instanceof Error ? err.message : "Scoring failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
