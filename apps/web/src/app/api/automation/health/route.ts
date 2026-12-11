import { NextResponse } from "next/server";
import { getDataSource } from "@/backend/database/data-source";
import { unauthorized } from "@/backend/utils/automation-api";
export const runtime = "nodejs";
export async function GET(request: Request) { const denied = unauthorized(request); if (denied) return denied; try { await (await getDataSource()).query("SELECT 1"); return NextResponse.json({ ok: true, service: "automation-lab", timestamp: new Date().toISOString() }); } catch { return NextResponse.json({ ok: false, message: "Automation database unavailable" }, { status: 503 }); } }
