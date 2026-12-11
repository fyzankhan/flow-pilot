import { QueryFailedError } from "typeorm";
import { SubscriptionPlan } from "@/backend/entities/subscription-plan.entity";
import {
  createSubscriptionPlanSchema,
  subscriptionPlanListSchema,
  updateSubscriptionPlanSchema,
  type CreateSubscriptionPlanInput,
  type SubscriptionPlanListInput,
  type UpdateSubscriptionPlanInput,
} from "@/backend/validations/subscription-plan.validation";
import {
  findSubscriptionPlanById,
  findSubscriptionPlanBySlug,
  findSubscriptionPlans,
  getSubscriptionPlanRepository,
  saveSubscriptionPlan,
  softDeleteSubscriptionPlan,
} from "@/backend/repositories/subscription-plan.repository";

export class SubscriptionPlanNotFoundError extends Error {}
export class SubscriptionPlanSlugConflictError extends Error {}

function isUniqueViolation(error: unknown) {
  return (
    error instanceof QueryFailedError &&
    (error as QueryFailedError & { driverError?: { code?: string } })
      .driverError?.code === "23505"
  );
}

export async function listSubscriptionPlans(input: unknown) {
  const filters = subscriptionPlanListSchema.parse(
    input,
  ) as SubscriptionPlanListInput;
  const result = await findSubscriptionPlans(filters);
  return {
    ...result,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.ceil(result.total / filters.pageSize),
  };
}

export async function getSubscriptionPlan(id: number) {
  const plan = await findSubscriptionPlanById(id);
  if (!plan)
    throw new SubscriptionPlanNotFoundError("Subscription plan not found");
  return plan;
}

export async function createSubscriptionPlan(
  input: CreateSubscriptionPlanInput,
) {
  const data = createSubscriptionPlanSchema.parse(input);
  if (await findSubscriptionPlanBySlug(data.slug))
    throw new SubscriptionPlanSlugConflictError(
      "A subscription plan with this slug already exists",
    );
  try {
    const repository = await getSubscriptionPlanRepository();
    return await saveSubscriptionPlan(
      repository.create({ ...data, price: data.price.toFixed(2) }),
    );
  } catch (error) {
    if (isUniqueViolation(error))
      throw new SubscriptionPlanSlugConflictError(
        "A subscription plan with this slug already exists",
      );
    throw error;
  }
}

export async function updateSubscriptionPlan(
  id: number,
  input: UpdateSubscriptionPlanInput,
) {
  const data = updateSubscriptionPlanSchema.parse(input);
  const plan = await getSubscriptionPlan(id);
  if (
    data.slug &&
    data.slug !== plan.slug &&
    (await findSubscriptionPlanBySlug(data.slug))
  )
    throw new SubscriptionPlanSlugConflictError(
      "A subscription plan with this slug already exists",
    );
  Object.assign(plan, data);
  try {
    return await saveSubscriptionPlan(plan);
  } catch (error) {
    if (isUniqueViolation(error))
      throw new SubscriptionPlanSlugConflictError(
        "A subscription plan with this slug already exists",
      );
    throw error;
  }
}

export async function deleteSubscriptionPlan(id: number) {
  await getSubscriptionPlan(id);
  await softDeleteSubscriptionPlan(id);
}

export function parsePlanId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1)
    throw new SubscriptionPlanNotFoundError("Subscription plan not found");
  return id;
}
