import React, { useEffect, useState } from "react";
import { Search, Download, LogOut, Copy, Check } from "lucide-react";
import { api, apiUrl } from "../lib/api";
import { PortalShell, Card, Btn, inputCls, Spinner, ErrorBox } from "../components/PortalShell";
import { fmtDate } from "../lib/labels";
import { AdminTabs } from "./AdminTabs";

/**
 * /admin/subscribers — people who signed up through the pop-up on the public site
 * (ConvertBox → POST /api/webhooks/convertbox). See career-launch-api/src/subscribers.ts.
 */
type Row = {
  id: string; email: string; first_name: string | null; last_name: string | null;
  status: "subscribed" | "unsubscribed"; source: string | null; page: string | null;
  created_at: string; unsubscribed_at: string | null; unsubscribed_by: string | null;
};
type ListResponse = { rows: Row[]; counts: { status: string; n: number }[] };

export default function AdminSubscribers({ onSignOut }: { onSignOut: () => void }) {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [data, setData] = useState<ListResponse | null>(null);
  const [err, setErr] = useState("");
  const [busyId, setBusyId] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<Row | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = () => {
    setErr("");
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (debouncedQ) params.set("q", debouncedQ);
    return api<ListResponse>(`/api/admin/subscribers?${params}`)
      .then(setData)
      .catch((e) => setErr(e instanceof Error ? e.message : "Failed to load"));
  };
  useEffect(() => { load(); }, [status, debouncedQ]); // eslint-disable-line react-hooks/exhaustive-deps

  const signOut = async () => {
    await api("/api/admin/logout", { method: "POST" });
    onSignOut();
  };

  const act = async (id: string, run: () => Promise<unknown>) => {
    setBusyId(id);
    setErr("");
    try {
      await run();
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusyId("");
    }
  };
  const setSubscribed = (r: Row, on: boolean) =>
    act(r.id, () => api(`/api/admin/subscribers/${r.id}/status`, { method: "POST", json: { status: on ? "subscribed" : "unsubscribed" } }));
  const remove = (r: Row) => {
    setConfirmDelete(null);
    return act(r.id, () => api(`/api/admin/subscribers/${r.id}`, { method: "DELETE" }));
  };

  const countOf = (s: string) => data?.counts.find((c) => c.status === s)?.n ?? 0;
  const total = countOf("subscribed") + countOf("unsubscribed");

  const copyEmails = async () => {
    const emails = (data?.rows ?? []).filter((r) => r.status === "subscribed").map((r) => r.email).join(", ");
    try {
      await navigator.clipboard.writeText(emails);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErr("Could not copy — use Export CSV instead.");
    }
  };

  return (
    <PortalShell
      area="Admin"
      wide
      right={
        <>
          <a href={apiUrl("/api/admin/subscribers.csv")} className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white">
            <Download className="w-4 h-4" /> <span className="hidden md:inline">Export CSV</span>
          </a>
          <Btn variant="ghost" size="sm" onClick={signOut}><LogOut className="w-3.5 h-3.5" /> Sign out</Btn>
        </>
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold tracking-wider text-accent-ink uppercase mb-1">Career Launch</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">Subscribers</h1>
          <p className="text-sm text-slate-500 mt-1">People who signed up through the pop-up on the public site.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search email or name…" className={`${inputCls} pl-9`} />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </div>

      <AdminTabs current="subscribers" />

      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Chip active={status === ""} onClick={() => setStatus("")}>All <b>{total}</b></Chip>
        <Chip active={status === "subscribed"} onClick={() => setStatus("subscribed")}>Subscribed <b>{countOf("subscribed")}</b></Chip>
        <Chip active={status === "unsubscribed"} onClick={() => setStatus("unsubscribed")}>Unsubscribed <b>{countOf("unsubscribed")}</b></Chip>
        <button
          type="button"
          onClick={copyEmails}
          disabled={!data?.rows.some((r) => r.status === "subscribed")}
          className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ink disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy subscribed emails"}
        </button>
      </div>

      {err && <ErrorBox>{err}</ErrorBox>}
      {!data && !err && <Spinner />}

      {data && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto -mx-5 sm:-mx-6 -my-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-500 bg-slate-50 border-b border-slate-200">
                  <th className="px-5 py-3 font-semibold">Subscriber</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Signed up on</th>
                  <th className="px-3 py-3 font-semibold">Subscribed</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.rows.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    {total === 0 ? "No subscribers yet. They appear here as soon as someone signs up through the pop-up." : "No subscribers match."}
                  </td></tr>
                )}
                {data.rows.map((r) => {
                  const name = [r.first_name, r.last_name].filter(Boolean).join(" ");
                  const off = r.status === "unsubscribed";
                  return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <div className={`font-semibold ${off ? "text-slate-500" : "text-ink"}`}>{r.email}</div>
                        {name && <div className="text-xs text-slate-500">{name}</div>}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {off ? (
                          <>
                            <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Unsubscribed</span>
                            <div className="text-xs text-slate-500 mt-1">
                              {r.unsubscribed_at ? fmtDate(r.unsubscribed_at) : ""}{r.unsubscribed_by === "admin" ? " · by admin" : r.unsubscribed_by ? " · by them" : ""}
                            </div>
                          </>
                        ) : (
                          <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Subscribed</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-slate-600">{r.source || "—"}</td>
                      <td className="px-3 py-3 text-slate-600 whitespace-nowrap">{fmtDate(r.created_at)}</td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        {off ? (
                          <button type="button" disabled={busyId === r.id} onClick={() => setSubscribed(r, true)} className={linkBtn}>Resubscribe</button>
                        ) : (
                          <button type="button" disabled={busyId === r.id} onClick={() => setSubscribed(r, false)} className={linkBtn}>Unsubscribe</button>
                        )}
                        <button type="button" disabled={busyId === r.id} onClick={() => setConfirmDelete(r)} className={`${linkBtn} text-rose-600 hover:text-rose-700 ml-4`}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <p className="text-xs text-slate-500 mt-4 max-w-3xl">
        Only email people marked Subscribed, and include each person's own unsubscribe link in every email — it is the last column of
        the CSV export. Resubscribe someone only if they asked you to. Delete erases the person completely (for example after a
        "delete my data" request); if they sign up again they are added as new.
      </p>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true">
          <div className="bg-surface rounded-2xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-ink">Delete this subscriber?</h2>
            <p className="text-sm text-slate-600 mt-2">
              <strong className="text-ink">{confirmDelete.email}</strong> will be erased, including the record that they
              {confirmDelete.status === "unsubscribed" ? " unsubscribed" : " subscribed"}. This cannot be undone.
              To simply stop emails, use Unsubscribe instead.
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <Btn variant="ghost" size="sm" onClick={() => setConfirmDelete(null)}>Cancel</Btn>
              <Btn variant="danger" size="sm" onClick={() => remove(confirmDelete)}>Delete</Btn>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

const linkBtn = "text-xs font-semibold text-accent-ink hover:underline disabled:opacity-40 cursor-pointer disabled:cursor-default";

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer [&_b]:ml-1 [&_b]:font-bold ${
      active ? "bg-navy-solid text-white border-navy-solid" : "bg-surface text-slate-600 border-slate-200 hover:border-slate-300"
    }`}
  >
    {children}
  </button>
);
