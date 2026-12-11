param(
  [string]$EnvFile = "apps/web/.env.local",
  [switch]$RestrictN8nDatabase
)

$ErrorActionPreference = "Stop"

function Read-DotEnv([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) { throw "Environment file not found: $Path" }
  $values = @{}
  foreach ($line in Get-Content -LiteralPath $Path) {
    if ($line -match '^\s*([^#=]+?)\s*=\s*(.*)\s*$') {
      $values[$matches[1].Trim()] = $matches[2].Trim().Trim('"').Trim("'")
    }
  }
  return $values
}

$appEnv = Read-DotEnv $EnvFile
$rootEnv = Read-DotEnv ".env"
$adminUser = $rootEnv["POSTGRES_USER"]
$automationUser = $appEnv["DB_USER"]
$automationPassword = $appEnv["DB_PASSWORD"]
$automationDatabase = $appEnv["DB_NAME"]
$n8nDatabase = $rootEnv["POSTGRES_DB"]

if ([string]::IsNullOrWhiteSpace($adminUser) -or [string]::IsNullOrWhiteSpace($automationUser) -or [string]::IsNullOrWhiteSpace($automationPassword)) {
  throw "POSTGRES_USER, DB_USER and DB_PASSWORD must be set."
}

function Invoke-Psql([string]$Database, [string]$Sql) {
  docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U $adminUser -d $Database -c $Sql
  if ($LASTEXITCODE -ne 0) { throw "PostgreSQL command failed." }
}

$safePassword = $automationPassword.Replace("'", "''")
$roleSql = "DO `$`$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '$automationUser') THEN CREATE ROLE $automationUser LOGIN PASSWORD '$safePassword'; ELSE ALTER ROLE $automationUser LOGIN PASSWORD '$safePassword'; END IF; END `$`$; ALTER ROLE $automationUser NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;"
Invoke-Psql "postgres" $roleSql

$databaseExists = @(docker compose exec -T postgres psql -tA -U $adminUser -d postgres -c "SELECT 1 FROM pg_database WHERE datname = '$automationDatabase';")
if ($LASTEXITCODE -ne 0) { throw "Could not check database existence." }
if (-not ($databaseExists | ForEach-Object { $_.ToString().Trim() } | Where-Object { $_ -eq "1" })) {
  Invoke-Psql "postgres" "CREATE DATABASE $automationDatabase OWNER $automationUser;"
}

if ($RestrictN8nDatabase) {
  Invoke-Psql "postgres" "ALTER DATABASE $automationDatabase OWNER TO $automationUser; REVOKE CONNECT ON DATABASE $n8nDatabase FROM PUBLIC; GRANT CONNECT ON DATABASE $n8nDatabase TO $adminUser;"
} else {
  Invoke-Psql "postgres" "ALTER DATABASE $automationDatabase OWNER TO $automationUser; REVOKE CONNECT ON DATABASE $n8nDatabase FROM $automationUser;"
}
Write-Output "Database provisioning complete: $automationDatabase (owner: $automationUser)."
