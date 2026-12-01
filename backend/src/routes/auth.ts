import { checkLogin } from "../auth/authService";
import { createSessionToken } from "../auth/sessionCookie";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "../config/env";
import { getDb } from "../db";
import { clearCookie, setCookie } from "../http/context";
import { currentSession, fail, ok } from "../http/respond";
import type { Role } from "@shared/domain";

const ROLES: Role[] = ["Parent / Student", "Teacher", "Admin", "Super Admin"];

/** POST /api/auth/login  { role, schoolId, loginId, password } → { session } and sets the cookie. */
export async function login(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || !ROLES.includes(body.role)) return fail("Invalid request.");
  if (!String(body.loginId ?? "").trim() || !body.password) return fail("Enter your login ID and password.");

  const db = await getDb();
  const result = checkLogin(db.data, {
    role: body.role,
    schoolId: typeof body.schoolId === "number" ? body.schoolId : null,
    loginId: String(body.loginId),
    password: String(body.password),
  });
  if (!result.ok) return fail(result.error, 401);

  setCookie(SESSION_COOKIE, createSessionToken(result.session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE,
  });
  return ok({ session: result.session });
}

/** POST /api/auth/logout  → clears the cookie. */
export async function logout() {
  clearCookie(SESSION_COOKIE);
  return ok({ ok: true });
}

/** GET /api/auth/session  → { session } for the signed-in person, or { session: null }. */
export async function session() {
  return ok({ session: currentSession() });
}
