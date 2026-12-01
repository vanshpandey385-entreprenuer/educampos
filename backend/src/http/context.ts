import { AsyncLocalStorage } from "node:async_hooks";

/**
 * The cookies of the request that is being handled.
 * Handlers read cookies with `getCookie` and send new ones with `setCookie` / `clearCookie`.
 * The server (app.ts) puts the Set-Cookie headers on the response afterwards.
 */
interface RequestContext {
  cookies: Record<string, string>;
  setCookies: string[];
}

const storage = new AsyncLocalStorage<RequestContext>();

export function runWithContext<T>(cookieHeader: string | null, fn: () => Promise<T>) {
  const cookies: Record<string, string> = {};
  for (const part of (cookieHeader ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) cookies[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  const ctx: RequestContext = { cookies, setCookies: [] };
  return storage.run(ctx, async () => ({ result: await fn(), setCookies: ctx.setCookies }));
}

const current = () => {
  const ctx = storage.getStore();
  if (!ctx) throw new Error("No request is being handled.");
  return ctx;
};

export const getCookie = (name: string): string | undefined => current().cookies[name];

export function setCookie(
  name: string,
  value: string,
  opts: { maxAge: number; httpOnly?: boolean; secure?: boolean; sameSite?: "lax" | "strict"; path?: string },
) {
  const parts = [`${name}=${encodeURIComponent(value)}`, `Path=${opts.path ?? "/"}`, `Max-Age=${opts.maxAge}`];
  if (opts.httpOnly) parts.push("HttpOnly");
  if (opts.secure) parts.push("Secure");
  parts.push(`SameSite=${opts.sameSite === "strict" ? "Strict" : "Lax"}`);
  current().setCookies.push(parts.join("; "));
}

export const clearCookie = (name: string) => setCookie(name, "", { maxAge: 0, httpOnly: true });
