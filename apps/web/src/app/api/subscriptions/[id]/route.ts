import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSubscription, parseSubscriptionId, SubscriptionConflictError, SubscriptionNotFoundError, updateSubscription } from "@/backend/services/subscription.service";
import { updateSubscriptionSchema } from "@/backend/validations/subscription.validation";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
function errorResponse(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 });
  if (error instanceof SubscriptionNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 });
  if (error instanceof SubscriptionConflictError) return NextResponse.json({ message: error.message }, { status: 409 });
  console.error("Subscription API error", error); return NextResponse.json({ message: "Unable to process subscription request" }, { status: 500 });
}
export async function GET(_request: Request, context: Context) { try { return NextResponse.json(await getSubscription(parseSubscriptionId((await context.params).id))); } catch (error) { return errorResponse(error); } }
export async function PATCH(request: Request, context: Context) { try { return NextResponse.json(await updateSubscription(parseSubscriptionId((await context.params).id), updateSubscriptionSchema.parse(await request.json()))); } catch (error) { return errorResponse(error); } }
