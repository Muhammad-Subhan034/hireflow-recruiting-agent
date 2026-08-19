import { NextResponse } from "next/server";
import { listRequestLog } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const log = await listRequestLog();
  return NextResponse.json({ log });
}
