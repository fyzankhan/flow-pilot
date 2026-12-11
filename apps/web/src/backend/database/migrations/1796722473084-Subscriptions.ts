import { MigrationInterface, QueryRunner } from "typeorm";

export class Subscriptions1796722473084 implements MigrationInterface {
    name = 'Subscriptions1796722473084'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."subscriptions_status_enum" AS ENUM('PENDING', 'ACTIVE', 'EXPIRED', 'CANCELLED')`);
        await queryRunner.query(`CREATE TABLE "subscriptions" ("id" SERIAL NOT NULL, "customer_id" integer NOT NULL, "plan_id" integer NOT NULL, "status" "public"."subscriptions_status_enum" NOT NULL DEFAULT 'PENDING', "price" numeric(12,2) NOT NULL, "currency" character varying(3) NOT NULL, "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "cancelled_at" TIMESTAMP WITH TIME ZONE, "auto_renew" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_subscriptions_expires_at" ON "subscriptions" ("expires_at") `);
        await queryRunner.query(`CREATE INDEX "IDX_subscriptions_status" ON "subscriptions" ("status") `);
        await queryRunner.query(`CREATE INDEX "IDX_subscriptions_plan_id" ON "subscriptions" ("plan_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_subscriptions_customer_id" ON "subscriptions" ("customer_id") `);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_subscriptions_active_customer" ON "subscriptions" ("customer_id") WHERE "status" = 'ACTIVE'`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_98a4e1e3025f768de1493ecedec" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_e45fca5d912c3a2fab512ac25dc" FOREIGN KEY ("plan_id") REFERENCES "subscription_plans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_e45fca5d912c3a2fab512ac25dc"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_98a4e1e3025f768de1493ecedec"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_subscriptions_active_customer"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_subscriptions_customer_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_subscriptions_plan_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_subscriptions_status"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_subscriptions_expires_at"`);
        await queryRunner.query(`DROP TABLE "subscriptions"`);
        await queryRunner.query(`DROP TYPE "public"."subscriptions_status_enum"`);
    }

}
