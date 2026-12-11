import type { Repository } from "typeorm";
import { getDataSource } from "@/backend/database/data-source";
import { Subscription } from "@/backend/entities/subscription.entity";
import { SubscriptionStatus } from "@/backend/enums/subscription.enums";
import type { SubscriptionListInput } from "@/backend/validations/subscription.validation";

function mapSubscriptionRow(row: Record<string, unknown>) {
  return { ...row, customerId: row.customer_id, planId: row.plan_id, startsAt: row.starts_at, expiresAt: row.expires_at, cancelledAt: row.cancelled_at, autoRenew: row.auto_renew, createdAt: row.created_at, updatedAt: row.updated_at };
}

export async function getSubscriptionRepository(): Promise<Repository<Subscription>> {
  return (await getDataSource()).getRepository<Subscription>("Subscription");
}

export async function findSubscriptions(filters: SubscriptionListInput) {
  const repository = await getSubscriptionRepository();
  const conditions: string[] = [];
  const parameters: unknown[] = [];
  const add = (condition: string, value: unknown) => { parameters.push(value); conditions.push(condition.replace("?", `$${parameters.length}`)); };
  if (filters.search) { const value = `%${filters.search}%`; const start = parameters.length + 1; parameters.push(value, value, value, value); conditions.push(`(customer."firstName" ILIKE $${start} OR customer."lastName" ILIKE $${start + 1} OR customer.email ILIKE $${start + 2} OR plan.name ILIKE $${start + 3})`); }
  if (filters.status === SubscriptionStatus.ACTIVE) conditions.push("subscription.status = 'ACTIVE' AND subscription.expires_at > NOW()");
  else if (filters.status === SubscriptionStatus.EXPIRED) conditions.push("(subscription.status = 'EXPIRED' OR (subscription.status = 'ACTIVE' AND subscription.expires_at <= NOW()))");
  else if (filters.status) add("subscription.status = ?", filters.status);
  if (filters.planId) add("subscription.plan_id = ?", filters.planId);
  if (filters.expiresBefore) add("subscription.expires_at <= ?", filters.expiresBefore);
  const where = conditions.length ? conditions.join(" AND ") : "TRUE"; const limitIndex = parameters.length + 1; const offsetIndex = parameters.length + 2;
  const items = await repository.query(`SELECT subscription.*, json_build_object('id', customer.id, 'firstName', customer."firstName", 'lastName', customer."lastName", 'email', customer.email) AS customer, json_build_object('id', plan.id, 'name', plan.name, 'price', plan.price, 'currency', plan.currency, 'durationDays', plan.duration_days) AS plan FROM subscriptions subscription JOIN customers customer ON customer.id = subscription.customer_id JOIN subscription_plans plan ON plan.id = subscription.plan_id WHERE ${where} ORDER BY subscription.expires_at ${filters.sortOrder === "asc" ? "ASC" : "DESC"} LIMIT $${limitIndex} OFFSET $${offsetIndex}`, [...parameters, filters.pageSize, (filters.page - 1) * filters.pageSize]);
  const totalRows = await repository.query(`SELECT COUNT(*)::int AS count FROM subscriptions subscription JOIN customers customer ON customer.id = subscription.customer_id JOIN subscription_plans plan ON plan.id = subscription.plan_id WHERE ${where}`, parameters);
  return { items: items.map(mapSubscriptionRow), total: Number(totalRows[0]?.count ?? 0) };
}

export async function findSubscriptionById(id: number) {
  return (await getSubscriptionRepository()).findOneBy({ id });
}

export async function findSubscriptionDetailsById(id: number) {
  const repository = await getSubscriptionRepository();
  const rows = await repository.query("SELECT subscription.*, json_build_object('id', customer.id, 'firstName', customer.\"firstName\", 'lastName', customer.\"lastName\", 'email', customer.email) AS customer, json_build_object('id', plan.id, 'name', plan.name, 'price', plan.price, 'currency', plan.currency, 'durationDays', plan.duration_days) AS plan FROM subscriptions subscription JOIN customers customer ON customer.id = subscription.customer_id JOIN subscription_plans plan ON plan.id = subscription.plan_id WHERE subscription.id = $1", [id]);
  return rows[0] ? mapSubscriptionRow(rows[0]) : null;
}

export async function saveSubscription(subscription: Subscription) {
  return (await getSubscriptionRepository()).save(subscription);
}

export async function getSubscriptionSummary() {
  const repository = await getSubscriptionRepository();
  const rows = await repository.query("SELECT CASE WHEN status = 'ACTIVE' AND expires_at <= NOW() THEN 'EXPIRED' ELSE status END AS status, COUNT(*)::int AS count FROM subscriptions GROUP BY CASE WHEN status = 'ACTIVE' AND expires_at <= NOW() THEN 'EXPIRED' ELSE status END") as Array<{ status: SubscriptionStatus; count: number }>;
  const upcoming = await repository.query("SELECT subscription.*, json_build_object('id', customer.id, 'firstName', customer.\"firstName\", 'lastName', customer.\"lastName\", 'email', customer.email) AS customer, json_build_object('id', plan.id, 'name', plan.name) AS plan FROM subscriptions subscription JOIN customers customer ON customer.id = subscription.customer_id JOIN subscription_plans plan ON plan.id = subscription.plan_id WHERE subscription.status = $1 AND subscription.expires_at > NOW() AND subscription.expires_at <= NOW() + INTERVAL '30 days' ORDER BY subscription.expires_at ASC LIMIT 5", [SubscriptionStatus.ACTIVE]);
  const distribution = Object.values(SubscriptionStatus).reduce<Record<string, number>>((result, status) => { result[status] = Number(rows.find((row) => row.status === status)?.count ?? 0); return result; }, {});
  return { active: distribution.ACTIVE, expired: distribution.EXPIRED, distribution, upcoming: upcoming.map(mapSubscriptionRow) };
}
