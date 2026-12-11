# FlowPilot

FlowPilot is a deployable business automation platform for customers, subscriptions, payments, notifications and n8n workflows.

## Local services

- Website and admin: <http://localhost:3000>
- Admin login: <http://localhost:3000/login>
- n8n: <http://localhost:5678>
- PostgreSQL: host port `5433`, application database `automation_lab`

## Quick start

Run from PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
docker compose up -d
Set-Location apps/web
Copy-Item .env.example .env.local
notepad .env.local
npm.cmd install
npm.cmd run migration:run
npm.cmd run db:seed-admin
npm.cmd run dev
```

Set `AUTH_EMAIL`, `AUTH_PASSWORD` and `AUTH_SECRET` in `apps/web/.env.local`. The password is stored as a hash in PostgreSQL. Change the local default before using the project beyond development.

## n8n integration

Keep `N8N_ENCRYPTION_KEY` stable. It encrypts n8n's own stored credentials and is not the application API key.

To configure imported workflows:

1. In n8n, create an **HTTP Header Auth** credential named `Automation API Key`.
2. Set the header name to `x-automation-api-key`.
3. Set the value to `AUTOMATION_API_KEY` from `apps/web/.env.local`.
4. Assign the credential to every application HTTP Request node. In `01-customer-welcome.json`, assign it to both **Create simulated welcome notification** and **Record execution result**.
5. Keep workflows inactive until credentials, IDs and test data are reviewed.

Do not include secrets in workflow exports. n8n reaches the local Next.js app through `host.docker.internal:3000`.

To test customer welcome, activate the workflow and submit the form at <http://localhost:3000/contact> or create a customer in the admin panel. Then inspect Notifications and Automation Logs.

## Project structure

```text
apps/web/src/app/
├── (website)/       # Public website
├── admin/           # Protected admin panel
└── api/             # Next.js API routes

apps/web/src/backend/
├── database/        # DataSource and migrations
├── entities/        # TypeORM entities
├── repositories/    # Database access
├── services/        # Business logic and integrations
└── validations/     # Zod schemas

workflows/
├── fundamentals/    # Core business workflows
└── integration/     # Connectivity workflows
```

## Safety

- `.env`, `apps/web/.env.local` and backups are excluded from Git.
- n8n and PostgreSQL data use persistent Docker volumes.
- Notification delivery and payments are simulated.
- Automation APIs require `AUTOMATION_API_KEY`.
- Admin pages and business APIs require an authenticated admin session.
- Test data generation is additive and has no database reset command.

## Documentation

- [Commands](docs/commands.md)
- [Workflows](docs/workflows.md)
