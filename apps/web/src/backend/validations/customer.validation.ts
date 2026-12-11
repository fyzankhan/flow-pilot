import { z } from "zod";
import { CustomerGender, CustomerStatus } from "@/backend/enums/customer.enums";
export const createCustomerSchema = z.object({ firstName: z.string().trim().min(1).max(100), lastName: z.string().trim().min(1).max(100), email: z.string().trim().email().max(255).transform((value) => value.toLowerCase()), phone: z.string().trim().max(30).nullable().optional().default(null), gender: z.nativeEnum(CustomerGender).nullable().optional().default(null), country: z.string().trim().max(100).nullable().optional().default(null), city: z.string().trim().max(100).nullable().optional().default(null), status: z.nativeEnum(CustomerStatus).default(CustomerStatus.ACTIVE), isVerified: z.boolean().default(false) });
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
