import { getDataSource } from "@/backend/database/data-source";
import { generateCompleteDataset } from "@/backend/services/faker.service";
import { defaultTestDataQuantities } from "@/backend/validations/test-data.validation";
import { authConfig } from "@/backend/config/auth.config";
import { AdminUser } from "@/backend/entities/admin-user.entity";
import { hashPassword } from "@/backend/services/auth.service";

async function ensureAdminUser() {
  const repository = (await getDataSource()).getRepository(AdminUser);
  const existing = await repository.findOne({ where: { email: authConfig.AUTH_EMAIL.toLowerCase() } });
  if (existing) return existing;
  return repository.save(repository.create({ email: authConfig.AUTH_EMAIL.toLowerCase(), passwordHash: hashPassword(authConfig.AUTH_PASSWORD), role: "ADMIN", isActive: true }));
}

async function main() {
  const dataSource = await getDataSource();
  await ensureAdminUser();
  console.log(`Generated test data: ${JSON.stringify(await generateCompleteDataset({ ...defaultTestDataQuantities }))}`);
  await dataSource.destroy();
}

main().catch(() => {
  console.error("Database seed: FAILED");
  process.exitCode = 1;
});
