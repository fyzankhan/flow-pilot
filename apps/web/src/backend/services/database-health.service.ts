import { getDataSource } from "@/backend/database/data-source";
import { checkDatabaseConnection } from "@/backend/repositories/database-health.repository";

export async function verifyDatabaseHealth(): Promise<void> {
  const dataSource = await getDataSource();
  await checkDatabaseConnection(dataSource);
}
