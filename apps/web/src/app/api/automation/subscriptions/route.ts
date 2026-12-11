import { NextResponse } from "next/server"; import { listSubscriptions } from "@/backend/services/subscription.service"; import { unauthorized, automationError } from "@/backend/utils/automation-api";
export const runtime = "nodejs";
export async function GET(request: Request) { const denied = unauthorized(request); if (denied) return denied; try { const url = new URL(request.url); return NextResponse.json(await listSubscriptions(Object.fromEntries(url.searchParams.entries()))); } catch (error) { return automationError(error); } }
