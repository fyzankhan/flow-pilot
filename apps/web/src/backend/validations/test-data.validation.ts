import { z } from "zod";

export const testDataTargetSchema = z.enum(["all", "plans", "customers", "subscriptions", "payments"]);
export const testDataGenerateSchema = z.object({
  target: testDataTargetSchema.default("all"),
  quantities: z.object({ plans: z.coerce.number().int().min(0).max(100), customers: z.coerce.number().int().min(0).max(1000), subscriptions: z.coerce.number().int().min(0).max(1000), payments: z.coerce.number().int().min(0).max(1000) }).default({ plans: 3, customers: 100, subscriptions: 80, payments: 150 }),
});
export const defaultTestDataQuantities = { plans: 3, customers: 100, subscriptions: 80, payments: 150 } as const;
