import type { Repository } from "typeorm";
import { getDataSource } from "@/backend/database/data-source";
import { Payment } from "@/backend/entities/payment.entity";
import { PaymentStatus } from "@/backend/enums/payment.enums";
import type { PaymentListInput } from "@/backend/validations/payment.validation";

function mapPaymentRow(row: Record<string, unknown>) { return { ...row, customerId: row.customer_id, subscriptionId: row.subscription_id, transactionReference: row.transaction_reference, paymentMethod: row.payment_method, paidAt: row.paid_at, failureReason: row.failure_reason, createdAt: row.created_at, updatedAt: row.updated_at }; }
export async function getPaymentRepository(): Promise<Repository<Payment>> { return (await getDataSource()).getRepository<Payment>("Payment"); }

function paymentSelect() { return `payment.*, json_build_object('id', customer.id, 'firstName', customer."firstName", 'lastName', customer."lastName", 'email', customer.email) AS customer, json_build_object('id', subscription.id, 'status', subscription.status, 'startsAt', subscription.starts_at, 'expiresAt', subscription.expires_at) AS subscription`; }
function paymentFrom() { return `payments payment JOIN customers customer ON customer.id = payment.customer_id JOIN subscriptions subscription ON subscription.id = payment.subscription_id`; }

export async function findPayments(filters: PaymentListInput) {
  const repository = await getPaymentRepository(); const conditions: string[] = []; const parameters: unknown[] = [];
  const add = (condition: string, value: unknown) => { parameters.push(value); conditions.push(condition.replace("?", `$${parameters.length}`)); };
  if (filters.search) { const value = `%${filters.search}%`; const start = parameters.length + 1; parameters.push(value, value, value); conditions.push(`(customer."firstName" ILIKE $${start} OR customer."lastName" ILIKE $${start + 1} OR payment.transaction_reference ILIKE $${start + 2})`); }
  if (filters.status) add("payment.status = ?", filters.status); if (filters.paymentMethod) add("payment.payment_method = ?", filters.paymentMethod); if (filters.dateFrom) add("payment.created_at >= ?", filters.dateFrom); if (filters.dateTo) add("payment.created_at <= ?", filters.dateTo);
  const where = conditions.length ? conditions.join(" AND ") : "TRUE"; const limit = parameters.length + 1; const offset = parameters.length + 2;
  const items = await repository.query(`SELECT ${paymentSelect()} FROM ${paymentFrom()} WHERE ${where} ORDER BY payment.created_at ${filters.sortOrder === "asc" ? "ASC" : "DESC"} LIMIT $${limit} OFFSET $${offset}`, [...parameters, filters.pageSize, (filters.page - 1) * filters.pageSize]);
  const total = await repository.query(`SELECT COUNT(*)::int AS count FROM ${paymentFrom()} WHERE ${where}`, parameters);
  return { items: items.map(mapPaymentRow), total: Number(total[0]?.count ?? 0) };
}

export async function findPaymentDetailsById(id: number) { const rows = await (await getPaymentRepository()).query(`SELECT ${paymentSelect()} FROM ${paymentFrom()} WHERE payment.id = $1`, [id]); return rows[0] ? mapPaymentRow(rows[0]) : null; }
export async function findPaymentById(id: number) { return (await getPaymentRepository()).findOneBy({ id }); }
export async function savePayment(payment: Payment) { return (await getPaymentRepository()).save(payment); }

export async function getPaymentSummary() {
  const repository = await getPaymentRepository();
  const statuses = await repository.query("SELECT status, COUNT(*)::int AS count FROM payments GROUP BY status") as Array<{ status: PaymentStatus; count: number }>;
  const totals = await repository.query("SELECT currency, COALESCE(SUM(amount), 0)::numeric AS total FROM payments WHERE status = $1 GROUP BY currency ORDER BY currency", [PaymentStatus.SUCCESS]) as Array<{ currency: string; total: string }>;
  const monthly = await repository.query("SELECT TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') AS month, currency, COALESCE(SUM(amount), 0)::numeric AS total FROM payments WHERE status = $1 AND created_at >= DATE_TRUNC('month', NOW()) - INTERVAL '11 months' GROUP BY month, currency ORDER BY month", [PaymentStatus.SUCCESS]) as Array<{ month: string; currency: string; total: string }>;
  const distribution = Object.values(PaymentStatus).reduce<Record<string, number>>((result, status) => { result[status] = Number(statuses.find((row) => row.status === status)?.count ?? 0); return result; }, {});
  return { totals, monthly, distribution };
}
