import { randomUUID } from "node:crypto";
import { getDb } from "../db";
import { MAX_FILE_BYTES, getFileStore, looksLikePdf } from "../files";
import { currentSession, fail, ok } from "../http/respond";

/** Removes folders and odd characters from a file name, and keeps it short. */
function cleanFileName(raw: string): string {
  const justName = raw.split(/[\\/]/).pop() ?? "homework.pdf";
  const safe = justName.replace(/[^\w.\- ()]/g, "_").slice(0, 100);
  return safe || "homework.pdf";
}

/**
 * POST /api/files   (form data with one field called "file")
 * A student uploads a homework PDF. The answer is { file: { id, name, size } }.
 * The student then saves a submission that points to this id.
 */
export async function uploadFile(request: Request) {
  const session = currentSession();
  if (!session) return fail("Please sign in.", 401);
  if (session.role !== "Parent / Student" || session.studentId == null || session.schoolId == null) {
    return fail("Only a student or parent can upload homework.", 403);
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("Choose a PDF file first.");

  if (file.size > MAX_FILE_BYTES) return fail("That file is too big. The limit is 4 MB.");

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!looksLikePdf(bytes)) return fail("Only PDF files are accepted.");

  const meta = {
    id: randomUUID(),
    name: cleanFileName(file.name),
    size: bytes.length,
    mime: "application/pdf",
    schoolId: session.schoolId,
    studentId: session.studentId,
    createdAt: Date.now(),
  };
  await getFileStore().save({ meta, bytes });

  return ok({ file: { id: meta.id, name: meta.name, size: meta.size } });
}

/** File ids are random UUIDs. Anything else is rejected before touching the store. */
const ID_PATTERN = /^[a-f0-9-]{36}$/;

/**
 * GET /api/files/<id>
 * Opens a homework PDF. Allowed for:
 *   - the student who uploaded it,
 *   - teachers and the admin of the same school.
 */
export async function openFile(_request: Request, params: { id: string }) {
  const session = currentSession();
  if (!session) return fail("Please sign in.", 401);
  if (!ID_PATTERN.test(params.id)) return fail("File not found.", 404);

  const found = await getFileStore().find(params.id);
  if (!found) return fail("File not found.", 404);

  const sameSchool = session.schoolId != null && session.schoolId === found.meta.schoolId;
  const isStaff = session.role === "Teacher" || session.role === "Admin";
  const isOwner = session.role === "Parent / Student" && session.studentId === found.meta.studentId;

  // Staff may open a file only when it has been submitted to a homework.
  let allowed = isOwner;
  if (!allowed && isStaff && sameSchool) {
    const db = await getDb();
    allowed = db.data.submissions.some((s) => s.fileId === found.meta.id);
  }
  if (!allowed) return fail("You may not open this file.", 403);

  const encodedName = encodeURIComponent(found.meta.name);
  return new Response(new Uint8Array(found.bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename*=UTF-8''${encodedName}`,
      "Content-Length": String(found.bytes.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
