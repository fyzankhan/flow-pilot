import type { DataSource } from "typeorm";

export async function checkDatabaseConnection(dataSource: DataSource): Promise<void> {
  await dataSource.query("SELECT 1");
}
