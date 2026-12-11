import { NextResponse } from "next/server";
import { getTestDataStats } from "@/backend/services/faker.service";
export const runtime = "nodejs";
export async function GET() { try { return NextResponse.json(await getTestDataStats()); } catch (error) { console.error("Test data stats API error", error); return NextResponse.json({ message: "Unable to load test data statistics" }, { status: 500 }); } }
