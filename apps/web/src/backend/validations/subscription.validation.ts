import { z } from "zod";
import { SubscriptionStatus } from "@/backend/enums/subscription.enums";

export const createSubscriptionSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  planId: z.coerce.number().int().positive(),
  status: z.nativeEnum(SubscriptionStatus).default(SubscriptionStatus.PENDING),
  startsAt: z.coerce.date().default(() => new Date()),
  autoRenew: z.boolean().default(false),
});

export const updateSubscriptionSchema = z.object({
  autoRenew: z.boolean().optional(),
});

export const subscriptionListSchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.nativeEnum(SubscriptionStatus).optional(),
  planId: z.coerce.number().int().positive().optional(),
  expiresBefore: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(10),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const fakerSubscriptionSchema = z.object({ count: z.coerce.number().int().min(10).max(100).default(10) });

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
export type SubscriptionListInput = z.infer<typeof subscriptionListSchema>;
