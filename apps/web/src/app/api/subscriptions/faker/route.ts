import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { generateSubscriptions } from "@/backend/services/faker.service";
import { fakerSubscriptionSchema } from "@/backend/validations/subscription.validation";
export const runtime = "nodejs";
export async function POST(request: Request) { if (process.env.NODE_ENV === "production") return NextResponse.json({ message: "Not found" }, { status: 404 }); try { const { count } = fakerSubscriptionSchema.parse(await request.json()); return NextResponse.json(await generateSubscriptions(count), { status: 201 }); } catch (error) { if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 }); console.error("Subscription faker API error", error); return NextResponse.json({ message: "Unable to generate subscriptions" }, { status: 500 }); } }
