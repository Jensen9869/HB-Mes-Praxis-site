/**
 * Learning paths and course sessions.
 *
 *   Student (portal)                              Admin
 *   ─────────────────                             ─────
 *   picks a path the first time  → saved at once
 *   asks to change it            → waits ───────▶ approves / declines (student is emailed)
 *                                                 can also set a path directly
 *                                                 adds the session dates for each path
 *   sees "in session" / next start date ◀──────── sessions table
 */
import { Hono } from "hono";
import { sendEmail } from "./email";
import { customEmail } from "./email-templates";
import { PATHS, firstChoicePaths, isPath, pathLabel, programmeLabel } from "./labels";

/** Enrolments that are still running — only these can pick or change a path. */
const OPEN = ["awaiting_payment", "active", "approved", "payment_failed"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const today = () => new Date().toISOString().slice(0, 10);

/** Internal note on the enrolment, so admins can see the history of path choices. */
const note = (db: D1Database, enrolmentId: string, body: string) =>
  db.prepare("INSERT INTO notes (id, enrolment_id, body, visible_to_student) VALUES (?,?,?,0)").bind(crypto.randomUUID(), enrolmentId, body).run();

/** Sessions that are running now or still to come, soonest first. */
export const currentAndUpcomingSessions = (db: D1Database) =>
  db
    .prepare("SELECT id, path, title, starts_on, ends_on FROM sessions WHERE ends_on >= ? ORDER BY starts_on")
    .bind(today())
    .all();

// ── Student routes (mounted under /api/me, behind the student session check) ────
export const pathsMe = new Hono<{ Bindings: Env; Variables: { userId: string } }>();

type EnrolmentRow = { id: string; status: string; track: string | null; path: string | null; path_requested: string | null };
const ownEnrolment = (db: D1Database, id: string, userId: string) =>
  db
    .prepare("SELECT id, status, track, path, path_requested FROM enrolments WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .first<EnrolmentRow>();

/** First choice → saved immediately. Already has a path → becomes a change request for the admin. */
pathsMe.post("/enrolments/:id/path", async (c) => {
  const db = c.env.career_launch_db;
  const body = await c.req.json<{ path?: string; note?: string }>().catch(() => ({}) as { path?: string; note?: string });
  const path = body.path;
  if (!isPath(path)) return c.json({ error: "Please choose a path" }, 400);

  const e = await ownEnrolment(db, c.req.param("id"), c.get("userId"));
  if (!e) return c.json({ error: "not found" }, 404);
  if (!OPEN.includes(e.status)) return c.json({ error: "This enrolment has ended, so its path can no longer be changed." }, 409);

  if (!e.path) {
    if (!firstChoicePaths(e.track).includes(path)) return c.json({ error: "That path is not available for your programme track." }, 400);
    await db.prepare("UPDATE enrolments SET path = ? WHERE id = ? AND path IS NULL").bind(path, e.id).run();
    await note(db, e.id, `Student chose their path: ${pathLabel(path)}.`);
    return c.json({ ok: true, path });
  }

  if (path === e.path) return c.json({ error: "You are already on this path." }, 400);
  const reason = typeof body.note === "string" ? body.note.trim().slice(0, 500) : "";
  await db
    .prepare("UPDATE enrolments SET path_requested = ?, path_requested_at = datetime('now'), path_request_note = ? WHERE id = ?")
    .bind(path, reason || null, e.id)
    .run();
  await note(db, e.id, `Student asked to change path: ${pathLabel(e.path)} → ${pathLabel(path)}.${reason ? ` Reason: ${reason}` : ""}`);
  return c.json({ ok: true, requested: path });
});

/** The student withdraws their own change request. */
pathsMe.delete("/enrolments/:id/path-request", async (c) => {
  const db = c.env.career_launch_db;
  const e = await ownEnrolment(db, c.req.param("id"), c.get("userId"));
  if (!e) return c.json({ error: "not found" }, 404);
  if (!e.path_requested) return c.json({ ok: true });
  await db.prepare("UPDATE enrolments SET path_requested = NULL, path_requested_at = NULL, path_request_note = NULL WHERE id = ?").bind(e.id).run();
  await note(db, e.id, `Student withdrew their request to change path to ${pathLabel(e.path_requested)}.`);
  return c.json({ ok: true });
});

// ── Admin routes (mounted under /api/admin, behind the admin session check) ─────
export const pathsAdmin = new Hono<{ Bindings: Env }>();

/**
 * action "approve" → the requested path becomes the path
 *        "decline" → the request is dropped, the path stays
 *        "set"     → admin puts the student on `path` directly (any pending request is dropped)
 * The student is emailed about approve / decline; `message` is added to that email.
 */
pathsAdmin.post("/enrolments/:id/path", async (c) => {
  const db = c.env.career_launch_db;
  const id = c.req.param("id");
  const { action, path, message } = await c.req.json<{ action: string; path?: string; message?: string }>();

  const e = await db
    .prepare(
      `SELECT e.id, e.programme, e.path, e.path_requested, u.full_name, u.email
       FROM enrolments e JOIN users u ON u.id = e.user_id WHERE e.id = ?`,
    )
    .bind(id)
    .first<{ id: string; programme: string; path: string | null; path_requested: string | null; full_name: string; email: string }>();
  if (!e) return c.json({ error: "not found" }, 404);

  const clear = "path_requested = NULL, path_requested_at = NULL, path_request_note = NULL";
  const extra = typeof message === "string" && message.trim() ? `\n\n${message.trim().slice(0, 1000)}` : "";
  let emailBody = "";

  if (action === "set") {
    if (!isPath(path)) return c.json({ error: "Please choose a path" }, 400);
    await db.prepare(`UPDATE enrolments SET path = ?, ${clear} WHERE id = ?`).bind(path, id).run();
    await note(db, id, `Admin set the path to ${pathLabel(path)}${e.path ? ` (was ${pathLabel(e.path)})` : ""}.`);
  } else if (action === "approve" || action === "decline") {
    if (!e.path_requested) return c.json({ error: "There is no path change waiting for approval." }, 409);
    if (action === "approve") {
      await db.prepare(`UPDATE enrolments SET path = ?, ${clear} WHERE id = ?`).bind(e.path_requested, id).run();
      await note(db, id, `Admin approved the path change: ${pathLabel(e.path)} → ${pathLabel(e.path_requested)}.`);
      emailBody = `Your request to change path has been approved. You are now on the ${pathLabel(e.path_requested)} path of the ${programmeLabel(e.programme)}.${extra}`;
    } else {
      await db.prepare(`UPDATE enrolments SET ${clear} WHERE id = ?`).bind(id).run();
      await note(db, id, `Admin declined the path change to ${pathLabel(e.path_requested)}.`);
      emailBody = `We were not able to approve your request to change to the ${pathLabel(e.path_requested)} path. You remain on the ${pathLabel(e.path)} path of the ${programmeLabel(e.programme)}.${extra}`;
    }
  } else {
    return c.json({ error: "invalid action" }, 400);
  }

  let emailed = false;
  if (emailBody) {
    const subject = action === "approve" ? "Your path change is approved" : "About your path change request";
    const html = customEmail({ fullName: e.full_name || "there", message: emailBody });
    try {
      await sendEmail(c.env, { to: e.email, subject, html });
      await db
        .prepare("INSERT INTO emails_sent (id, enrolment_id, to_email, subject, body) VALUES (?,?,?,?,?)")
        .bind(crypto.randomUUID(), id, e.email, subject, html)
        .run();
      emailed = true;
    } catch (err) {
      console.error("path decision email failed", err);
    }
  }
  return c.json({ ok: true, emailed });
});

// Sessions: every session of every path, newest first, for the admin page.
pathsAdmin.get("/sessions", async (c) => {
  const rows = (await c.env.career_launch_db.prepare("SELECT id, path, title, starts_on, ends_on FROM sessions ORDER BY starts_on DESC").all()).results;
  return c.json({ rows, today: today() });
});

type SessionInput = { path?: string; title?: string; starts_on?: string; ends_on?: string };
function readSession(b: SessionInput) {
  if (!isPath(b.path)) return { error: "Please choose a path" };
  if (!DATE_RE.test(b.starts_on ?? "") || !DATE_RE.test(b.ends_on ?? "")) return { error: "Please enter a start and an end date" };
  // 2027-02-30 looks like a date but is not one: a real date survives a round trip unchanged.
  const real = (d: string) => { const t = new Date(d + "T00:00:00Z"); return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d; };
  if (!real(b.starts_on!) || !real(b.ends_on!)) return { error: "That date does not exist" };
  if (b.ends_on! < b.starts_on!) return { error: "The end date is before the start date" };
  return { path: b.path, title: (b.title ?? "").trim().slice(0, 120) || null, starts_on: b.starts_on!, ends_on: b.ends_on! };
}

pathsAdmin.post("/sessions", async (c) => {
  const s = readSession(await c.req.json<SessionInput>());
  if ("error" in s) return c.json({ error: s.error }, 400);
  const id = crypto.randomUUID();
  await c.env.career_launch_db
    .prepare("INSERT INTO sessions (id, path, title, starts_on, ends_on) VALUES (?,?,?,?,?)")
    .bind(id, s.path, s.title, s.starts_on, s.ends_on)
    .run();
  return c.json({ ok: true, id }, 201);
});

pathsAdmin.put("/sessions/:id", async (c) => {
  const s = readSession(await c.req.json<SessionInput>());
  if ("error" in s) return c.json({ error: s.error }, 400);
  const res = await c.env.career_launch_db
    .prepare("UPDATE sessions SET path = ?, title = ?, starts_on = ?, ends_on = ? WHERE id = ?")
    .bind(s.path, s.title, s.starts_on, s.ends_on, c.req.param("id"))
    .run();
  if (!res.meta.changes) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

pathsAdmin.delete("/sessions/:id", async (c) => {
  const res = await c.env.career_launch_db.prepare("DELETE FROM sessions WHERE id = ?").bind(c.req.param("id")).run();
  if (!res.meta.changes) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

export { PATHS };
