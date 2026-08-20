import { listRequestLog, usingLiveDb } from "@/lib/db";
import StatTile from "@/components/charts/StatTile";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export default async function MonitoringPage() {
  const log = await listRequestLog();

  const avgLatency = log.length
    ? Math.round(log.reduce((sum, e) => sum + e.latencyMs, 0) / log.length)
    : 0;
  const avgScore = log.length
    ? Math.round(log.reduce((sum, e) => sum + e.score, 0) / log.length)
    : 0;
  const llmRate = log.length
    ? Math.round((log.filter((e) => e.rationaleFromLlm).length / log.length) * 100)
    : 0;

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <Reveal as="p" className="font-mono text-[11px] uppercase tracking-widest text-stamp">
        Live monitoring
      </Reveal>
      <Reveal as="h1" className="mt-3 font-display text-4xl text-ink md:text-5xl">
        Every scoring call, logged.
      </Reveal>
      <Reveal as="p" className="mt-4 max-w-2xl text-ink-soft" delay={0.05}>
        {usingLiveDb
          ? "Reading from the live Postgres request log."
          : "No DATABASE_URL configured — reading from this server's in-memory log, which resets on redeploy."}{" "}
        Score every candidate through the pipeline to see entries appear here.
      </Reveal>

      <Reveal variant="stamp-in" className="mt-10 grid gap-4 sm:grid-cols-4">
        <StatTile label="Requests logged" value={String(log.length)} />
        <StatTile label="Avg. latency" value={`${avgLatency}ms`} />
        <StatTile label="Avg. score" value={String(avgScore)} />
        <StatTile label="Rationale from LLM" value={`${llmRate}%`} hint="rest use the templated fallback" />
      </Reveal>

      <Reveal variant="clip-wipe" className="mt-10 overflow-hidden rounded-sm border border-ink/12 bg-white">
        {log.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-ink-soft">
            No requests yet — score a resume from the pipeline to populate this log.
          </p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-manila/20 font-mono text-[11px] uppercase tracking-wide text-ink-soft">
              <tr>
                <th className="px-5 py-3">Candidate</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Label</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Latency</th>
                <th className="px-5 py-3">Rationale</th>
                <th className="px-5 py-3">When</th>
              </tr>
            </thead>
            <tbody>
              {log.map((e) => (
                <tr key={e.id} className="border-t border-ink/8">
                  <td className="px-5 py-3 font-medium text-ink">{e.candidateName}</td>
                  <td className="px-5 py-3 text-ink-soft">{e.jdTitle}</td>
                  <td className="px-5 py-3 text-ink-soft">{e.label}</td>
                  <td className="px-5 py-3 font-mono tabular-nums">{e.score}</td>
                  <td className="px-5 py-3 font-mono tabular-nums">{e.latencyMs}ms</td>
                  <td className="px-5 py-3 text-ink-soft">
                    {e.rationaleFromLlm ? "LLM" : "fallback"}
                  </td>
                  <td className="px-5 py-3 text-ink-soft">
                    {new Date(e.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Reveal>
    </main>
  );
}
