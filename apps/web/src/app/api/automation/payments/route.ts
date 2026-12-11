import { NextResponse } from "next/server"; import { listPayments } from "@/backend/services/payment.service"; import { unauthorized, automationError } from "@/backend/utils/automation-api";
export const runtime = "nodejs";
export async function GET(request: Request) { const denied = unauthorized(request); if (denied) return denied; try { const url = new URL(request.url); return NextResponse.json(await listPayments(Object.fromEntries(url.searchParams.entries()))); } catch (error) { return automationError(error); } }
