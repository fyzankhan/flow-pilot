import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import type { Customer } from "@/backend/entities/customer.entity";
import { NotificationChannel, NotificationStatus, NotificationType } from "@/backend/enums/notification.enums";

@Entity({ name: "notifications" })
@Index("UQ_notifications_idempotency_key", ["idempotencyKey"], { unique: true, where: "idempotency_key IS NOT NULL" })
@Index("IDX_notifications_customer_id", ["customerId"])
@Index("IDX_notifications_status", ["status"])
@Index("IDX_notifications_channel", ["channel"])
@Index("IDX_notifications_type", ["type"])
@Index("IDX_notifications_scheduled_at", ["scheduledAt"])
export class Notification {
  @PrimaryGeneratedColumn({ type: "integer" }) id!: number;
  @Column({ name: "customer_id", type: "integer" }) customerId!: number;
  @Column({ type: "enum", enum: NotificationChannel }) channel!: NotificationChannel;
  @Column({ type: "enum", enum: NotificationType }) type!: NotificationType;
  @Column({ type: "varchar", length: 200 }) subject!: string;
  @Column({ type: "text" }) message!: string;
  @Column({ type: "enum", enum: NotificationStatus, default: NotificationStatus.PENDING }) status!: NotificationStatus;
  @Column({ name: "scheduled_at", type: "timestamptz", nullable: true }) scheduledAt!: Date | null;
  @Column({ name: "sent_at", type: "timestamptz", nullable: true }) sentAt!: Date | null;
  @Column({ name: "failure_reason", type: "text", nullable: true }) failureReason!: string | null;
  @Column({ name: "idempotency_key", type: "varchar", length: 180, nullable: true }) idempotencyKey!: string | null;
  @Column({ type: "jsonb", nullable: true, default: () => "'{}'::jsonb" }) metadata!: Record<string, unknown> | null;
  @CreateDateColumn({ name: "created_at", type: "timestamptz" }) createdAt!: Date;
  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" }) updatedAt!: Date;
  @ManyToOne("Customer", { nullable: false, onDelete: "RESTRICT" }) @JoinColumn({ name: "customer_id" }) customer!: Customer;
}
