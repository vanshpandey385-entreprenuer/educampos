import { readSessionToken } from "../auth/sessionCookie";
import { SESSION_COOKIE } from "../config/env";
import type { Session } from "@shared/domain";
import { getCookie } from "./context";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** Sends a JSON success response. */
export function ok<T>(body: T, status = 200) {
  return json(body, status);
}

/** Sends a JSON error response: { error: "message" }. */
export function fail(message: string, status = 400) {
  return json({ error: message }, status);
}

/** Returns the signed-in session from the cookie, or null. */
export function currentSession(): Session | null {
  return readSessionToken(getCookie(SESSION_COOKIE));
}
