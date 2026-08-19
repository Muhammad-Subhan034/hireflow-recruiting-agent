import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { listCandidates, updateCandidateStage, insertAuditEvent } from "@/lib/db";
import { STAGES, type Stage } from "@/lib/types";

export const runtime = "nodejs";

const VALID_STAGES = new Set(STAGES.map((s) => s.id));

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const toStage = body?.toStage as Stage | undefined;
  const note = body?.note as string | undefined;

  if (!toStage || !VALID_STAGES.has(toStage)) {
    return NextResponse.json({ error: "Invalid stage" }, { status: 400 });
  }

  const candidates = await listCandidates();
  const candidate = candidates.find((c) => c.id === id);
  if (!candidate) {
    return NextResponse.json({ error: "Candidate not found" }, { status: 404 });
  }

  const fromStage = candidate.stage;
  await updateCandidateStage(id, toStage);

  // Every transition is human-initiated from the UI's confirmation modal — this
  // route is never called automatically by the scoring pipeline, which is the HITL
  // gate: the model can score, but only a person can advance or reject.
  await insertAuditEvent({
    id: randomUUID(),
    candidateId: id,
    candidateName: candidate.name,
    actor: "human",
    action: toStage === "rejected" ? "rejected" : "advanced",
    fromStage,
    toStage,
    note,
    timestamp: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
