import { NextResponse } from "next/server";
import { PaymentNotFoundError, getPayment, parsePaymentId } from "@/backend/services/payment.service";
export const runtime = "nodejs";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) { try { return NextResponse.json(await getPayment(parsePaymentId((await context.params).id))); } catch (error) { if (error instanceof PaymentNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 }); console.error("Payment API error", error); return NextResponse.json({ message: "Unable to load payment" }, { status: 500 }); } }
