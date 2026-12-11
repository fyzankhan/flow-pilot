import crypto from "node:crypto";
import { authConfig } from "@/backend/config/auth.config";
import { getDataSource } from "@/backend/database/data-source";
import { AdminUser } from "@/backend/entities/admin-user.entity";

export type AuthSession = { sub: string; email: string; role: "ADMIN"; exp: number };

function base64(value: string) { return Buffer.from(value).toString("base64url"); }
function sign(value: string) { return crypto.createHmac("sha256", authConfig.AUTH_SECRET).update(value).digest("base64url"); }

export function createSessionToken(user: Pick<AdminUser, "id" | "email" | "role">) {
  const payload: AuthSession = { sub: String(user.id), email: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8 };
  const body = base64(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined): AuthSession | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature || sign(body) !== signature) return null;
  try {
    const session = JSON.parse(Buffer.from(body, "base64url").toString()) as AuthSession;
    return session.exp > Math.floor(Date.now() / 1000) && session.role === "ADMIN" ? session : null;
  } catch { return null; }
}

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password: string, storedHash: string) {
  const [, salt, expected] = storedHash.split("$");
  if (!salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64).toString("hex");
  return actual.length === expected.length && crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}

export async function findAdminByEmail(email: string) {
  const dataSource = await getDataSource();
  return dataSource.getRepository(AdminUser).findOne({ where: { email: email.toLowerCase(), isActive: true } });
}

export async function verifyDatabaseCredentials(email: string, password: string) {
  const user = await findAdminByEmail(email);
  return user && verifyPassword(password, user.passwordHash) ? user : null;
}
