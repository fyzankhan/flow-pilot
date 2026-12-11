import { z } from "zod";
export const authConfig = z.object({ AUTH_EMAIL: z.string().email().default("admin@flowpilot.local"), AUTH_PASSWORD: z.string().min(8).default("ChangeMe!2026"), AUTH_SECRET: z.string().min(32).default("flowpilot-local-development-secret-change-me-32") }).parse({ AUTH_EMAIL: process.env.AUTH_EMAIL, AUTH_PASSWORD: process.env.AUTH_PASSWORD, AUTH_SECRET: process.env.AUTH_SECRET });
export const AUTH_COOKIE = "flowpilot_session";
