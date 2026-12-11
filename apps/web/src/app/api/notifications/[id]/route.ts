import { NextResponse } from "next/server";
import { getNotification, parseNotificationId } from "@/backend/services/notification.service";
export const runtime = "nodejs";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) { try { return NextResponse.json(await getNotification(parseNotificationId((await context.params).id))); } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : "Unable to load notification" }, { status: 404 }); } }
