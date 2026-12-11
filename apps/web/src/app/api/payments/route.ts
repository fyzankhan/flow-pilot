import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getDataSource } from "@/backend/database/data-source";
import { Customer } from "@/backend/entities/customer.entity";
import { Subscription } from "@/backend/entities/subscription.entity";
import { createPayment, getPaymentSummary, listPayments, PaymentConflictError, PaymentNotFoundError } from "@/backend/services/payment.service";
import { createPaymentSchema } from "@/backend/validations/payment.validation";

export const runtime = "nodejs";
function errorResponse(error: unknown) { if (error instanceof ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 }); if (error instanceof PaymentNotFoundError) return NextResponse.json({ message: error.message }, { status: 404 }); if (error instanceof PaymentConflictError) return NextResponse.json({ message: error.message }, { status: 409 }); console.error("Payments API error", error); return NextResponse.json({ message: "Unable to process payment request" }, { status: 500 }); }
export async function GET(request: Request) { try { const url = new URL(request.url); if (url.searchParams.get("summary") === "true") return NextResponse.json(await getPaymentSummary()); if (url.searchParams.get("options") === "true") { const dataSource = await getDataSource(); const [customers, subscriptions] = await Promise.all([dataSource.getRepository<Customer>("Customer").find({ order: { lastName: "ASC", firstName: "ASC" } }), dataSource.getRepository<Subscription>("Subscription").find({ order: { createdAt: "DESC" } })]); return NextResponse.json({ customers, subscriptions }); } return NextResponse.json(await listPayments(Object.fromEntries(url.searchParams.entries()))); } catch (error) { return errorResponse(error); } }
export async function POST(request: Request) { try { return NextResponse.json(await createPayment(createPaymentSchema.parse(await request.json())), { status: 201 }); } catch (error) { return errorResponse(error); } }
