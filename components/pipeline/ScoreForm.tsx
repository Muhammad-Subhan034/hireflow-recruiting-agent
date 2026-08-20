"use client";

import { useState, type FormEvent } from "react";
import { JOB_DESCRIPTIONS } from "@/data/job-descriptions";
import type { Candidate } from "@/lib/types";

type ScoreResponse = {
  candidate: Candidate;
  breakdown: {
    matchedSkills: string[];
    missingSkills: string[];
  };
};

export default function ScoreForm({ onScored }: { onScored: (c: Candidate) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ScoreResponse | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    setLastResult(null);
    try {
      const form = new FormData(e.currentTarget);
      const res = await fetch("/api/score", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scoring failed");
      setLastResult(data);
      onScored(data.candidate);
      e.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-sm border border-ink/12 bg-white p-6">
      <h2 className="font-display text-2xl text-ink">Score a candidate</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Drop in a resume (PDF, DOCX, or .txt) and a role — the classifier scores it in
        real time.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">
              Candidate name
            </span>
            <input
              required
              name="name"
              className="mt-1 w-full rounded-sm border border-ink/20 bg-index/40 px-3 py-2 text-sm outline-none focus:border-stamp"
              placeholder="Jordan Lee"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">
              Email
            </span>
            <input
              required
              type="email"
              name="email"
              className="mt-1 w-full rounded-sm border border-ink/20 bg-index/40 px-3 py-2 text-sm outline-none focus:border-stamp"
              placeholder="jordan@example.com"
            />
          </label>
        </div>
        <label className="block">
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">Role</span>
          <select
            name="jdId"
            className="mt-1 w-full rounded-sm border border-ink/20 bg-index/40 px-3 py-2 text-sm outline-none focus:border-stamp"
          >
            {JOB_DESCRIPTIONS.map((jd) => (
              <option key={jd.id} value={jd.id}>
                {jd.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">
            Resume file
          </span>
          <input
            required
            type="file"
            name="resume"
            accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp"
            className="mt-1 block w-full text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-ink file:px-3 file:py-2 file:text-index file:text-xs file:uppercase file:tracking-wide"
          />
          <span className="mt-1 block text-xs text-ink-soft">
            PDF, DOCX, TXT, or a photo/scan (PNG, JPG)
          </span>
        </label>
        <button
          type="submit"
          disabled={busy}
          className="group relative overflow-hidden rounded-sm bg-ink px-5 py-2.5 font-mono text-[13px] uppercase tracking-wide text-index transition-opacity disabled:opacity-50"
        >
          {!busy && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-index/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
            />
          )}
          <span className="relative">{busy ? "Scoring…" : "Score resume"}</span>
        </button>
        {error && <p className="text-sm text-redline">{error}</p>}
      </form>

      {lastResult && (
        <div className="mt-6 rounded-sm border border-clearance/30 bg-clearance-soft/60 p-4">
          <p className="font-mono text-[11px] uppercase tracking-wide text-clearance">
            {lastResult.candidate.name} — {lastResult.candidate.score}/100
          </p>
          <p className="mt-2 text-sm text-ink">{lastResult.candidate.rationale}</p>
        </div>
      )}
    </div>
  );
}
