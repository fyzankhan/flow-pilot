import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { SubscriptionStatus } from "@/backend/enums/subscription.enums";
import type { Customer } from "@/backend/entities/customer.entity";
import type { SubscriptionPlan } from "@/backend/entities/subscription-plan.entity";

@Entity({ name: "subscriptions" })
@Index("IDX_subscriptions_customer_id", ["customerId"])
@Index("IDX_subscriptions_plan_id", ["planId"])
@Index("IDX_subscriptions_status", ["status"])
@Index("IDX_subscriptions_expires_at", ["expiresAt"])
@Index("UQ_subscriptions_active_customer", ["customerId"], { unique: true, where: '"status" = \'ACTIVE\'' })
export class Subscription {
  @PrimaryGeneratedColumn({ type: "integer" })
  id!: number;

  @Column({ name: "customer_id", type: "integer" })
  customerId!: number;

  @Column({ name: "plan_id", type: "integer" })
  planId!: number;

  @Column({ type: "enum", enum: SubscriptionStatus, default: SubscriptionStatus.PENDING })
  status!: SubscriptionStatus;

  @Column({ type: "decimal", precision: 12, scale: 2 })
  price!: string;

  @Column({ type: "varchar", length: 3 })
  currency!: string;

  @Column({ name: "starts_at", type: "timestamptz" })
  startsAt!: Date;

  @Column({ name: "expires_at", type: "timestamptz" })
  expiresAt!: Date;

  @Column({ name: "cancelled_at", type: "timestamptz", nullable: true })
  cancelledAt!: Date | null;

  @Column({ name: "auto_renew", type: "boolean", default: false })
  autoRenew!: boolean;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;

  @ManyToOne("Customer", { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "customer_id" })
  customer!: Customer;

  @ManyToOne("SubscriptionPlan", { nullable: false, onDelete: "RESTRICT" })
  @JoinColumn({ name: "plan_id" })
  plan!: SubscriptionPlan;
}
