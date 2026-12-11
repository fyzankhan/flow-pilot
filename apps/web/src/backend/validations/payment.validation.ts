import { z } from "zod";
import { PaymentMethod, PaymentStatus } from "@/backend/enums/payment.enums";

export const createPaymentSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  subscriptionId: z.coerce.number().int().positive(),
  transactionReference: z.string().trim().min(3).max(100).optional(),
  amount: z.coerce.number().finite().min(0).max(9999999999.99),
  currency: z.string().trim().length(3).transform((value) => value.toUpperCase()),
  paymentMethod: z.nativeEnum(PaymentMethod),
  metadata: z.record(z.unknown()).nullable().optional().default(null),
});

export const paymentListSchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.nativeEnum(PaymentStatus).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(10),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const failureReasonSchema = z.object({ failureReason: z.string().trim().min(1).max(500) });
export const fakerPaymentSchema = z.object({ count: z.coerce.number().int().min(10).max(100).default(10) });
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type PaymentListInput = z.infer<typeof paymentListSchema>;
