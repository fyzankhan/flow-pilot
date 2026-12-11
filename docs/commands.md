# Commands

Run these commands from the project directory in PowerShell.

## Setup and validation

```powershell
Copy-Item .env.example .env
notepad .env
docker compose config
```

Keep `.env` private. Set a unique PostgreSQL password and a long, random `N8N_ENCRYPTION_KEY` before the first start. The encryption key must not change after n8n has stored credentials.

## Start and stop

```powershell
docker compose up -d
docker compose ps
docker compose logs -f n8n
docker compose stop
docker compose start
docker compose down
```

n8n is available at <http://localhost:5678>. PostgreSQL is not published to the host and is reachable only by services on the Compose network.

## Updates

Review the pinned n8n image version before changing `docker-compose.yml`.

```powershell
docker compose pull
docker compose up -d
docker compose ps
```

## Backups

Create a PostgreSQL dump in the ignored `backups` directory:

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
docker compose exec -T postgres pg_dump -U n8n n8n | Out-File -Encoding utf8 backups/n8n-$(Get-Date -Format yyyyMMdd-HHmmss).sql
```

Restore a dump only after stopping n8n:

```powershell
docker compose stop n8n
Get-Content .\backups\backup.sql | docker compose exec -T postgres psql -U n8n -d n8n
docker compose start n8n
```

## Troubleshooting

```powershell
docker compose ps
docker compose logs --tail=100 postgres
docker compose logs --tail=100 n8n
docker compose exec postgres pg_isready -U n8n -d n8n
docker network inspect n8n-lab_n8n_network
```

### Destructive commands

The following removes containers and persistent volumes, deleting n8n data and PostgreSQL data. Export a backup first.

```powershell
# DESTRUCTIVE: deletes persistent service data.
docker compose down -v
```

## Next.js application

Run these commands from `apps/web` in PowerShell:

```powershell
Set-Location apps/web
npm.cmd install
npm.cmd run dev
```

The dashboard is available at <http://localhost:3000>.

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

## Next.js and n8n integration

Set `N8N_BASE_URL`, `AUTOMATION_API_KEY` and `N8N_WEBHOOK_SECRET` in `apps/web/.env.local`. Keep them out of Git. Restart Next.js after changing them.

Import `workflows/integration/01-connectivity-test.json` into n8n, create an HTTP Header Auth credential named `Automation API Key`, set its header to `x-automation-api-key`, and use the value from `.env.local`. The workflow calls `host.docker.internal:3000`, so it remains local to the Docker host.

```powershell
docker compose exec n8n getent hosts host.docker.internal
Invoke-WebRequest -UseBasicParsing http://localhost:3000/api/automation/health -Headers @{ "x-automation-api-key" = "<AUTOMATION_API_KEY>" }
```

Do not put secrets in workflow exports. The dedicated automation endpoints reject requests without the API key.

Import/export workflows from the n8n project directory using the n8n CLI inside Docker. Review each export before committing it:

```powershell
docker compose exec -T n8n n8n import:workflow --input=/home/node/.n8n/imports/workflow.json
docker compose exec -T n8n n8n export:workflow --all --output=/home/node/.n8n/exports
docker cp .\workflows\fundamentals\01-customer-welcome.json n8n-lab-n8n-1:/home/node/.n8n/imports/
```

## Automation Lab database

Provision the separate database and role without changing n8n data:

```powershell
Set-Location C:\projects\n8n-lab
docker compose up -d postgres
.\scripts\provision-automation-db.ps1
Set-Location apps/web
npm.cmd run db:check
```

TypeORM migration and seed commands:

```powershell
npm.cmd run migration:create -- src/backend/database/migrations/DescriptiveName
npm.cmd run migration:generate -- src/backend/database/migrations/DescriptiveName
npm.cmd run migration:show
npm.cmd run migration:run
npm.cmd run migration:revert
npm.cmd run db:seed
npm.cmd run db:seed-admin
```

`db:seed-admin` creates the configured local admin account without generating business data. `db:seed` also creates the account if needed, then generates the default additive synthetic dataset: 3 plans, 100 customers, 80 subscriptions and 150 payments. The admin password is stored as a hash in `admin_users`.

Admin login is available at <http://localhost:3000/login>. Set `AUTH_EMAIL`, `AUTH_PASSWORD` and `AUTH_SECRET` in `apps/web/.env.local` before running the migration and seed commands.

The provisioning script is repeatable and does not drop databases or volumes. The application role owns `automation_lab` and is denied `CONNECT` on the n8n database.

To enforce isolation from PostgreSQL's default `PUBLIC` database privilege, use the explicit option below. It revokes `PUBLIC` access on the n8n database and restores access for the existing n8n role:

```powershell
.\scripts\provision-automation-db.ps1 -RestrictN8nDatabase
```

For pgAdmin Desktop, connect to `127.0.0.1`, port `5433`, database `automation_lab`, username `automation_user`, and the password in `apps/web/.env.local`.
