import { EntityManager, QueryFailedError } from "typeorm";
import { getDataSource } from "@/backend/database/data-source";
import { Customer } from "@/backend/entities/customer.entity";
import { SubscriptionPlan } from "@/backend/entities/subscription-plan.entity";
import { Subscription } from "@/backend/entities/subscription.entity";
import { SubscriptionStatus } from "@/backend/enums/subscription.enums";
import { findSubscriptionById, findSubscriptionDetailsById, findSubscriptions, getSubscriptionRepository, getSubscriptionSummary, saveSubscription } from "@/backend/repositories/subscription.repository";
import { createSubscriptionSchema, subscriptionListSchema, updateSubscriptionSchema, type CreateSubscriptionInput, type SubscriptionListInput, type UpdateSubscriptionInput } from "@/backend/validations/subscription.validation";
import { dispatchBusinessEvent } from "@/backend/services/n8n.service";

export class SubscriptionNotFoundError extends Error {}
export class SubscriptionConflictError extends Error {}
export class InvalidSubscriptionTransitionError extends Error {}

function isUniqueViolation(error: unknown) { return error instanceof QueryFailedError && (error as QueryFailedError & { driverError?: { code?: string } }).driverError?.code === "23505"; }
function isForeignKeyViolation(error: unknown) { return error instanceof QueryFailedError && (error as QueryFailedError & { driverError?: { code?: string } }).driverError?.code === "23503"; }
function effectiveStatus(subscription: Pick<Subscription, "status" | "expiresAt">) { return subscription.status === SubscriptionStatus.ACTIVE && subscription.expiresAt <= new Date() ? SubscriptionStatus.EXPIRED : subscription.status; }
function expiryDate(start: Date, durationDays: number) { const expiry = new Date(start); expiry.setUTCDate(expiry.getUTCDate() + durationDays); return expiry; }

export async function listSubscriptions(input: unknown) {
  const filters = subscriptionListSchema.parse(input) as SubscriptionListInput;
  const result = await findSubscriptions(filters);
  return { ...result, items: result.items.map((item: Subscription) => ({ ...item, effectiveStatus: effectiveStatus(item) })), page: filters.page, pageSize: filters.pageSize, totalPages: Math.ceil(result.total / filters.pageSize) };
}

export async function getSubscription(id: number) {
  const subscription = await findSubscriptionDetailsById(id) as Subscription | null;
  if (!subscription) throw new SubscriptionNotFoundError("Subscription not found");
  return { ...subscription, effectiveStatus: effectiveStatus(subscription) };
}

export async function createSubscription(input: CreateSubscriptionInput) {
  const data = createSubscriptionSchema.parse(input);
  const dataSource = await getDataSource();
  const customer = await dataSource.getRepository<Customer>("Customer").findOneBy({ id: data.customerId });
  const plan = await dataSource.getRepository<SubscriptionPlan>("SubscriptionPlan").findOneBy({ id: data.planId });
  if (!customer) throw new SubscriptionNotFoundError("Customer not found");
  if (!plan || !plan.isActive) throw new SubscriptionConflictError("An active subscription plan is required");
  const repository = await getSubscriptionRepository();
  const subscription = repository.create({ customerId: data.customerId, planId: data.planId, status: data.status, price: plan.price, currency: plan.currency, startsAt: data.startsAt, expiresAt: expiryDate(data.startsAt, plan.durationDays), cancelledAt: null, autoRenew: data.autoRenew });
  try { const created = await saveSubscription(subscription); void dispatchBusinessEvent("subscription.created", String(created.id), { subscriptionId: created.id, customerId: created.customerId, planId: created.planId, status: created.status }); return created; } catch (error) { if (isUniqueViolation(error)) throw new SubscriptionConflictError("Customer already has an active subscription"); if (isForeignKeyViolation(error)) throw new SubscriptionNotFoundError("Customer or plan not found"); throw error; }
}

export async function updateSubscription(id: number, input: UpdateSubscriptionInput) {
  const data = updateSubscriptionSchema.parse(input);
  const subscription = await findSubscriptionById(id);
  if (!subscription) throw new SubscriptionNotFoundError("Subscription not found");
  Object.assign(subscription, data);
  return saveSubscription(subscription);
}

async function withLockedSubscription<T>(id: number, callback: (subscription: Subscription, plan: SubscriptionPlan, manager: EntityManager) => Promise<T>) {
  const dataSource = await getDataSource();
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect(); await queryRunner.startTransaction();
  try {
    const subscription = await queryRunner.manager.getRepository<Subscription>("Subscription").findOne({ where: { id }, lock: { mode: "pessimistic_write" } });
    if (!subscription) throw new SubscriptionNotFoundError("Subscription not found");
    const plan = await queryRunner.manager.getRepository<SubscriptionPlan>("SubscriptionPlan").findOneBy({ id: subscription.planId });
    if (!plan) throw new SubscriptionConflictError("Subscription plan not found");
    const result = await callback(subscription, plan, queryRunner.manager);
    await queryRunner.commitTransaction(); return result;
  } catch (error) { await queryRunner.rollbackTransaction(); if (isUniqueViolation(error)) throw new SubscriptionConflictError("Customer already has an active subscription"); throw error; } finally { await queryRunner.release(); }
}

export async function activateSubscription(id: number) {
  return withLockedSubscription(id, async (subscription, plan, manager) => {
    if (![SubscriptionStatus.PENDING, SubscriptionStatus.EXPIRED].includes(subscription.status)) throw new InvalidSubscriptionTransitionError("Only pending or expired subscriptions can be activated");
    const active = await manager.getRepository<Subscription>("Subscription").findOne({ where: { customerId: subscription.customerId, status: SubscriptionStatus.ACTIVE } });
    if (active) throw new SubscriptionConflictError("Customer already has an active subscription");
    const now = new Date(); subscription.status = SubscriptionStatus.ACTIVE; subscription.startsAt = now; subscription.expiresAt = expiryDate(now, plan.durationDays); subscription.cancelledAt = null;
    return manager.getRepository<Subscription>("Subscription").save(subscription);
  });
}

export async function renewSubscription(id: number) {
  const renewed = await withLockedSubscription(id, async (subscription, plan, manager) => {
    if (![SubscriptionStatus.ACTIVE, SubscriptionStatus.EXPIRED, SubscriptionStatus.CANCELLED].includes(subscription.status)) throw new InvalidSubscriptionTransitionError("Only active, expired or cancelled subscriptions can be renewed");
    const active = await manager.getRepository<Subscription>("Subscription").findOne({ where: { customerId: subscription.customerId, status: SubscriptionStatus.ACTIVE } });
    if (active && active.id !== subscription.id) throw new SubscriptionConflictError("Customer already has an active subscription");
    const start = subscription.expiresAt > new Date() ? subscription.expiresAt : new Date(); subscription.status = SubscriptionStatus.ACTIVE; subscription.startsAt = start; subscription.expiresAt = expiryDate(start, plan.durationDays); subscription.cancelledAt = null;
    return manager.getRepository<Subscription>("Subscription").save(subscription);
  }); void dispatchBusinessEvent("subscription.renewed", String(renewed.id), { subscriptionId: renewed.id, customerId: renewed.customerId, status: renewed.status, expiresAt: renewed.expiresAt }); return renewed;
}

export async function cancelSubscription(id: number) {
  const cancelled = await withLockedSubscription(id, async (subscription, _plan, manager) => {
    if (![SubscriptionStatus.PENDING, SubscriptionStatus.ACTIVE].includes(subscription.status)) throw new InvalidSubscriptionTransitionError("Only pending or active subscriptions can be cancelled");
    subscription.status = SubscriptionStatus.CANCELLED; subscription.cancelledAt = new Date();
    return manager.getRepository<Subscription>("Subscription").save(subscription);
  }); void dispatchBusinessEvent("subscription.cancelled", String(cancelled.id), { subscriptionId: cancelled.id, customerId: cancelled.customerId, status: cancelled.status }); return cancelled;
}

export async function expireSubscription(id: number) {
  return withLockedSubscription(id, async (subscription, _plan, manager) => {
    if (subscription.status === SubscriptionStatus.EXPIRED) return subscription;
    if (subscription.status !== SubscriptionStatus.ACTIVE || subscription.expiresAt > new Date()) throw new InvalidSubscriptionTransitionError("Only active subscriptions past expiry can be expired");
    subscription.status = SubscriptionStatus.EXPIRED;
    return manager.getRepository<Subscription>("Subscription").save(subscription);
  });
}

export { getSubscriptionSummary };
export function parseSubscriptionId(value: string) { const id = Number(value); if (!Number.isInteger(id) || id < 1) throw new SubscriptionNotFoundError("Subscription not found"); return id; }
