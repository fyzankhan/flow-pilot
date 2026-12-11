import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/backend/config/auth.config";
export async function POST() { const response = NextResponse.json({ authenticated: false }); response.cookies.set(AUTH_COOKIE, "", { httpOnly: true, expires: new Date(0), sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" }); return response; }
