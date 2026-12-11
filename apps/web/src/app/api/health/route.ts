import { NextResponse } from "next/server";
import { verifyDatabaseHealth } from "@/backend/services/database-health.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    await verifyDatabaseHealth();
    return NextResponse.json({ status: "ok", database: "connected" }, { status: 200 });
  } catch {
    return NextResponse.json({ status: "error", database: "unavailable" }, { status: 503 });
  }
}
