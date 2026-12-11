import { faker } from "@faker-js/faker";
import { getDataSource } from "@/backend/database/data-source";
import { Customer } from "@/backend/entities/customer.entity";
import { SubscriptionPlan } from "@/backend/entities/subscription-plan.entity";
import { Subscription } from "@/backend/entities/subscription.entity";
import { CustomerGender, CustomerStatus } from "@/backend/enums/customer.enums";
import { PaymentMethod, PaymentStatus } from "@/backend/enums/payment.enums";
import { SubscriptionStatus } from "@/backend/enums/subscription.enums";
import { findSubscriptionPlanBySlug } from "@/backend/repositories/subscription-plan.repository";
import { getPaymentRepository } from "@/backend/repositories/payment.repository";
import { createSubscriptionPlan } from "@/backend/services/subscription-plan.service";
import { createSubscription } from "@/backend/services/subscription.service";
import { createPayment, markPaymentFailed, markPaymentSuccessful, refundPayment } from "@/backend/services/payment.service";
import { createNotification } from "@/backend/services/notification.service";
import { NotificationChannel, NotificationType, NotificationStatus } from "@/backend/enums/notification.enums";
import { AutomationStatus, AutomationTriggerType } from "@/backend/enums/automation.enums";
import { createAutomationLog } from "@/backend/services/automation-log.service";

export type TestDataQuantities = { plans: number; customers: number; subscriptions: number; payments: number };
export type TestDataCounts = TestDataQuantities;

const defaultPlans = [
  { name: "Free", slug: "free", description: "A simple starting point for trying Automation Lab.", price: 0, currency: "USD", durationDays: 30, features: ["Basic automation", "Community support"], isActive: true },
  { name: "Basic", slug: "basic", description: "Essential automation capabilities for small teams.", price: 19, currency: "USD", durationDays: 30, features: ["Unlimited workflows", "Email support"], isActive: true },
  { name: "Premium", slug: "premium", description: "Advanced automation for growing operations.", price: 59, currency: "USD", durationDays: 30, features: ["Priority support", "Advanced analytics", "Team workspaces"], isActive: true },
] as const;

function syntheticPlan() { const name = `${faker.commerce.productAdjective()} ${faker.commerce.productMaterial()}`.replace(/\b\w/g, (letter) => letter.toUpperCase()); return { name, slug: faker.helpers.slugify(name).toLowerCase(), description: faker.commerce.productDescription(), price: Number(faker.finance.amount({ min: 5, max: 299, dec: 2 })), currency: "USD", durationDays: faker.helpers.arrayElement([30, 90, 180, 365]), features: faker.helpers.arrayElements(["Priority support", "Analytics", "Team access", "Unlimited workflows", "API access"], { min: 2, max: 4 }), isActive: true }; }

export async function seedDefaultSubscriptionPlans() {
  const created = []; for (const plan of defaultPlans) { if (await findSubscriptionPlanBySlug(plan.slug)) continue; created.push(await createSubscriptionPlan({ ...plan, features: [...plan.features] })); } return created;
}

export async function generateSubscriptionPlans(count: number, includeDefaults = true) {
  const created = includeDefaults ? await seedDefaultSubscriptionPlans() : []; for (let index = 0; index < count; index += 1) { let plan = syntheticPlan(); while (await findSubscriptionPlanBySlug(plan.slug)) plan = syntheticPlan(); created.push(await createSubscriptionPlan(plan)); } return created;
}

export async function generateCustomers(count: number) {
  const repository = (await getDataSource()).getRepository<Customer>("Customer"); const created = []; const statuses = [CustomerStatus.ACTIVE, CustomerStatus.INACTIVE, CustomerStatus.BLOCKED];
  for (let index = 0; index < count; index += 1) { const firstName = faker.person.firstName(); const lastName = faker.person.lastName(); let email = `${faker.helpers.slugify(`${firstName}.${lastName}`).toLowerCase()}-${faker.string.alphanumeric(8).toLowerCase()}@example.com`; while (await repository.findOneBy({ email })) email = `${faker.helpers.slugify(`${firstName}.${lastName}`).toLowerCase()}-${faker.string.alphanumeric(8).toLowerCase()}@example.com`; created.push(await repository.save(repository.create({ firstName, lastName, email, phone: faker.phone.number(), gender: faker.helpers.arrayElement(Object.values(CustomerGender)), country: faker.location.country(), city: faker.location.city(), status: statuses[index % statuses.length], isVerified: index % 3 !== 0 }))); }
  return created;
}

export async function generateSubscriptions(count: number) {
  const dataSource = await getDataSource(); const customers = await dataSource.getRepository<Customer>("Customer").find(); const plans = await dataSource.getRepository<SubscriptionPlan>("SubscriptionPlan").find({ where: { isActive: true } }); if (!customers.length || !plans.length) throw new Error("Create customers and active plans before generating subscriptions");
  const existingActive = new Set<number>((await dataSource.getRepository<Subscription>("Subscription").find({ where: { status: SubscriptionStatus.ACTIVE }, select: { customerId: true } })).map((item) => item.customerId)); const created = []; const scenarioStatuses = [SubscriptionStatus.ACTIVE, SubscriptionStatus.EXPIRED, SubscriptionStatus.CANCELLED, SubscriptionStatus.PENDING, SubscriptionStatus.ACTIVE];
  for (let index = 0; index < count; index += 1) { const customer = faker.helpers.arrayElement(customers); const plan = faker.helpers.arrayElement(plans); const requested = scenarioStatuses[index % scenarioStatuses.length]; const status = requested === SubscriptionStatus.ACTIVE && existingActive.has(customer.id) ? SubscriptionStatus.EXPIRED : requested; const now = new Date(); const soonDays = [1, 3, 7][Math.floor(index / 5) % 3]; const daysFromExpiry = status === SubscriptionStatus.ACTIVE ? soonDays : status === SubscriptionStatus.EXPIRED ? -5 : status === SubscriptionStatus.CANCELLED ? 20 : plan.durationDays; const startsAt = new Date(now.getTime() - Math.max(plan.durationDays - daysFromExpiry, 1) * 86400000); const subscription = await createSubscription({ customerId: customer.id, planId: plan.id, status, startsAt, autoRenew: faker.datatype.boolean() }); created.push(subscription); if (status === SubscriptionStatus.ACTIVE) existingActive.add(customer.id); }
  return created;
}

export async function generatePayments(count: number) {
  const dataSource = await getDataSource(); const subscriptions = await dataSource.getRepository<Subscription>("Subscription").find(); if (!subscriptions.length) throw new Error("Create subscriptions before generating payments"); const created = []; const statuses = [PaymentStatus.SUCCESS, PaymentStatus.FAILED, PaymentStatus.PENDING, PaymentStatus.REFUNDED];
  for (let index = 0; index < count; index += 1) { const subscription = faker.helpers.arrayElement(subscriptions); const desired = statuses[index % statuses.length]; const payment = await createPayment({ customerId: subscription.customerId, subscriptionId: subscription.id, amount: Number(subscription.price), currency: subscription.currency, paymentMethod: faker.helpers.arrayElement(Object.values(PaymentMethod)), metadata: { synthetic: true } }); let finalPayment = payment; if (desired === PaymentStatus.SUCCESS) finalPayment = await markPaymentSuccessful(payment.id); if (desired === PaymentStatus.FAILED) finalPayment = await markPaymentFailed(payment.id, faker.helpers.arrayElement(["Insufficient funds", "Bank declined the transaction", "Payment window expired"])); if (desired === PaymentStatus.REFUNDED) { await markPaymentSuccessful(payment.id); finalPayment = await refundPayment(payment.id); } finalPayment.createdAt = faker.date.between({ from: new Date(Date.now() - 180 * 86400000), to: new Date() }); finalPayment = await (await getPaymentRepository()).save(finalPayment); created.push(finalPayment); }
  return created;
}

export async function getTestDataStats(): Promise<TestDataCounts> {
  const dataSource = await getDataSource(); const [plans, customers, subscriptions, payments] = await Promise.all([dataSource.getRepository("SubscriptionPlan").count(), dataSource.getRepository("Customer").count(), dataSource.getRepository("Subscription").count(), dataSource.getRepository("Payment").count()]); return { plans, customers, subscriptions, payments };
}

export async function generateCompleteDataset(quantities: TestDataQuantities) {
  const generated: TestDataCounts = { plans: 0, customers: 0, subscriptions: 0, payments: 0 }; const defaultCreated = await seedDefaultSubscriptionPlans(); generated.plans += defaultCreated.length; if (quantities.plans > 3) { const extra = await generateSubscriptionPlans(quantities.plans - 3, false); generated.plans += extra.length; } const customers = await generateCustomers(quantities.customers); generated.customers = customers.length; const subscriptions = await generateSubscriptions(quantities.subscriptions); generated.subscriptions = subscriptions.length; const payments = await generatePayments(quantities.payments); generated.payments = payments.length; return generated;
}

export async function generateNotifications(count: number) {
  const repository = (await getDataSource()).getRepository<Customer>("Customer");
  const customers = await repository.find();
  if (!customers.length) throw new Error("Create customers before generating notifications");
  const channels = Object.values(NotificationChannel); const types = Object.values(NotificationType); const created = [];
  for (let index = 0; index < count; index += 1) {
    const customer = faker.helpers.arrayElement(customers); const type = types[index % types.length];
    const item = await createNotification({ customerId: customer.id, channel: channels[index % channels.length], type, subject: `${type.replaceAll("_", " ")} notification`, message: faker.lorem.sentence(), scheduledAt: null, metadata: { synthetic: true }, idempotencyKey: `synthetic-${Date.now()}-${index}-${faker.string.alphanumeric(8)}` });
    if (index % 5 === 1) { item.status = NotificationStatus.FAILED; item.failureReason = faker.helpers.arrayElement(["Simulated provider timeout", "Synthetic delivery failure"]); } else if (index % 5 === 2) { item.status = NotificationStatus.SENT; item.sentAt = new Date(); } else if (index % 5 === 3) item.status = NotificationStatus.CANCELLED;
    created.push(await (await getDataSource()).getRepository("Notification").save(item));
  }
  return created;
}

export async function generateAutomationLogs(count: number) {
  const statuses = [AutomationStatus.SUCCESS, AutomationStatus.SUCCESS, AutomationStatus.FAILED, AutomationStatus.SKIPPED, AutomationStatus.RUNNING]; const created = [];
  for (let index = 0; index < count; index += 1) { const startedAt = new Date(Date.now() - (count - index) * 3600000); const status = statuses[index % statuses.length]; created.push(await createAutomationLog({ workflowName: ["Customer onboarding", "Payment reconciliation", "Subscription expiry check"][index % 3], workflowId: `synthetic-workflow-${index % 3}`, executionId: `synthetic-execution-${Date.now()}-${index}`, triggerType: Object.values(AutomationTriggerType)[index % 4], status, startedAt, completedAt: status === AutomationStatus.RUNNING ? null : new Date(startedAt.getTime() + 500 + index * 37), inputData: { customerEmail: "synthetic@example.com", token: "synthetic-token" }, outputData: status === AutomationStatus.SUCCESS ? { result: "ok" } : null, errorMessage: status === AutomationStatus.FAILED ? "Simulated execution failure" : null })); }
  return created;
}
