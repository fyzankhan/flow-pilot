import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createSubscriptionPlan, listSubscriptionPlans, SubscriptionPlanSlugConflictError } from "@/backend/services/subscription-plan.service";
import { createSubscriptionPlanSchema } from "@/backend/validations/subscription-plan.validation";

export const runtime = "nodejs";

function errorResponse(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 });
  if (error instanceof SubscriptionPlanSlugConflictError) return NextResponse.json({ message: error.message }, { status: 409 });
  console.error("Subscription plans API error", error);
  return NextResponse.json({ message: "Unable to process subscription plan request" }, { status: 500 });
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    return NextResponse.json(await listSubscriptionPlans(Object.fromEntries(url.searchParams.entries())));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const plan = await createSubscriptionPlan(createSubscriptionPlanSchema.parse(await request.json()));
    return NextResponse.json(plan, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
