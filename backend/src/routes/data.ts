import { applyPatch } from "../data/applyPatch";
import { dataFor, publicSchools } from "../data/scope";
import { getDb, resetDb, saveDb } from "../db";
import { currentSession, fail, ok } from "../http/respond";
import type { Data } from "@shared/domain";

/** GET /api/data  → everything the signed-in person may see. */
export async function getData() {
  const session = currentSession();
  if (!session) return fail("Please sign in.", 401);
  const db = await getDb();
  return ok({ data: dataFor(db, session) });
}

/** PATCH /api/data  { patch: { fees: [...] } }  → saves the changed collections. */
export async function patchData(request: Request) {
  const session = currentSession();
  if (!session) return fail("Please sign in.", 401);

  const body = (await request.json().catch(() => null)) as { patch?: Partial<Data> } | null;
  if (!body?.patch || typeof body.patch !== "object") return fail("Missing patch.");

  const db = await getDb();
  const result = await applyPatch(db, session, body.patch);
  if (!result.ok) return fail(result.error, 403);

  await saveDb();
  return ok({ applied: result.applied });
}

/** POST /api/data/reset  → puts the demo data back. Platform admin only. */
export async function resetData() {
  const session = currentSession();
  if (session?.role !== "Super Admin") return fail("Only platform staff can reset demo data.", 403);
  await resetDb();
  return ok({ ok: true });
}

/** GET /api/schools  → the list of schools for the login page. Public. */
export async function schools() {
  const db = await getDb();
  return ok({ schools: publicSchools(db) });
}

/**
 * GET /api/demo-login  → password of the sample family, used by the "Fill demo credentials" button.
 * Remove this route before using the app with real schools.
 */
export async function demoLogin() {
  const db = await getDb();
  const sample = db.data.students.find((s) => s.parentLoginId === "p.aarav");
  return ok({ parentPassword: sample?.parentPassword ?? "" });
}
