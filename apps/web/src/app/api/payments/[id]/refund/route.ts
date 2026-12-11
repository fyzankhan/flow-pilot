import { NextResponse } from "next/server";
import { InvalidPaymentTransitionError, parsePaymentId, PaymentNotFoundError, refundPayment } from "@/backend/services/payment.service";
export const runtime = "nodejs";
export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) { try { return NextResponse.json(await refundPayment(parsePaymentId((await context.params).id))); } catch (error) { if (error instanceof PaymentNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 }); if (error instanceof InvalidPaymentTransitionError) return NextResponse.json({ message: error.message }, { status: 409 }); console.error("Payment refund error", error); return NextResponse.json({ message: "Unable to refund payment" }, { status: 500 }); } }
