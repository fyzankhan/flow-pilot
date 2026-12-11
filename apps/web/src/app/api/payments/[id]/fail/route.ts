import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { InvalidPaymentTransitionError, markPaymentFailed, parsePaymentId, PaymentNotFoundError } from "@/backend/services/payment.service";
import { failureReasonSchema } from "@/backend/validations/payment.validation";
export const runtime = "nodejs";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) { try { const { failureReason } = failureReasonSchema.parse(await request.json()); return NextResponse.json(await markPaymentFailed(parsePaymentId((await context.params).id), failureReason)); } catch (error) { if (error instanceof ZodError) return NextResponse.json({ message: "Failure reason is required", issues: error.issues }, { status: 400 }); if (error instanceof PaymentNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 }); if (error instanceof InvalidPaymentTransitionError) return NextResponse.json({ message: error.message }, { status: 409 }); console.error("Payment failure error", error); return NextResponse.json({ message: "Unable to mark payment failed" }, { status: 500 }); } }
