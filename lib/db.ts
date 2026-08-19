import { neon } from "@neondatabase/serverless";
import type { Candidate, AuditEvent, Stage } from "./types";

const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;

let schemaReady: Promise<void> | null = null;

function ensureSchema(): Promise<void> {
  if (!sql) return Promise.resolve();
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS candidates (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          resume_text TEXT NOT NULL,
          jd_id TEXT NOT NULL,
          jd_title TEXT NOT NULL,
          score INTEGER NOT NULL,
          rationale TEXT NOT NULL,
          model_source TEXT NOT NULL,
          stage TEXT NOT NULL,
          school_tier TEXT NOT NULL,
          name_origin_proxy TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS audit_events (
          id TEXT PRIMARY KEY,
          candidate_id TEXT NOT NULL,
          candidate_name TEXT NOT NULL,
          actor TEXT NOT NULL,
          action TEXT NOT NULL,
          from_stage TEXT,
          to_stage TEXT,
          note TEXT,
          timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS request_log (
          id TEXT PRIMARY KEY,
          candidate_name TEXT NOT NULL,
          jd_title TEXT NOT NULL,
          score INTEGER NOT NULL,
          label TEXT NOT NULL,
          model_source TEXT NOT NULL,
          latency_ms INTEGER NOT NULL,
          rationale_from_llm BOOLEAN NOT NULL,
          timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })();
  }
  return schemaReady;
}

// In-memory fallback so `npm run dev` works with no DATABASE_URL configured yet.
const memCandidates: Candidate[] = [];
const memAudit: AuditEvent[] = [];

function rowToCandidate(r: Record<string, unknown>): Candidate {
  return {
    id: r.id as string,
    name: r.name as string,
    email: r.email as string,
    resumeText: r.resume_text as string,
    jdId: r.jd_id as string,
    jdTitle: r.jd_title as string,
    score: r.score as number,
    rationale: r.rationale as string,
    modelSource: r.model_source as Candidate["modelSource"],
    stage: r.stage as Stage,
    proxy: {
      schoolTier: r.school_tier as Candidate["proxy"]["schoolTier"],
      nameOriginProxy: r.name_origin_proxy as Candidate["proxy"]["nameOriginProxy"],
    },
    createdAt: new Date(r.created_at as string).toISOString(),
  };
}

export async function listCandidates(): Promise<Candidate[]> {
  await ensureSchema();
  if (!sql) return [...memCandidates].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const rows = await sql`SELECT * FROM candidates ORDER BY created_at DESC`;
  return rows.map(rowToCandidate);
}

export async function insertCandidate(c: Candidate): Promise<void> {
  await ensureSchema();
  if (!sql) {
    memCandidates.push(c);
    return;
  }
  await sql`
    INSERT INTO candidates (id, name, email, resume_text, jd_id, jd_title, score, rationale, model_source, stage, school_tier, name_origin_proxy, created_at)
    VALUES (${c.id}, ${c.name}, ${c.email}, ${c.resumeText}, ${c.jdId}, ${c.jdTitle}, ${c.score}, ${c.rationale}, ${c.modelSource}, ${c.stage}, ${c.proxy.schoolTier}, ${c.proxy.nameOriginProxy}, ${c.createdAt})
  `;
}

export async function updateCandidateStage(id: string, stage: Stage): Promise<void> {
  await ensureSchema();
  if (!sql) {
    const candidate = memCandidates.find((c) => c.id === id);
    if (candidate) candidate.stage = stage;
    return;
  }
  await sql`UPDATE candidates SET stage = ${stage} WHERE id = ${id}`;
}

export async function listAuditEvents(): Promise<AuditEvent[]> {
  await ensureSchema();
  if (!sql) return [...memAudit].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
  const rows = await sql`SELECT * FROM audit_events ORDER BY timestamp DESC LIMIT 200`;
  return rows.map((r) => ({
    id: r.id as string,
    candidateId: r.candidate_id as string,
    candidateName: r.candidate_name as string,
    actor: r.actor as AuditEvent["actor"],
    action: r.action as string,
    fromStage: r.from_stage as Stage | undefined,
    toStage: r.to_stage as Stage | undefined,
    note: r.note as string | undefined,
    timestamp: new Date(r.timestamp as string).toISOString(),
  }));
}

export async function insertAuditEvent(e: AuditEvent): Promise<void> {
  await ensureSchema();
  if (!sql) {
    memAudit.push(e);
    return;
  }
  await sql`
    INSERT INTO audit_events (id, candidate_id, candidate_name, actor, action, from_stage, to_stage, note, timestamp)
    VALUES (${e.id}, ${e.candidateId}, ${e.candidateName}, ${e.actor}, ${e.action}, ${e.fromStage ?? null}, ${e.toStage ?? null}, ${e.note ?? null}, ${e.timestamp})
  `;
}

export type RequestLogEntry = {
  id: string;
  candidateName: string;
  jdTitle: string;
  score: number;
  label: string;
  modelSource: string;
  latencyMs: number;
  rationaleFromLlm: boolean;
  timestamp: string;
};

const memRequestLog: RequestLogEntry[] = [];

export async function insertRequestLog(e: RequestLogEntry): Promise<void> {
  await ensureSchema();
  if (!sql) {
    memRequestLog.push(e);
    return;
  }
  await sql`
    INSERT INTO request_log (id, candidate_name, jd_title, score, label, model_source, latency_ms, rationale_from_llm, timestamp)
    VALUES (${e.id}, ${e.candidateName}, ${e.jdTitle}, ${e.score}, ${e.label}, ${e.modelSource}, ${e.latencyMs}, ${e.rationaleFromLlm}, ${e.timestamp})
  `;
}

export async function listRequestLog(): Promise<RequestLogEntry[]> {
  await ensureSchema();
  if (!sql)
    return [...memRequestLog].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
  const rows = await sql`SELECT * FROM request_log ORDER BY timestamp DESC LIMIT 200`;
  return rows.map((r) => ({
    id: r.id as string,
    candidateName: r.candidate_name as string,
    jdTitle: r.jd_title as string,
    score: r.score as number,
    label: r.label as string,
    modelSource: r.model_source as string,
    latencyMs: r.latency_ms as number,
    rationaleFromLlm: r.rationale_from_llm as boolean,
    timestamp: new Date(r.timestamp as string).toISOString(),
  }));
}

export const usingLiveDb = Boolean(sql);
