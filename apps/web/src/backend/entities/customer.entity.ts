import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { randomUUID } from "node:crypto";
import { CustomerGender, CustomerStatus } from "@/backend/enums/customer.enums";

@Entity({ name: "customers" })
export class Customer {
  @PrimaryGeneratedColumn({ type: "integer" })
  id!: number;

  @Column({ type: "varchar", length: 36, unique: true })
  uuid!: string;

  @Column({ type: "varchar", length: 100 })
  firstName!: string;

  @Column({ type: "varchar", length: 100 })
  lastName!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 30, nullable: true })
  phone!: string | null;

  @Column({ type: "enum", enum: CustomerGender, nullable: true })
  gender!: CustomerGender | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  country!: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  city!: string | null;

  @Column({ type: "enum", enum: CustomerStatus, default: CustomerStatus.ACTIVE })
  status!: CustomerStatus;

  @Column({ type: "boolean", default: false })
  isVerified!: boolean;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt!: Date;

  @DeleteDateColumn({ type: "timestamptz", nullable: true })
  deletedAt!: Date | null;

  @BeforeInsert()
  assignUuid() {
    this.uuid ??= randomUUID();
  }
}
