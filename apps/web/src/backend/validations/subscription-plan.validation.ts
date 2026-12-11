import { z } from "zod";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const featureSchema = z.string().trim().min(1).max(160);

export const createSubscriptionPlanSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(140).regex(slugPattern, "Slug must use lowercase letters, numbers and hyphens"),
  description: z.string().trim().max(2000).nullable().optional().transform((value) => value || null),
  price: z.coerce.number().finite().min(0).max(9999999999.99),
  currency: z.string().trim().length(3).transform((value) => value.toUpperCase()),
  durationDays: z.coerce.number().int().positive().max(36500),
  features: z.array(featureSchema).max(50).default([]),
  isActive: z.boolean().default(true),
});

export const updateSubscriptionPlanSchema = createSubscriptionPlanSchema.partial().refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const subscriptionPlanListSchema = z.object({
  search: z.string().trim().max(120).optional(),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(10),
  sortBy: z.enum(["name", "price", "durationDays", "createdAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const fakerPlanSchema = z.object({
  count: z.coerce.number().int().min(0).max(50).default(0),
  includeDefaults: z.boolean().default(true),
});

export type CreateSubscriptionPlanInput = z.infer<typeof createSubscriptionPlanSchema>;
export type UpdateSubscriptionPlanInput = z.infer<typeof updateSubscriptionPlanSchema>;
export type SubscriptionPlanListInput = z.infer<typeof subscriptionPlanListSchema>;
