import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createNotification, getNotificationStats, listNotifications, NotificationConflictError, NotificationNotFoundError } from "@/backend/services/notification.service";
import { createNotificationSchema } from "@/backend/validations/notification.validation";
export const runtime = "nodejs";
function errors(error: unknown) { if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 }); if (error instanceof NotificationNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 }); if (error instanceof NotificationConflictError) return NextResponse.json({ message: error.message }, { status: 409 }); console.error("Notifications API error", error); return NextResponse.json({ message: "Unable to process notification request" }, { status: 500 }); }
export async function GET(request: Request) { try { const url = new URL(request.url); if (url.searchParams.get("summary") === "true") return NextResponse.json(await getNotificationStats()); return NextResponse.json(await listNotifications(Object.fromEntries(url.searchParams.entries()))); } catch (error) { return errors(error); } }
export async function POST(request: Request) { try { return NextResponse.json(await createNotification(createNotificationSchema.parse(await request.json())), { status: 201 }); } catch (error) { return errors(error); } }
