import { NextResponse } from "next/server";
import { z } from "zod";
import { AUTH_COOKIE } from "@/backend/config/auth.config";
import { createSessionToken, verifyDatabaseCredentials } from "@/backend/services/auth.service";
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export async function POST(request: Request) {
  try {
    const data = schema.parse(await request.json());
    const user = await verifyDatabaseCredentials(data.email, data.password);
    if (!user)
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 },
      );
    const response = NextResponse.json({ authenticated: true, role: user.role });
    response.cookies.set(AUTH_COOKIE, createSessionToken(user), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 8,
      path: "/",
    });
    return response;
  } catch (error) {
    if (error instanceof z.ZodError)
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 },
      );
    console.error("Login error", error);
    return NextResponse.json({ message: "Unable to sign in" }, { status: 500 });
  }
}
