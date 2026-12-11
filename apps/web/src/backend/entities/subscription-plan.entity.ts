import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Check,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ name: "subscription_plans" })
@Check('"price" >= 0')
@Check('"duration_days" > 0')
export class SubscriptionPlan {
  @PrimaryGeneratedColumn({ type: "integer" })
  id!: number;

  @Column({ name: "name", type: "varchar", length: 120 })
  name!: string;

  @Column({ name: "slug", type: "varchar", length: 140, unique: true })
  slug!: string;

  @Column({ name: "description", type: "text", nullable: true })
  description!: string | null;

  @Column({ name: "price", type: "decimal", precision: 12, scale: 2, default: 0 })
  price!: string;

  @Column({ name: "currency", type: "varchar", length: 3, default: "USD" })
  currency!: string;

  @Column({ name: "duration_days", type: "integer" })
  durationDays!: number;

  @Column({ name: "features", type: "jsonb", default: () => "'[]'::jsonb" })
  features!: string[];

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;

  @DeleteDateColumn({ name: "deleted_at", type: "timestamptz", nullable: true })
  deletedAt!: Date | null;
}
