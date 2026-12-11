import type { FindOptionsWhere, Repository } from "typeorm";
import { getDataSource } from "@/backend/database/data-source";
import { SubscriptionPlan } from "@/backend/entities/subscription-plan.entity";
import type { SubscriptionPlanListInput } from "@/backend/validations/subscription-plan.validation";

export async function getSubscriptionPlanRepository(): Promise<
  Repository<SubscriptionPlan>
> {
  return (await getDataSource()).getRepository<SubscriptionPlan>(
    "SubscriptionPlan",
  );
}

export async function findSubscriptionPlans(
  filters: SubscriptionPlanListInput,
) {
  const repository = await getSubscriptionPlanRepository();
  const sortColumns = {
    name: "plan.name",
    price: "plan.price",
    durationDays: "plan.duration_days",
    createdAt: "plan.created_at",
  } as const;
  const query = repository
    .createQueryBuilder("plan")
    .orderBy(
      sortColumns[filters.sortBy],
      filters.sortOrder.toUpperCase() as "ASC" | "DESC",
    );
  if (filters.search)
    query.andWhere(
      "(plan.name ILIKE :search OR plan.slug ILIKE :search OR plan.description ILIKE :search)",
      { search: `%${filters.search}%` },
    );
  if (filters.isActive !== undefined)
    query.andWhere("plan.is_active = :isActive", {
      isActive: filters.isActive,
    });
  query.skip((filters.page - 1) * filters.pageSize).take(filters.pageSize);
  const [items, total] = await query.getManyAndCount();
  return { items, total };
}

export async function findSubscriptionPlanById(id: number) {
  return (await getSubscriptionPlanRepository()).findOneBy({ id });
}

export async function findSubscriptionPlanBySlug(slug: string) {
  return (await getSubscriptionPlanRepository()).findOne({
    where: { slug } as FindOptionsWhere<SubscriptionPlan>,
  });
}

export async function saveSubscriptionPlan(plan: SubscriptionPlan) {
  return (await getSubscriptionPlanRepository()).save(plan);
}

export async function softDeleteSubscriptionPlan(id: number) {
  return (await getSubscriptionPlanRepository()).softDelete(id);
}
