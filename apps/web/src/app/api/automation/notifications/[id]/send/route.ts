import { NextResponse } from "next/server"; import { parseNotificationId, sendNotification } from "@/backend/services/notification.service"; import { unauthorized, automationError } from "@/backend/utils/automation-api";
export const runtime = "nodejs";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) { const denied = unauthorized(request); if (denied) return denied; try { return NextResponse.json(await sendNotification(parseNotificationId((await context.params).id))); } catch (error) { return automationError(error); } }
