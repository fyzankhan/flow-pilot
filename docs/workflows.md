# Workflows

Document future n8n workflows here. Include the workflow name, purpose, trigger, dependencies, credentials, and recovery notes.
## Connectivity test

1. Start n8n and Next.js locally.
2. In n8n, create the HTTP Header Auth credential `Automation API Key` with header `x-automation-api-key` and the value from `apps/web/.env.local`.
3. Import `workflows/integration/01-connectivity-test.json`.
4. Execute the manual trigger. The HTTP Request node should return HTTP 200 with `ok: true`.

The request uses `http://host.docker.internal:3000` so the n8n container reaches the Windows host without exposing Next.js to the LAN. Do not export the credential with the workflow.

## Core business workflows

All workflows below are inactive on import. Assign the `Automation API Key` HTTP Header Auth credential to every HTTP Request node. Keep the credential value in n8n, never in an exported JSON file. After import, copy the generated workflow ID into any `workflowId` mapping that must remain stable.

| Workflow | Purpose | Trigger and node sequence | Result and testing |
|---|---|---|---|
| Customer Welcome | Create a simulated welcome notification for a new active customer. | `customer.created` webhook → validate → status check → notification → log. | Send a synthetic event and verify one notification and one automation log. |
| Subscription Validation | Return the effective status for a customer. | Webhook customer ID → subscriptions API → status classifier → response. | Test active, expired, cancelled, pending and no-subscription customers. |
| Subscription Expiry | Process expired subscriptions in batches. | Daily schedule → expired API → Loop Over Items → expire API → notification → log. | Keep inactive; test with synthetic expired records and verify status/notifications. |
| Renewal Reminders | Create reminders without duplicates. | Daily schedule → 1/3/7-day windows → expiring API → classify → idempotent notification. | Run twice and verify the idempotency keys prevent duplicates. |
| Customer Segmentation | Produce customer segment statistics. | Manual trigger → customers/subscriptions APIs → merge → precedence classifier. | Verify precedence: blocked, inactive, expired, premium, free. |
| Bulk Customer Processing | Validate and process customer batches. | Manual trigger → paginated customers → dedupe/validate → Loop Over Items → stats. | Test empty, duplicate and invalid records. |
| Payment Failure | Notify a customer after a failed payment event. | `payment.failed` webhook → validate → customer lookup → notification → log. | Send a synthetic failed-payment event and verify notification/log creation. |
| Daily Business Report | Store daily operating and currency-separated payment totals. | Daily schedule → customer/subscription/payment APIs → aggregate → log. | Run manually and inspect the stored automation log. |
| Notification Processing | Deliver due notifications through the simulated API. | Configurable schedule → pending API → due filter → batch loop → send API. | Test pending, future-scheduled and already-processed notifications. |
| Global Error Handler | Record sanitized failed workflow executions. | Error Trigger → sanitize → automation log API. | Assign only to reviewed workflows; confirm no recursive error-handler trigger. |
| Automation Logger | Reusable logging sub-workflow. | Execute Workflow Trigger → validate metadata → log API → return result. | Call from a test workflow with running/success/failed metadata. |

Event webhook paths are `automation-events/customer.created` and `automation-events/payment.failed`. The application event dispatcher uses stable event IDs and does not roll back successful business operations when n8n is unavailable. No workflow sends real messages or accesses n8n database tables.
