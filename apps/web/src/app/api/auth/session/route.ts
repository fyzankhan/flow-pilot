import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { AUTH_COOKIE } from "@/backend/config/auth.config";
import { verifySessionToken } from "@/backend/services/auth.service";
export async function GET() { const session = verifySessionToken((await cookies()).get(AUTH_COOKIE)?.value); return session ? NextResponse.json({ authenticated: true, session: { email: session.email, role: session.role } }) : NextResponse.json({ authenticated: false }, { status: 401 }); }
