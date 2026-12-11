import { EntityManager, QueryFailedError } from "typeorm";
import { getDataSource } from "@/backend/database/data-source";
import { Customer } from "@/backend/entities/customer.entity";
import { Payment } from "@/backend/entities/payment.entity";
import { Subscription } from "@/backend/entities/subscription.entity";
import { PaymentStatus } from "@/backend/enums/payment.enums";
import { findPaymentById, findPaymentDetailsById, findPayments, getPaymentRepository, getPaymentSummary, savePayment } from "@/backend/repositories/payment.repository";
import { createPaymentSchema, paymentListSchema, type CreatePaymentInput, type PaymentListInput } from "@/backend/validations/payment.validation";
import { dispatchBusinessEvent } from "@/backend/services/n8n.service";

export class PaymentNotFoundError extends Error {}
export class PaymentConflictError extends Error {}
export class InvalidPaymentTransitionError extends Error {}
function isUniqueViolation(error: unknown) { return error instanceof QueryFailedError && (error as QueryFailedError & { driverError?: { code?: string } }).driverError?.code === "23505"; }
function generateReference() { return `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`; }

export async function listPayments(input: unknown) { const filters = paymentListSchema.parse(input) as PaymentListInput; const result = await findPayments(filters); return { ...result, page: filters.page, pageSize: filters.pageSize, totalPages: Math.ceil(result.total / filters.pageSize) }; }
export async function getPayment(id: number) { const payment = await findPaymentDetailsById(id); if (!payment) throw new PaymentNotFoundError("Payment not found"); return payment; }

export async function createPayment(input: CreatePaymentInput) {
  const data = createPaymentSchema.parse(input); const dataSource = await getDataSource(); const customer = await dataSource.getRepository<Customer>("Customer").findOneBy({ id: data.customerId }); const subscription = await dataSource.getRepository<Subscription>("Subscription").findOneBy({ id: data.subscriptionId });
  if (!customer || !subscription) throw new PaymentNotFoundError("Customer or subscription not found"); if (subscription.customerId !== customer.id) throw new PaymentConflictError("Subscription does not belong to this customer");
  const repository = await getPaymentRepository(); let transactionReference = data.transactionReference ?? generateReference(); for (let attempt = 0; attempt < 5 && await repository.findOneBy({ transactionReference }); attempt += 1) transactionReference = generateReference();
  const payment = repository.create({ customerId: data.customerId, subscriptionId: data.subscriptionId, transactionReference, amount: data.amount.toFixed(2), currency: data.currency, paymentMethod: data.paymentMethod, status: PaymentStatus.PENDING, paidAt: null, failureReason: null, metadata: data.metadata });
  try { return await savePayment(payment); } catch (error) { if (isUniqueViolation(error)) throw new PaymentConflictError("Transaction reference already exists"); throw error; }
}

async function withLockedPayment<T>(id: number, callback: (payment: Payment, manager: EntityManager) => Promise<T>) { const dataSource = await getDataSource(); const runner = dataSource.createQueryRunner(); await runner.connect(); await runner.startTransaction(); try { const payment = await runner.manager.getRepository<Payment>("Payment").findOne({ where: { id }, lock: { mode: "pessimistic_write" } }); if (!payment) throw new PaymentNotFoundError("Payment not found"); const result = await callback(payment, runner.manager); await runner.commitTransaction(); return result; } catch (error) { await runner.rollbackTransaction(); if (isUniqueViolation(error)) throw new PaymentConflictError("Duplicate transaction processing"); throw error; } finally { await runner.release(); } }

export async function markPaymentSuccessful(id: number) { const payment = await withLockedPayment(id, async (item, manager) => { if (item.status !== PaymentStatus.PENDING) throw new InvalidPaymentTransitionError("Only pending payments can be marked successful"); item.status = PaymentStatus.SUCCESS; item.paidAt = new Date(); item.failureReason = null; return manager.getRepository<Payment>("Payment").save(item); }); void dispatchBusinessEvent("payment.success", String(payment.id), { paymentId: payment.id, customerId: payment.customerId, subscriptionId: payment.subscriptionId, amount: payment.amount, currency: payment.currency }); return payment; }
export async function markPaymentFailed(id: number, failureReason: string) { const payment = await withLockedPayment(id, async (item, manager) => { if (item.status !== PaymentStatus.PENDING) throw new InvalidPaymentTransitionError("Only pending payments can be marked failed"); item.status = PaymentStatus.FAILED; item.failureReason = failureReason; item.paidAt = null; return manager.getRepository<Payment>("Payment").save(item); }); void dispatchBusinessEvent("payment.failed", String(payment.id), { paymentId: payment.id, customerId: payment.customerId, subscriptionId: payment.subscriptionId, failureReason: payment.failureReason }); return payment; }
export async function refundPayment(id: number) { return withLockedPayment(id, async (payment, manager) => { if (payment.status !== PaymentStatus.SUCCESS) throw new InvalidPaymentTransitionError("Only successful payments can be refunded"); payment.status = PaymentStatus.REFUNDED; return manager.getRepository<Payment>("Payment").save(payment); }); }

export { getPaymentSummary };
export function parsePaymentId(value: string) { const id = Number(value); if (!Number.isInteger(id) || id < 1) throw new PaymentNotFoundError("Payment not found"); return id; }
