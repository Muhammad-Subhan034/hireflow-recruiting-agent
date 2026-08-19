"use client";

import { useEffect, useState, useCallback } from "react";
import { STAGES, type Candidate, type Stage } from "@/lib/types";
import CandidateCard from "./CandidateCard";
import ConfirmModal from "./ConfirmModal";
import ScoreForm from "./ScoreForm";

const ORDER: Stage[] = ["new", "screening", "interview", "offer"];

function nextStageFor(stage: Stage): Stage | undefined {
  const idx = ORDER.indexOf(stage);
  if (idx === -1 || idx === ORDER.length - 1) return undefined;
  return ORDER[idx + 1];
}

export default function Board() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<{ candidate: Candidate; toStage: Stage } | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/candidates");
    const data = await res.json();
    setCandidates(data.candidates ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleScored(candidate: Candidate) {
    setCandidates((prev) => [candidate, ...prev]);
  }

  async function confirmTransition() {
    if (!pending) return;
    const { candidate, toStage } = pending;
    setPending(null);
    await fetch(`/api/candidates/${candidate.id}/transition`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toStage }),
    });
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidate.id ? { ...c, stage: toStage } : c))
    );
  }

  return (
    <div>
      <ScoreForm onScored={handleScored} />

      <div className="mt-10 grid gap-4 md:grid-cols-5">
        {STAGES.map((stage) => {
          const items = candidates.filter((c) => c.stage === stage.id);
          return (
            <div key={stage.id} className="rounded-sm border border-ink/10 bg-manila/10 p-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">
                  {stage.label}
                </h3>
                <span className="font-mono text-[11px] text-ink-soft">{items.length}</span>
              </div>
              <div className="space-y-3">
                {loading && <p className="text-xs text-ink-soft">Loading…</p>}
                {!loading && items.length === 0 && (
                  <p className="text-xs text-ink-soft/70">No candidates</p>
                )}
                {items.map((candidate) => {
                  const next = nextStageFor(candidate.stage);
                  return (
                    <CandidateCard
                      key={candidate.id}
                      candidate={candidate}
                      nextStage={next}
                      onAdvance={
                        next ? () => setPending({ candidate, toStage: next }) : undefined
                      }
                      onReject={
                        candidate.stage !== "rejected"
                          ? () => setPending({ candidate, toStage: "rejected" })
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {pending && (
        <ConfirmModal
          title={
            pending.toStage === "rejected"
              ? `Reject ${pending.candidate.name}?`
              : `Advance ${pending.candidate.name} to ${
                  STAGES.find((s) => s.id === pending.toStage)?.label
                }?`
          }
          body="This is logged to the audit trail as a human decision. Hireflow never moves a candidate on its own."
          confirmLabel={pending.toStage === "rejected" ? "Reject candidate" : "Confirm advance"}
          onConfirm={confirmTransition}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
