import { authConfig } from "@/backend/config/auth.config";
import { getDataSource } from "@/backend/database/data-source";
import { AdminUser } from "@/backend/entities/admin-user.entity";
import { hashPassword } from "@/backend/services/auth.service";

async function main() {
  const dataSource = await getDataSource();
  const repository = dataSource.getRepository(AdminUser);
  const email = authConfig.AUTH_EMAIL.toLowerCase();
  const existing = await repository.findOne({ where: { email } });
  if (existing) {
    console.log(`Admin user already exists: ${email}`);
  } else {
    await repository.save(repository.create({ email, passwordHash: hashPassword(authConfig.AUTH_PASSWORD), role: "ADMIN", isActive: true }));
    console.log(`Admin user created: ${email}`);
  }
  await dataSource.destroy();
}

main().catch((error) => {
  console.error("Admin seed failed", error);
  process.exitCode = 1;
});
