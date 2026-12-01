import type { IncomingMessage, ServerResponse } from "node:http";
import { Readable } from "node:stream";
import { login, logout, session } from "./routes/auth";
import { demoLogin, getData, patchData, resetData, schools } from "./routes/data";
import { openFile, uploadFile } from "./routes/files";
import { runWithContext } from "./http/context";
import { fail } from "./http/respond";

type Handler = (request: Request, params: { id: string }) => Promise<Response>;

/** Every address the backend answers. One line per address. */
const ROUTES: { method: string; path: RegExp; handler: Handler }[] = [
  { method: "POST", path: /^\/api\/auth\/login$/, handler: (r) => login(r) },
  { method: "POST", path: /^\/api\/auth\/logout$/, handler: () => logout() },
  { method: "GET", path: /^\/api\/auth\/session$/, handler: () => session() },
  { method: "GET", path: /^\/api\/schools$/, handler: () => schools() },
  { method: "GET", path: /^\/api\/demo-login$/, handler: () => demoLogin() },
  { method: "GET", path: /^\/api\/data$/, handler: () => getData() },
  { method: "PATCH", path: /^\/api\/data$/, handler: (r) => patchData(r) },
  { method: "POST", path: /^\/api\/data\/reset$/, handler: () => resetData() },
  { method: "POST", path: /^\/api\/files$/, handler: (r) => uploadFile(r) },
  { method: "GET", path: /^\/api\/files\/(?<id>[^/]+)$/, handler: (r, p) => openFile(r, p) },
];

/** Turns Node's request into a standard Request, so handlers can use request.json() and request.formData(). */
function toRequest(req: IncomingMessage): Request {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  return new Request(`http://${req.headers.host ?? "localhost"}${req.url}`, {
    method: req.method,
    headers,
    body: hasBody ? (Readable.toWeb(req) as ReadableStream) : undefined,
    // @ts-expect-error Node needs this when a request has a body.
    duplex: "half",
  });
}

/** Handles one request: finds the route, runs it, and writes the answer. */
export async function handle(req: IncomingMessage, res: ServerResponse) {
  const pathname = new URL(req.url ?? "/", "http://localhost").pathname;

  let response: Response;
  let setCookies: string[] = [];
  try {
    const request = toRequest(req);
    const known = ROUTES.filter((r) => r.path.test(pathname));
    const route = known.find((r) => r.method === req.method);
    if (!known.length) {
      response = fail("Not found.", 404);
    } else if (!route) {
      response = fail("Method not allowed.", 405);
    } else {
      const params = { id: route.path.exec(pathname)?.groups?.id ?? "" };
      const out = await runWithContext(req.headers.cookie ?? null, () => route.handler(request, params));
      response = out.result;
      setCookies = out.setCookies;
    }
  } catch (error) {
    console.error("Request failed:", error);
    response = fail("Something went wrong on the server.", 500);
  }

  const headers: Record<string, string | string[]> = {};
  response.headers.forEach((value, name) => (headers[name] = value));
  if (setCookies.length) headers["set-cookie"] = setCookies;
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
}
