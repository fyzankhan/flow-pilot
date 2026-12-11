import "reflect-metadata";
import "dotenv/config";
import { DataSource } from "typeorm";
import { databaseEnv } from "@/backend/config/env";
import { Customer } from "@/backend/entities/customer.entity";
import { SubscriptionPlan } from "@/backend/entities/subscription-plan.entity";
import { Subscription } from "@/backend/entities/subscription.entity";
import { Payment } from "@/backend/entities/payment.entity";
import { Notification } from "@/backend/entities/notification.entity";
import { AutomationLog } from "@/backend/entities/automation-log.entity";
import { AdminUser } from "@/backend/entities/admin-user.entity";

const dataSourceOptions = {
  type: "postgres" as const,
  host: databaseEnv.DB_HOST,
  port: databaseEnv.DB_PORT,
  username: databaseEnv.DB_USER,
  password: databaseEnv.DB_PASSWORD,
  database: databaseEnv.DB_NAME,
  synchronize: false,
  migrationsRun: false,
  logging: false,
  entities: [Customer, SubscriptionPlan, Subscription, Payment, Notification, AutomationLog, AdminUser],
  migrations: process.env.TYPEORM_CLI === "true" ? ["src/backend/database/migrations/**/*.{ts,js}"] : [],
};

export const AppDataSource = new DataSource(dataSourceOptions);

declare global {
  // eslint-disable-next-line no-var
  var automationLabDataSource: DataSource | undefined;
}

export async function getDataSource(): Promise<DataSource> {
  const dataSource = globalThis.automationLabDataSource ?? AppDataSource;
  if (dataSource.isInitialized) return dataSource;
  await dataSource.initialize();
  if (process.env.NODE_ENV !== "production") globalThis.automationLabDataSource = dataSource;
  return dataSource;
}
