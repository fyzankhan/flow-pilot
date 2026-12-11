import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import type { Customer } from "@/backend/entities/customer.entity";
import type { Subscription } from "@/backend/entities/subscription.entity";
import { PaymentMethod, PaymentStatus } from "@/backend/enums/payment.enums";

@Entity({ name: "payments" })
@Index("UQ_payments_transaction_reference", ["transactionReference"], { unique: true })
@Index("IDX_payments_customer_id", ["customerId"])
@Index("IDX_payments_subscription_id", ["subscriptionId"])
@Index("IDX_payments_status", ["status"])
@Index("IDX_payments_created_at", ["createdAt"])
export class Payment {
  @PrimaryGeneratedColumn({ type: "integer" })
  id!: number;

  @Column({ name: "customer_id", type: "integer" })
  customerId!: number;

  @Column({ name: "subscription_id", type: "integer" })
  subscriptionId!: number;

  @Column({ name: "transaction_reference", type: "varchar", length: 100 })
  transactionReference!: string;

  @Column({ type: "decimal", precision: 12, scale: 2 })
  amount!: string;

  @Column({ type: "varchar", length: 3 })
  currency!: string;

  @Column({ name: "payment_method", type: "enum", enum: PaymentMethod })
  paymentMethod!: PaymentMethod;

  @Column({ type: "enum", enum: PaymentStatus, default: PaymentStatus.PENDING })
  status!: PaymentStatus;

  @Column({ name: "paid_at", type: "timestamptz", nullable: true })
  paidAt!: Date | null;

  @Column({ name: "failure_reason", type: "text", nullable: true })
  failureReason!: string | null;

  @Column({ type: "jsonb", nullable: true, default: () => "'{}'::jsonb" })
  metadata!: Record<string, unknown> | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;

  @ManyToOne("Customer", { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "customer_id" })
  customer!: Customer;

  @ManyToOne("Subscription", { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "subscription_id" })
  subscription!: Subscription;
}
