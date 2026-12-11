import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { generateAutomationLogs } from "@/backend/services/faker.service";
import { fakerAutomationLogSchema } from "@/backend/validations/automation-log.validation";
export const runtime = "nodejs";
export async function POST(request: Request) { if (process.env.NODE_ENV === "production") return NextResponse.json({ message: "Not found" }, { status: 404 }); try { const { count } = fakerAutomationLogSchema.parse(await request.json()); return NextResponse.json(await generateAutomationLogs(count), { status: 201 }); } catch (error) { if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 }); console.error("Automation log faker API error", error); return NextResponse.json({ message: "Unable to generate automation logs" }, { status: 500 }); } }
