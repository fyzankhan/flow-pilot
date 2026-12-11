import { NextResponse } from "next/server";
import { requestN8n } from "@/backend/services/n8n.service";
export const runtime = "nodejs";
export async function GET() { try { const response = await requestN8n("healthz", {}, false); return NextResponse.json({ ok: response.ok, n8nStatus: response.status }); } catch { return NextResponse.json({ ok: false, message: "n8n is unavailable" }, { status: 503 }); } }
