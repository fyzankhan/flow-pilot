import { getDataSource } from "@/backend/database/data-source";

async function main() {
  const dataSource = await getDataSource();
  await dataSource.query("SELECT 1");
  console.log("Database connection: OK");
  await dataSource.destroy();
}

main().catch((error) => {
  console.error("Database connection: FAILED");
  process.exitCode = 1;
});
