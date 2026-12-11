import { NextResponse } from "next/server";
import { requireAutomationApiKey } from "@/backend/config/automation.config";
export function unauthorized(request: Request) { return requireAutomationApiKey(request) ? null : NextResponse.json({ message: "Unauthorized" }, { status: 401 }); }
export function automationError(error: unknown) { console.error("Automation API error", error); return NextResponse.json({ message: "Unable to process automation request" }, { status: 500 }); }
export function queryPagination(url: URL) { const rawPage = Number(url.searchParams.get("page") ?? 1); const rawSize = Number(url.searchParams.get("pageSize") ?? 25); return { page: Number.isFinite(rawPage) ? Math.min(100000, Math.max(1, Math.floor(rawPage))) : 1, pageSize: Number.isFinite(rawSize) ? Math.min(100, Math.max(1, Math.floor(rawSize))) : 25 }; }
