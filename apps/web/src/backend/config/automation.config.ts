import { z } from "zod";
import crypto from "node:crypto";
const schema = z.object({ N8N_BASE_URL: z.string().url().default("http://localhost:5678"), AUTOMATION_API_KEY: z.string().min(16), N8N_WEBHOOK_SECRET: z.string().min(16) });
export const automationConfig = schema.parse({ N8N_BASE_URL: process.env.N8N_BASE_URL, AUTOMATION_API_KEY: process.env.AUTOMATION_API_KEY, N8N_WEBHOOK_SECRET: process.env.N8N_WEBHOOK_SECRET });
export function isAutomationApiKeyValid(value: string | null) { if (!value) return false; const provided = Buffer.from(value); const expected = Buffer.from(automationConfig.AUTOMATION_API_KEY); return provided.length === expected.length && crypto.timingSafeEqual(provided, expected); }
export function automationApiKeyFromRequest(request: Request) { return request.headers.get("x-automation-api-key") ?? request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null; }
export function requireAutomationApiKey(request: Request) { return isAutomationApiKeyValid(automationApiKeyFromRequest(request)); }
