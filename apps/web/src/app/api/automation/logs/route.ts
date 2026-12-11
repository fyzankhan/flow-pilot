import { NextResponse } from "next/server";
import { createAutomationLog } from "@/backend/services/automation-log.service";
import { unauthorized, automationError } from "@/backend/utils/automation-api";
import { createAutomationLogSchema } from "@/backend/validations/automation-log.validation";
export const runtime = "nodejs";
export async function POST(request: Request) { const denied = unauthorized(request); if (denied) return denied; try { return NextResponse.json(await createAutomationLog(createAutomationLogSchema.parse(await request.json())), { status: 201 }); } catch (error) { return automationError(error); } }
