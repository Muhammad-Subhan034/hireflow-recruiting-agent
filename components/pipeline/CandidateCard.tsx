import type { Candidate, Stage } from "@/lib/types";

const LABEL_TONE: Record<string, string> = {
  strong: "text-clearance",
  possible: "text-stamp",
  weak: "text-redline",
};

export default function CandidateCard({
  candidate,
  nextStage,
  onAdvance,
  onReject,
}: {
  candidate: Candidate;
  nextStage?: Stage;
  onAdvance?: () => void;
  onReject?: () => void;
}) {
  const label = candidate.score >= 78 ? "strong" : candidate.score >= 45 ? "possible" : "weak";

  return (
    <div className="rounded-sm border border-ink/12 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-ink">{candidate.name}</p>
          <p className="text-xs text-ink-soft">{candidate.jdTitle}</p>
        </div>
        <span className={`font-mono text-sm font-semibold ${LABEL_TONE[label]}`}>
          {candidate.score}
        </span>
      </div>
      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-soft">
        {candidate.rationale}
      </p>
      {(onAdvance || onReject) && (
        <div className="mt-3 flex gap-2">
          {onAdvance && nextStage && (
            <button
              onClick={onAdvance}
              className="flex-1 rounded-sm bg-clearance px-2 py-1.5 font-mono text-[11px] uppercase tracking-wide text-index"
            >
              Advance →
            </button>
          )}
          {onReject && (
            <button
              onClick={onReject}
              className="rounded-sm border border-redline/40 px-2 py-1.5 font-mono text-[11px] uppercase tracking-wide text-redline"
            >
              Reject
            </button>
          )}
        </div>
      )}
    </div>
  );
}
