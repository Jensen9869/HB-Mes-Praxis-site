import React, { useEffect, useState } from "react";
import { LogOut, Plus, Pencil, Trash2, CalendarDays } from "lucide-react";
import { api } from "../lib/api";
import { PortalShell, Card, Btn, Field, inputCls, Spinner, ErrorBox } from "../components/PortalShell";
import { PATHS, PATH_LABEL, fmtDay, daysBetween, sessionStatus, type Path, type Session } from "../lib/labels";
import { AdminTabs } from "./AdminTabs";

/**
 * /admin/sessions — when each path is taught.
 * A path is "in session" from the start date to the end date (both included). Students see, in
 * their portal, whether their path is in session now or when the next session starts.
 * API: career-launch-api/src/paths.ts
 */
type ListResponse = { rows: Session[]; today: string };
type Draft = { id?: string; path: Path; title: string; starts_on: string; ends_on: string };

export default function AdminSessions({ onSignOut }: { onSignOut: () => void }) {
  const [data, setData] = useState<ListResponse | null>(null);
  const [err, setErr] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Session | null>(null);
  const [showPast, setShowPast] = useState(false);

  const load = () =>
    api<ListResponse>("/api/admin/sessions")
      .then(setData)
      .catch((e) => setErr(e instanceof Error ? e.message : "Failed to load"));
  useEffect(() => { load(); }, []);

  const signOut = async () => {
    await api("/api/admin/logout", { method: "POST" });
    onSignOut();
  };

  const remove = async (s: Session) => {
    setConfirmDelete(null);
    setErr("");
    try {
      await api(`/api/admin/sessions/${s.id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not delete");
    }
  };

  const today = data?.today ?? "";

  return (
    <PortalShell
      area="Admin"
      wide
      right={<Btn variant="ghost" size="sm" onClick={signOut}><LogOut className="w-3.5 h-3.5" /> Sign out</Btn>}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold tracking-wider text-accent-ink uppercase mb-1">Career Launch</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">Sessions</h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            When each path is taught. Students see "In session now" during a session, and otherwise the date the next one starts.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} className="w-4 h-4 accent-[#ea580c]" />
          Show sessions that have ended
        </label>
      </div>

      <AdminTabs current="sessions" />

      {err && <ErrorBox>{err}</ErrorBox>}
      {!data && !err && <Spinner />}

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PATHS.map((path) => {
            const all = data.rows.filter((s) => s.path === path).sort((a, b) => a.starts_on.localeCompare(b.starts_on));
            const shown = showPast ? all : all.filter((s) => s.ends_on >= today);
            const hidden = all.length - shown.length;
            const { current, next } = sessionStatus(data.rows, path, today);
            return (
              <Card
                key={path}
                title={PATH_LABEL[path]}
                action={
                  <button
                    type="button"
                    onClick={() => setDraft({ path, title: "", starts_on: "", ends_on: "" })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add session
                  </button>
                }
              >
                {/* What students on this path see right now */}
                <div className="flex items-start gap-2 text-sm rounded-lg bg-soft border border-slate-200 px-3 py-2 mb-4">
                  <CalendarDays className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-600">
                    Students see:{" "}
                    <strong className="text-ink">
                      {current ? `In session now · until ${fmtDay(current.ends_on)}` : next ? `Next session starts ${fmtDay(next.starts_on)}` : "Dates to be announced"}
                    </strong>
                  </span>
                </div>

                {shown.length === 0 ? (
                  <p className="text-sm text-slate-500">{all.length === 0 ? "No sessions yet." : "No current or upcoming sessions."}</p>
                ) : (
                  <ul className="divide-y divide-slate-100 -my-2">
                    {shown.map((s) => {
                      const state = s.ends_on < today ? "ended" : s.starts_on <= today ? "now" : "upcoming";
                      const days = daysBetween(s.starts_on, s.ends_on) + 1;
                      return (
                        <li key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                          <div className="min-w-0">
                            <div className={`text-sm font-semibold ${state === "ended" ? "text-slate-500" : "text-ink"}`}>
                              {fmtDay(s.starts_on)} – {fmtDay(s.ends_on)}
                            </div>
                            <div className="text-xs text-slate-500">
                              {s.title ? `${s.title} · ` : ""}{Math.round(days / 7)} week{Math.round(days / 7) === 1 ? "" : "s"}
                              {state === "upcoming" && ` · starts in ${daysBetween(today, s.starts_on)} day${daysBetween(today, s.starts_on) === 1 ? "" : "s"}`}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                                state === "now" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : state === "upcoming" ? "bg-sky-50 text-sky-700 border-sky-200" : "bg-slate-100 text-slate-600 border-slate-200"
                              }`}
                            >
                              {state === "now" ? "In session" : state === "upcoming" ? "Upcoming" : "Ended"}
                            </span>
                            <button type="button" onClick={() => setDraft({ id: s.id, path, title: s.title ?? "", starts_on: s.starts_on, ends_on: s.ends_on })} className="text-slate-500 hover:text-ink cursor-pointer" aria-label="Edit session">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button type="button" onClick={() => setConfirmDelete(s)} className="text-slate-500 hover:text-rose-600 cursor-pointer" aria-label="Delete session">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {hidden > 0 && <p className="text-xs text-slate-400 mt-4">{hidden} ended session{hidden === 1 ? "" : "s"} hidden.</p>}
              </Card>
            );
          })}
        </div>
      )}

      {draft && <SessionForm draft={draft} existing={data?.rows ?? []} onClose={() => setDraft(null)} onSaved={() => { setDraft(null); load(); }} />}

      {confirmDelete && (
        <Dialog title="Delete this session?">
          <p className="text-sm text-slate-600 mt-2">
            <strong className="text-ink">{PATH_LABEL[confirmDelete.path as Path]}</strong>, {fmtDay(confirmDelete.starts_on)} – {fmtDay(confirmDelete.ends_on)}.
            Students will no longer see it in their portal. This cannot be undone.
          </p>
          <div className="flex justify-end gap-2 mt-5">
            <Btn variant="ghost" size="sm" onClick={() => setConfirmDelete(null)}>Cancel</Btn>
            <Btn variant="danger" size="sm" onClick={() => remove(confirmDelete)}>Delete</Btn>
          </div>
        </Dialog>
      )}
    </PortalShell>
  );
}

const Dialog: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true">
    <div className="bg-surface rounded-2xl shadow-xl max-w-md w-full p-6">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      {children}
    </div>
  </div>
);

function SessionForm({ draft, existing, onClose, onSaved }: { draft: Draft; existing: Session[]; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));

  // Two sessions of the same path at the same time is almost always a mistake — warn, but allow it.
  const overlap =
    d.starts_on && d.ends_on
      ? existing.find((s) => s.path === d.path && s.id !== d.id && s.starts_on <= d.ends_on && d.starts_on <= s.ends_on)
      : undefined;

  const save = async () => {
    if (!d.starts_on || !d.ends_on) return setErr("Please enter a start and an end date.");
    if (d.ends_on < d.starts_on) return setErr("The end date is before the start date.");
    setBusy(true);
    setErr("");
    try {
      const json = { path: d.path, title: d.title, starts_on: d.starts_on, ends_on: d.ends_on };
      await (d.id ? api(`/api/admin/sessions/${d.id}`, { method: "PUT", json }) : api("/api/admin/sessions", { method: "POST", json }));
      onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save");
      setBusy(false);
    }
  };

  return (
    <Dialog title={d.id ? "Edit session" : "Add a session"}>
      <div className="space-y-3 mt-4">
        <Field label="Path">
          <select value={d.path} onChange={(e) => set({ path: e.target.value as Path })} className={inputCls}>
            {PATHS.map((p) => <option key={p} value={p}>{PATH_LABEL[p]}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="First day"><input type="date" value={d.starts_on} onChange={(e) => set({ starts_on: e.target.value })} className={inputCls} /></Field>
          <Field label="Last day"><input type="date" value={d.ends_on} min={d.starts_on || undefined} onChange={(e) => set({ ends_on: e.target.value })} className={inputCls} /></Field>
        </div>
        <Field label="Name (optional)">
          <input value={d.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} placeholder="e.g. January 2027 intake" className={inputCls} />
        </Field>
        {overlap && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            This overlaps another {PATH_LABEL[d.path]} session ({fmtDay(overlap.starts_on)} – {fmtDay(overlap.ends_on)}). You can still save it.
          </p>
        )}
        {err && <p className="text-xs text-rose-600">{err}</p>}
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <Btn variant="ghost" size="sm" onClick={onClose}>Cancel</Btn>
        <Btn size="sm" onClick={save} disabled={busy}>{busy ? "Saving…" : d.id ? "Save changes" : "Add session"}</Btn>
      </div>
    </Dialog>
  );
}
