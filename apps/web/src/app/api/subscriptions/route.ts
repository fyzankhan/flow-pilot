import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createSubscription, listSubscriptions, SubscriptionConflictError, SubscriptionNotFoundError } from "@/backend/services/subscription.service";
import { createSubscriptionSchema } from "@/backend/validations/subscription.validation";
import { getDataSource } from "@/backend/database/data-source";
import { Customer } from "@/backend/entities/customer.entity";
import { SubscriptionPlan } from "@/backend/entities/subscription-plan.entity";

export const runtime = "nodejs";

function errorResponse(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 });
  if (error instanceof SubscriptionNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 });
  if (error instanceof SubscriptionConflictError) return NextResponse.json({ message: error.message }, { status: 409 });
  console.error("Subscriptions API error", error);
  return NextResponse.json({ message: "Unable to process subscription request" }, { status: 500 });
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const params = Object.fromEntries(url.searchParams.entries());
    if (url.searchParams.get("options") === "true") {
      const dataSource = await getDataSource();
      const [customers, plans] = await Promise.all([
        dataSource.getRepository<Customer>("Customer").find({ order: { lastName: "ASC", firstName: "ASC" } }),
        dataSource.getRepository<SubscriptionPlan>("SubscriptionPlan").find({ where: { isActive: true }, order: { name: "ASC" } }),
      ]);
      return NextResponse.json({ customers, plans });
    }
    if (url.searchParams.get("summary") === "true") {
      const { getSubscriptionSummary } = await import("@/backend/services/subscription.service");
      return NextResponse.json(await getSubscriptionSummary());
    }
    return NextResponse.json(await listSubscriptions(params));
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try { return NextResponse.json(await createSubscription(createSubscriptionSchema.parse(await request.json())), { status: 201 }); } catch (error) { return errorResponse(error); }
}
