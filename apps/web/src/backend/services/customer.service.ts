import { QueryFailedError } from "typeorm";
import { getDataSource } from "@/backend/database/data-source";
import { Customer } from "@/backend/entities/customer.entity";
import { createCustomerSchema, type CreateCustomerInput } from "@/backend/validations/customer.validation";
import { dispatchBusinessEvent } from "@/backend/services/n8n.service";
export class CustomerConflictError extends Error {}
function isUnique(error: unknown) { return error instanceof QueryFailedError && (error as QueryFailedError & { driverError?: { code?: string } }).driverError?.code === "23505"; }
export async function createCustomer(input: CreateCustomerInput) { const data = createCustomerSchema.parse(input); const repository = (await getDataSource()).getRepository<Customer>("Customer"); try { const customer = await repository.save(repository.create(data)); void dispatchBusinessEvent("customer.created", String(customer.id), { customerId: customer.id, status: customer.status }); return customer; } catch (error) { if (isUnique(error)) throw new CustomerConflictError("A customer with this email already exists"); throw error; } }
