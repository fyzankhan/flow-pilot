import { MigrationInterface, QueryRunner } from "typeorm";

export class SubscriptionPlans1796721439858 implements MigrationInterface {
    name = 'SubscriptionPlans1796721439858'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "subscription_plans" ("id" SERIAL NOT NULL, "name" character varying(120) NOT NULL, "slug" character varying(140) NOT NULL, "description" text, "price" numeric(12,2) NOT NULL DEFAULT '0', "currency" character varying(3) NOT NULL DEFAULT 'USD', "duration_days" integer NOT NULL, "features" jsonb NOT NULL DEFAULT '[]'::jsonb, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_0ebf9b0f0cbd7b2fb5b62e3facb" UNIQUE ("slug"), CONSTRAINT "PK_9ab8fe6918451ab3d0a4fb6bb0c" PRIMARY KEY ("id"), CONSTRAINT "CHK_subscription_plans_price_non_negative" CHECK ("price" >= 0), CONSTRAINT "CHK_subscription_plans_duration_positive" CHECK ("duration_days" > 0))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "subscription_plans"`);
    }

}
