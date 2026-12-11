import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { deleteSubscriptionPlan, getSubscriptionPlan, parsePlanId, SubscriptionPlanNotFoundError, SubscriptionPlanSlugConflictError, updateSubscriptionPlan } from "@/backend/services/subscription-plan.service";
import { updateSubscriptionPlanSchema } from "@/backend/validations/subscription-plan.validation";

export const runtime = "nodejs";

function errorResponse(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 });
  if (error instanceof SubscriptionPlanNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 });
  if (error instanceof SubscriptionPlanSlugConflictError) return NextResponse.json({ message: error.message }, { status: 409 });
  console.error("Subscription plan API error", error);
  return NextResponse.json({ message: "Unable to process subscription plan request" }, { status: 500 });
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    return NextResponse.json(await getSubscriptionPlan(parsePlanId((await context.params).id)));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const input = updateSubscriptionPlanSchema.parse(await request.json());
    return NextResponse.json(await updateSubscriptionPlan(parsePlanId((await context.params).id), input));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await deleteSubscriptionPlan(parsePlanId((await context.params).id));
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
