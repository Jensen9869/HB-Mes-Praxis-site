/**
 * Newsletter subscribers.
 *
 *   ConvertBox pop-up ──POST /api/webhooks/convertbox?key=…──▶ subscribers table ──▶ Admin → Subscribers
 *
 * How a subscriber unsubscribes:
 *   1. their personal link (/api/unsubscribe?t=<token>) — in the confirmation email sent when they
 *      sign up, and it must be in every email sent to them afterwards;
 *   2. the "Unsubscribe" link in the website footer (/api/unsubscribe) — they type their email.
 */
import { Hono } from "hono";
import { esc, subscribedEmail } from "./email-templates";
import { sendEmail } from "./email";

type Bindings = Env & { CONVERTBOX_WEBHOOK_KEY: string };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max = 200) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

/** Compare two secrets without leaking, through timing, how much of a guess was right. */
function sameSecret(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Unsubscribe links always use the API's public address — never the address a request happened to
 * come in on. (ConvertBox calls the webhook on the *.workers.dev address, because Cloudflare's bot
 * protection on birthdaymessaging.io blocks it; subscribers must not see that address.)
 */
const API_ORIGIN = "https://api.praxis.birthdaymessaging.io";
export const unsubscribeUrl = (token: string) =>
  `${API_ORIGIN}/api/unsubscribe?t=${token}`;

// ── Public routes: the ConvertBox webhook and the unsubscribe page ──────────────
export const subscribersPublic = new Hono<{ Bindings: Bindings }>();

/**
 * ConvertBox calls this each time the pop-up form is submitted. ConvertBox does not sign its
 * webhooks, so the URL carries a secret key (?key=…) that only ConvertBox and this API know.
 * Body: { email, first_name?, last_name?, convertbox_name?, "$referer"?, … }
 */
subscribersPublic.post("/webhooks/convertbox", async (c) => {
  if (
    !sameSecret(c.req.query("key") ?? "", c.env.CONVERTBOX_WEBHOOK_KEY ?? "")
  ) {
    return c.json({ error: "unauthorised" }, 401);
  }
  const b = await c.req
    .json<Record<string, unknown>>()
    .catch(() => ({}) as Record<string, unknown>);
  const email = String(b.email ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254)
    return c.json({ error: "valid email required" }, 400);
  // The "Send test" button in ConvertBox posts a made-up contact: accept it, store nothing.
  if (email.endsWith("@convertbox.com"))
    return c.json({ ok: true, test: true });

  const db = c.env.career_launch_db;
  /** Confirmation email with their unsubscribe link. Sent in the background so ConvertBox is not kept waiting. */
  const confirm = (token: string, firstName: string | null) =>
    c.executionCtx.waitUntil(
      sendEmail(c.env, {
        to: email,
        subject: "You're subscribed — Career Launch Platform",
        html: subscribedEmail({
          firstName,
          unsubscribeLink: unsubscribeUrl(token),
        }),
      }).catch((e) => console.error("subscribe confirmation email failed", e)),
    );

  const existing = await db
    .prepare(
      "SELECT id, status, token, first_name FROM subscribers WHERE email = ?",
    )
    .bind(email)
    .first<{
      id: string;
      status: string;
      token: string;
      first_name: string | null;
    }>();
  if (existing) {
    // Signing up again after unsubscribing is a fresh, deliberate opt-in.
    await db
      .prepare(
        `UPDATE subscribers SET status = 'subscribed', unsubscribed_at = NULL, unsubscribed_by = NULL,
                first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name) WHERE id = ?`,
      )
      .bind(clean(b.first_name), clean(b.last_name), existing.id)
      .run();
    // Already subscribed → nothing new to tell them. Coming back after unsubscribing → confirm again.
    if (existing.status === "unsubscribed")
      confirm(existing.token, clean(b.first_name) ?? existing.first_name);
    return c.json({ ok: true, existing: true });
  }
  const token =
    crypto.randomUUID().replace(/-/g, "") +
    crypto.randomUUID().replace(/-/g, "");
  await db
    .prepare(
      "INSERT INTO subscribers (id, email, first_name, last_name, source, page, token) VALUES (?,?,?,?,?,?,?)",
    )
    .bind(
      crypto.randomUUID(),
      email,
      clean(b.first_name),
      clean(b.last_name),
      clean(b.convertbox_name),
      clean(b["$referer"], 500),
      token,
    )
    .run();
  confirm(token, clean(b.first_name));
  return c.json({ ok: true }, 201);
});

const page = (title: string, body: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} · Career Launch Platform</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#334155;margin:0;padding:3rem 1rem;line-height:1.6}
  main{max-width:30rem;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:1rem;padding:2rem}
  h1{font-size:1.35rem;color:#102a43;margin:0 0 .75rem} p{margin:.5rem 0}
  label{display:block;font-weight:600;color:#102a43;margin-top:1rem}
  input{width:100%;box-sizing:border-box;margin-top:.4rem;padding:.65rem .8rem;border:1px solid #cbd5e1;border-radius:.6rem;font:inherit}
  button{margin-top:1rem;padding:.7rem 1.4rem;border:0;border-radius:.6rem;background:#102a43;color:#fff;font:inherit;font-weight:600;cursor:pointer}
  a{color:#0369a1} .muted{color:#64748b;font-size:.9rem;margin-top:1.25rem}
</style></head><body><main>${body}</main></body></html>`;

const invalidLink = page(
  "Link not recognised",
  `<h1>This link is not recognised</h1>
<p>It may have been copied incompletely. To unsubscribe, email
<a href="mailto:support@birthdaymessaging.io">support@birthdaymessaging.io</a> from the address you subscribed with.</p>`,
);

/** The page behind the "Unsubscribe" link in the website footer: type your email, press the button. */
const emailForm = (error = "") =>
  page(
    "Unsubscribe",
    `<h1>Unsubscribe from our emails</h1>
<p>Enter the email address you subscribed with and we will stop sending you career tips and programme updates.</p>
${error ? `<p style="color:#b91c1c">${esc(error)}</p>` : ""}
<form method="post" action="/api/unsubscribe">
  <label for="email">Email address</label>
  <input id="email" name="email" type="email" required autocomplete="email" placeholder="you@example.com">
  <button type="submit">Unsubscribe</button>
</form>
<p class="muted">This only stops the newsletter. Emails about a programme you are enrolled in (payments, sign-in links) are not affected.</p>`,
  );

async function unsubscribeByEmail(c: any) {
  const form = await c.req.parseBody().catch(() => ({}));
  const email = String(form.email ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254)
    return c.html(emailForm("Please enter a valid email address."), 400);
  await c.env.career_launch_db
    .prepare(
      "UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = datetime('now'), unsubscribed_by = 'subscriber' WHERE email = ? AND status = 'subscribed'",
    )
    .bind(email)
    .run();
  // Same answer whether or not the address was on the list, so the page cannot be used to find out who subscribed.
  return c.html(
    page(
      "Unsubscribed",
      `<h1>You have been unsubscribed</h1>
<p>If <strong>${esc(email)}</strong> was on our list, it has been removed and will not receive any more newsletter emails.</p>
<p class="muted">Unsubscribed by mistake? Subscribe again any time on <a href="https://praxis.birthdaymessaging.io">praxis.birthdaymessaging.io</a>.</p>`,
    ),
  );
}

/**
 * The link in emails. Opening it only shows a confirm button: email security scanners open
 * every link in a message, and must not be able to unsubscribe people by doing so.
 */
subscribersPublic.get("/unsubscribe", async (c) => {
  const token = c.req.query("t") ?? "";
  if (!token) return c.html(emailForm());
  const sub = token
    ? await c.env.career_launch_db
        .prepare("SELECT email, status FROM subscribers WHERE token = ?")
        .bind(token)
        .first<{ email: string; status: string }>()
    : null;
  if (!sub) return c.html(invalidLink, 404);
  if (sub.status === "unsubscribed") {
    return c.html(
      page(
        "Unsubscribed",
        `<h1>You are unsubscribed</h1><p><strong>${esc(sub.email)}</strong> will not receive any more emails from us.</p>`,
      ),
    );
  }
  return c.html(
    page(
      "Unsubscribe",
      `<h1>Unsubscribe from our emails?</h1>
<p>We will stop sending career tips and programme updates to <strong>${esc(sub.email)}</strong>.</p>
<form method="post" action="/api/unsubscribe?t=${encodeURIComponent(token)}"><button type="submit">Yes, unsubscribe me</button></form>
<p class="muted">Changed your mind? Just close this page.</p>`,
    ),
  );
});

/** The confirm button above — and the one-click "Unsubscribe" button mail apps show (List-Unsubscribe-Post). */
subscribersPublic.post("/unsubscribe", async (c) => {
  const token = c.req.query("t") ?? "";
  if (!token) return unsubscribeByEmail(c);
  const sub = token
    ? await c.env.career_launch_db
        .prepare("SELECT id, email FROM subscribers WHERE token = ?")
        .bind(token)
        .first<{ id: string; email: string }>()
    : null;
  if (!sub) return c.html(invalidLink, 404);
  await c.env.career_launch_db
    .prepare(
      "UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = datetime('now'), unsubscribed_by = 'subscriber' WHERE id = ? AND status = 'subscribed'",
    )
    .bind(sub.id)
    .run();
  return c.html(
    page(
      "Unsubscribed",
      `<h1>You have been unsubscribed</h1>
<p><strong>${esc(sub.email)}</strong> will not receive any more emails from us.</p>
<p class="muted">Unsubscribed by mistake? Subscribe again any time on <a href="https://praxis.birthdaymessaging.io">praxis.birthdaymessaging.io</a>.</p>`,
    ),
  );
});

// ── Admin routes (mounted under /api/admin, behind the admin session check) ──────
export const subscribersAdmin = new Hono<{ Bindings: Bindings }>();

// A cell starting with = + - @ is run as a formula by Excel; a leading ' makes it plain text.
const csvCell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

subscribersAdmin.get("/subscribers", async (c) => {
  const db = c.env.career_launch_db;
  const status = c.req.query("status");
  const q = (c.req.query("q") ?? "").trim().toLowerCase();
  const where: string[] = [];
  const args: string[] = [];
  if (status === "subscribed" || status === "unsubscribed") {
    where.push("status = ?");
    args.push(status);
  }
  if (q) {
    where.push(
      "(email LIKE ? OR lower(COALESCE(first_name,'') || ' ' || COALESCE(last_name,'')) LIKE ?)",
    );
    args.push(`%${q}%`, `%${q}%`);
  }
  const rows = (
    await db
      .prepare(
        `SELECT id, email, first_name, last_name, status, source, page, created_at, unsubscribed_at, unsubscribed_by
         FROM subscribers ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 1000`,
      )
      .bind(...args)
      .all()
  ).results;
  const counts = (
    await db
      .prepare("SELECT status, COUNT(*) AS n FROM subscribers GROUP BY status")
      .all<{ status: string; n: number }>()
  ).results;
  return c.json({ rows, counts });
});

subscribersAdmin.post("/subscribers/:id/status", async (c) => {
  const { status } = await c.req.json<{ status: string }>();
  if (status !== "subscribed" && status !== "unsubscribed")
    return c.json({ error: "invalid status" }, 400);
  const res = await c.env.career_launch_db
    .prepare(
      status === "unsubscribed"
        ? "UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = datetime('now'), unsubscribed_by = 'admin' WHERE id = ?"
        : "UPDATE subscribers SET status = 'subscribed', unsubscribed_at = NULL, unsubscribed_by = NULL WHERE id = ?",
    )
    .bind(c.req.param("id"))
    .run();
  if (!res.meta.changes) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

/** Erase a subscriber completely (e.g. a privacy / "delete my data" request). */
subscribersAdmin.delete("/subscribers/:id", async (c) => {
  const res = await c.env.career_launch_db
    .prepare("DELETE FROM subscribers WHERE id = ?")
    .bind(c.req.param("id"))
    .run();
  if (!res.meta.changes) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

/** Current subscribers only, each with their personal unsubscribe link — ready for a mail-out. */
subscribersAdmin.get("/subscribers.csv", async (c) => {
  const rows = (
    await c.env.career_launch_db
      .prepare(
        "SELECT email, first_name, last_name, source, created_at, token FROM subscribers WHERE status = 'subscribed' ORDER BY created_at DESC",
      )
      .all<any>()
  ).results;
  const csv = [
    "email,first_name,last_name,source,subscribed,unsubscribe_link",
    ...rows.map((r: any) =>
      [
        r.email,
        r.first_name,
        r.last_name,
        r.source,
        r.created_at,
        unsubscribeUrl(r.token),
      ]
        .map(csvCell)
        .join(","),
    ),
  ].join("\n");
  return c.body(csv, 200, {
    "Content-Type": "text/csv",
    "Content-Disposition": "attachment; filename=subscribers.csv",
  });
});
