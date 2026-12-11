import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { generateSubscriptionPlans } from "@/backend/services/faker.service";
import { fakerPlanSchema } from "@/backend/validations/subscription-plan.validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ message: "Not found" }, { status: 404 });
  try {
    const input = fakerPlanSchema.parse(await request.json());
    return NextResponse.json(await generateSubscriptionPlans(input.count, input.includeDefaults), { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 });
    console.error("Subscription plan faker API error", error);
    return NextResponse.json({ message: "Unable to generate subscription plans" }, { status: 500 });
  }
}
