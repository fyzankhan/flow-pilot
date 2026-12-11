import { NextResponse } from "next/server";
import { z } from "zod";
import { createCustomer } from "@/backend/services/customer.service";
import { createCustomerSchema } from "@/backend/validations/customer.validation";
export const runtime = "nodejs";
export async function POST(request: Request) { try { const data = createCustomerSchema.parse(await request.json()); const customer = await createCustomer(data); return NextResponse.json({ id: customer.id, uuid: customer.uuid, message: "Customer created" }, { status: 201 }); } catch (error) { if (error instanceof z.ZodError) return NextResponse.json({ message: "Please provide a valid name and email", issues: error.issues }, { status: 400 }); console.error("Public signup error", error); return NextResponse.json({ message: "Unable to create customer" }, { status: 500 }); } }
