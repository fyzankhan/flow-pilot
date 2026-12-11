import { NextResponse } from "next/server";
import { getDataSource } from "@/backend/database/data-source";
import { CustomerStatus } from "@/backend/enums/customer.enums";
import { z } from "zod";
import { createCustomer, CustomerConflictError } from "@/backend/services/customer.service";
import { createCustomerSchema } from "@/backend/validations/customer.validation";
export const runtime = "nodejs";
const querySchema = z.object({ search: z.string().trim().max(120).optional(), status: z.nativeEnum(CustomerStatus).optional(), page: z.coerce.number().int().positive().default(1), pageSize: z.coerce.number().int().positive().max(100).default(10) });
export async function GET(request: Request) {
  try { const query = querySchema.parse(Object.fromEntries(new URL(request.url).searchParams.entries())); const repository = (await getDataSource()).getRepository("Customer"); const qb = repository.createQueryBuilder("customer").where("1 = 1"); if (query.search) qb.andWhere(`(customer."firstName" ILIKE :search OR customer."lastName" ILIKE :search OR customer.email ILIKE :search)`, { search: `%${query.search}%` }); if (query.status) qb.andWhere("customer.status = :status", { status: query.status }); const [items, total] = await qb.orderBy("customer.createdAt", "DESC").skip((query.page - 1) * query.pageSize).take(query.pageSize).getManyAndCount(); return NextResponse.json({ items, total, page: query.page, pageSize: query.pageSize, totalPages: Math.ceil(total / query.pageSize) }); } catch (error) { if (error instanceof z.ZodError) return NextResponse.json({ message: "Invalid customer query", issues: error.issues }, { status: 400 }); console.error("Customers API error", error); return NextResponse.json({ message: "Unable to load customers" }, { status: 500 }); }
}
export async function POST(request: Request) { try { return NextResponse.json(await createCustomer(createCustomerSchema.parse(await request.json())), { status: 201 }); } catch (error) { if (error instanceof z.ZodError) return NextResponse.json({ message: "Validation failed", issues: error.issues }, { status: 400 }); if (error instanceof CustomerConflictError) return NextResponse.json({ message: error.message }, { status: 409 }); console.error("Customer creation API error", error); return NextResponse.json({ message: "Unable to create customer" }, { status: 500 }); } }
