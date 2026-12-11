import { MigrationInterface, QueryRunner } from "typeorm";

export class CustomerUuids1796727000000 implements MigrationInterface {
  name = "CustomerUuids1796727000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customers" ADD "uuid" character varying(36)`);
    await queryRunner.query(`UPDATE "customers" SET "uuid" = substr(value, 1, 8) || '-' || substr(value, 9, 4) || '-4' || substr(value, 13, 3) || '-a' || substr(value, 16, 3) || '-' || substr(value, 19, 12) FROM (SELECT "id", md5(random()::text || clock_timestamp()::text || "id"::text) AS value FROM "customers") generated WHERE "customers"."id" = generated."id"`);
    await queryRunner.query(`ALTER TABLE "customers" ALTER COLUMN "uuid" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "customers" ADD CONSTRAINT "UQ_customers_uuid" UNIQUE ("uuid")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customers" DROP CONSTRAINT "UQ_customers_uuid"`);
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "uuid"`);
  }
}
