import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { generateNotifications } from "@/backend/services/faker.service";
import { fakerNotificationSchema } from "@/backend/validations/notification.validation";
export const runtime = "nodejs";
export async function POST(request: Request) { if (process.env.NODE_ENV === "production") return NextResponse.json({ message: "Not found" }, { status: 404 }); try { const { count } = fakerNotificationSchema.parse(await request.json()); return NextResponse.json(await generateNotifications(count), { status: 201 }); } catch (error) { if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 }); console.error("Notification faker API error", error); return NextResponse.json({ message: "Unable to generate notifications" }, { status: 500 }); } }
