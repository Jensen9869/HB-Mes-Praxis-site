import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, LogOut, Pencil, Check, ExternalLink, CreditCard, BookOpen, MessageSquare, FileText, Users, CalendarDays, Compass, Clock, ArrowRight } from "lucide-react";
import { api, apiUrl, ApiError } from "../lib/api";
import { useWaitForSignIn } from "../lib/useWaitForSignIn";
import { PortalShell, Card, Btn, Field, inputCls, Spinner, ErrorBox } from "../components/PortalShell";
import { StatusPill } from "../components/StatusPill";
import {
  programmeLabel, trackLabel, billingLabel, fmtDate, money, STATUS_HINT, type Status,
  PATH_LABEL, PATH_BLURB, PATHS, isPath, firstChoicePaths, sessionStatus, fmtDay, daysBetween, type Path, type Session,
} from "../lib/labels";

type Me = {
  user: { id: string; email: string; full_name: string; institution: string | null; graduation_year: number | null; created_at: string };
  enrolments: {
    id: string; programme: string; track: string | null; status: Status; billing: string; created_at: string; approved_at: string | null;
    mentor_name: string | null; mentor_email: string | null;
    path: string | null; path_requested: string | null; path_requested_at: string | null;
  }[];
  sessions: Session[]; // sessions running now or still to come, for every path
  today: string; // YYYY-MM-DD, from the server
  payments: { id: string; amount: number; refunded_amount?: number; currency: string; status: string; paid_at: string; programme: string }[];
  updates: { id: string; body: string; created_at: string; programme: string }[];
  mentoring: { id: string; programme: string; track: string | null; status: Status; full_name: string; email: string }[];
  isMentor: boolean;
};

export default function PortalPage() {
  const [state, setState] = useState<"loading" | "unauth" | "ready" | "error">("loading");
  const [me, setMe] = useState<Me | null>(null);
  const [params] = useSearchParams();

  const load = useCallback(async () => {
    try {
      setMe(await api<Me>("/api/me"));
      setState("ready");
    } catch (e) {
      setState(e instanceof ApiError && e.status === 401 ? "unauth" : "error");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (state === "loading") return <PortalShell area="Student Portal"><Spinner /></PortalShell>;
  if (state === "error")
    return (
      <PortalShell area="Student Portal">
        <ErrorBox>Could not load your portal. Please refresh, or email us if it keeps happening.</ErrorBox>
      </PortalShell>
    );
  if (state === "unauth" || !me) return <SignIn expired={params.get("error") === "expired"} onSignedIn={load} />;

  const signOut = async () => {
    await api("/api/me/logout", { method: "POST" });
    setState("unauth");
    setMe(null);
  };

  const firstName = me.user.full_name.trim().split(" ")[0]; // empty for someone who signed in before enrolling
  const isNew = !firstName && me.enrolments.length === 0;

  return (
    <PortalShell
      area="Student Portal"
      right={
        <>
          <span className="hidden lg:inline text-slate-300 truncate max-w-56">{me.user.email}</span>
          <Btn variant="ghost" size="sm" onClick={signOut} aria-label="Sign out" title="Sign out"><LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> <span className="hidden sm:inline">Sign out</span></Btn>
        </>
      }
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-accent-ink uppercase mb-1">{isNew ? "Welcome" : "Welcome back"}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">{firstName ? `Hi ${firstName}` : "Hi there"}</h1>
        </div>
        {/* Jump links: the page is long on a phone */}
        <nav aria-label="Sections" className="flex flex-wrap gap-2 text-xs font-semibold">
          {[["#programmes", "Programmes"], ["#updates", "Updates"], ["#payments", "Payments"], ["#details", "My details"]].map(([href, label]) => (
            <a key={href} href={href} className="px-3 py-1.5 rounded-full bg-surface border border-slate-200 text-slate-600 hover:text-ink hover:border-slate-300">{label}</a>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section id="programmes" className="scroll-mt-24 space-y-6">
            <Enrolments me={me} onChanged={load} />
          </section>
          {me.isMentor && <Mentoring list={me.mentoring} />}
          <Progress />
          <section id="payments" className="scroll-mt-24"><Payments payments={me.payments} /></section>
        </div>
        <div className="space-y-6">
          <section id="updates" className="scroll-mt-24">
            <Updates updates={me.updates} isApprentice={me.enrolments.some((e) => e.programme === "apprenticeship")} />
          </section>
          <section id="details" className="scroll-mt-24"><Profile me={me} onSaved={load} /></section>
          <Card title="Need help?">
            <p className="text-sm text-slate-600 leading-relaxed">
              Questions about your programme, payments or anything else — email{" "}
              <a href="mailto:support@birthdaymessaging.io" className="text-accent-ink font-semibold">support@birthdaymessaging.io</a>.
            </p>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}

/* ───────────────────────── Sign in (magic link) ───────────────────────── */

function SignIn({ expired, onSignedIn }: { expired: boolean; onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  // When the magic link is clicked (usually in another tab), this tab loads the portal by itself.
  useWaitForSignIn(sent, onSignedIn);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr("Please enter a valid email address");
    setErr("");
    setBusy(true);
    try {
      await api("/api/auth/magic-link", { method: "POST", json: { email: email.trim() } });
      setSent(true);
    } catch {
      setErr("Could not send the link. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalShell area="Student Portal">
      <div className="max-w-md mx-auto mt-6">
        <Card>
          {sent ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto"><Check className="w-6 h-6" /></div>
              <h1 className="text-lg font-bold text-ink">Check your email</h1>
              <p className="text-sm text-slate-600">A one-time sign-in link is on its way to <strong>{email.trim()}</strong>. Click it and this page will open your portal automatically.</p>
              <p className="text-xs text-slate-500">The link works once and expires in 15 minutes. Nothing after a minute or two? Check your spam folder.</p>
              <p className="text-xs text-slate-400 animate-pulse">Waiting for you to click the link…</p>
              <button type="button" onClick={() => setSent(false)} className="text-xs font-semibold text-accent-ink cursor-pointer">Use a different email</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-ink">Sign in to your portal</h1>
                <p className="text-sm text-slate-600 mt-1">Enter your email and we'll send you a one-time sign-in link — no password needed. If you have already applied, use the email you applied with.</p>
              </div>
              {expired && <ErrorBox>That sign-in link has expired or was already used. Request a new one below.</ErrorBox>}
              <Field label="Email address">
                <div className="relative">
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" className={`${inputCls} pl-9`} />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </Field>
              {err && <p className="text-xs text-rose-600">{err}</p>}
              <Btn type="submit" disabled={busy} className="w-full">{busy ? "Sending…" : "Send sign-in link"}</Btn>
            </form>
          )}
        </Card>
      </div>
    </PortalShell>
  );
}

/* ───────────────────────── Sections ───────────────────────── */

function Enrolments({ me, onChanged }: { me: Me; onChanged: () => void }) {
  if (!me.enrolments.length)
    return (
      <Card title="My programmes">
        <p className="text-sm text-slate-600">
          You have not enrolled in a programme yet. When you do, your enrolment, payments and updates will appear here.
        </p>
        <a href="/#programmes" className="inline-flex items-center mt-3 px-4 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg transition-colors">
          Explore the programmes →
        </a>
      </Card>
    );
  return (
    <>
      {me.enrolments.map((e) => (
        <ProgrammeCard key={e.id} e={e} sessions={me.sessions ?? []} today={me.today ?? new Date().toISOString().slice(0, 10)} onChanged={onChanged} />
      ))}
    </>
  );
}

type Enrolment = Me["enrolments"][number];
const ENDED: Status[] = ["rejected", "cancelled", "completed"];

/** One programme: status, the path (choose / change), when it is taught, the mentor, and what to do next. */
function ProgrammeCard({ e, sessions, today, onChanged }: { e: Enrolment; sessions: Session[]; today: string; onChanged: () => void }) {
  const ended = ENDED.includes(e.status);
  const path = isPath(e.path) ? e.path : null;
  const [changing, setChanging] = useState(false);

  return (
    <div className="bg-surface rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="bg-navy text-white px-5 sm:px-6 py-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">{programmeLabel(e.programme)}</h2>
          <p className="text-xs text-slate-300 mt-0.5">
            {e.track && e.track !== "undecided" ? `${trackLabel(e.track)} · ` : ""}{billingLabel(e.billing)} · applied {fmtDate(e.created_at)}
          </p>
        </div>
        <StatusPill status={e.status} />
      </div>

      <div className="px-5 sm:px-6 py-5 space-y-5">
        {!ended && <Steps e={e} path={path} sessions={sessions} today={today} />}

        <p className="text-sm text-slate-600">{STATUS_HINT[e.status] ?? ""}</p>

        {e.status === "awaiting_payment" && (
          <a
            href={apiUrl(`/api/payments/paypal/start?enrolment=${e.id}`)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-accent hover:bg-accent-hover rounded-lg"
          >
            <CreditCard className="w-4 h-4" /> Pay now with PayPal
          </a>
        )}
        {e.status === "payment_failed" && (
          <a href="https://www.paypal.com/myaccount/autopay/" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
            Update payment method in PayPal <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        {/* No path yet → choosing one is the main thing on the card */}
        {!path && !ended && <PathPicker e={e} sessions={sessions} today={today} onChanged={onChanged} />}

        {path && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Tile icon={<Compass className="w-4 h-4" />} label="Your path">
              <div className="font-semibold text-ink">{PATH_LABEL[path]}</div>
              {e.path_requested && isPath(e.path_requested) ? (
                <PendingChange e={e} onChanged={onChanged} />
              ) : (
                !ended && !changing && (
                  <button type="button" onClick={() => setChanging(true)} className="mt-1 text-xs font-semibold text-accent-ink cursor-pointer">
                    Request a change
                  </button>
                )
              )}
            </Tile>
            <Tile icon={<CalendarDays className="w-4 h-4" />} label="Sessions">
              {ended ? <span className="text-slate-500">—</span> : <SessionLine path={path} sessions={sessions} today={today} />}
            </Tile>
          </div>
        )}
        {path && changing && !e.path_requested && (
          <PathPicker e={e} sessions={sessions} today={today} onChanged={() => { setChanging(false); onChanged(); }} onCancel={() => setChanging(false)} />
        )}

        {e.mentor_name && (
          <div className="flex items-center gap-2 text-sm bg-sky-50 border border-sky-100 rounded-lg px-3 py-2">
            <Users className="w-4 h-4 text-sky-ink shrink-0" />
            <span>Your mentor: <strong className="text-ink">{e.mentor_name}</strong>
              {e.mentor_email && <> · <a href={`mailto:${e.mentor_email}`} className="text-accent-ink">{e.mentor_email}</a></>}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

const Tile: React.FC<{ icon: React.ReactNode; label: string; children: React.ReactNode }> = ({ icon, label, children }) => (
  <div className="rounded-xl border border-slate-200 bg-soft px-4 py-3 text-sm">
    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">{icon} {label}</div>
    {children}
  </div>
);

/** "In session now · until …" / "Next session starts …" / "Dates to be announced". */
function SessionLine({ path, sessions, today, compact = false }: { path: Path; sessions: Session[]; today: string; compact?: boolean }) {
  const { current, next } = sessionStatus(sessions, path, today);
  const inDays = (day: string) => {
    const n = daysBetween(today, day);
    return n === 1 ? "tomorrow" : `in ${n} days`;
  };
  if (current)
    return (
      <div>
        <div className="flex items-center gap-1.5 font-semibold text-emerald-700">
          <span className="relative flex w-2 h-2"><span className="absolute inline-flex w-full h-full rounded-full bg-emerald-500 opacity-60 animate-ping" /><span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" /></span>
          In session now
        </div>
        <div className="text-xs text-slate-500 mt-0.5">
          {current.title ? `${current.title} · ` : ""}until {fmtDay(current.ends_on)}
          {!compact && next && <> · next starts {fmtDay(next.starts_on)}</>}
        </div>
      </div>
    );
  if (next)
    return (
      <div>
        <div className="font-semibold text-ink">Next session starts {fmtDay(next.starts_on)}</div>
        <div className="text-xs text-slate-500 mt-0.5">{next.title ? `${next.title} · ` : ""}{inDays(next.starts_on)}{!compact && <> · runs until {fmtDay(next.ends_on)}</>}</div>
      </div>
    );
  return (
    <div>
      <div className={compact ? "text-slate-500" : "font-semibold text-ink"}>Dates to be announced</div>
      {!compact && <div className="text-xs text-slate-500 mt-0.5">We will email you when the next session is scheduled.</div>}
    </div>
  );
}

/** Where this enrolment is up to, as four steps. */
function Steps({ e, path, sessions, today }: { e: Enrolment; path: Path | null; sessions: Session[]; today: string }) {
  const paid = e.status !== "awaiting_payment";
  const approved = e.status === "approved" || e.status === "completed";
  const inSession = !!path && !!sessionStatus(sessions, path, today).current && approved;
  const steps = [
    { label: "Payment", done: paid },
    { label: "Application approved", done: approved },
    { label: "Path chosen", done: !!path },
    { label: "In session", done: inSession },
  ];
  const firstOpen = steps.findIndex((s) => !s.done);
  return (
    <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {steps.map((s, i) => (
        <li
          key={s.label}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
            s.done ? "bg-emerald-50 border-emerald-200 text-emerald-700" : i === firstOpen ? "bg-orange-50 border-orange-200 text-accent-ink" : "bg-soft border-slate-200 text-slate-500"
          }`}
        >
          <span className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 text-[11px] ${s.done ? "bg-emerald-600 text-white" : "border border-current"}`}>
            {s.done ? <Check className="w-3 h-3" /> : i + 1}
          </span>
          {s.label}
        </li>
      ))}
    </ol>
  );
}

/** A change the student has asked for, waiting for the admin. */
function PendingChange({ e, onChanged }: { e: Enrolment; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const withdraw = async () => {
    setBusy(true);
    try {
      await api(`/api/me/enrolments/${e.id}/path-request`, { method: "DELETE" });
      onChanged();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
      <div className="flex items-start gap-1.5">
        <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          Change to <strong>{PATH_LABEL[e.path_requested as Path]}</strong> requested{e.path_requested_at ? ` on ${fmtDate(e.path_requested_at)}` : ""}. Waiting for approval — we will email you.
        </span>
      </div>
      <button type="button" onClick={withdraw} disabled={busy} className="mt-1 ml-5 font-semibold underline cursor-pointer disabled:opacity-50">
        Withdraw request
      </button>
    </div>
  );
}

/**
 * Choose a path. The first choice is saved straight away; with a path already set (onCancel given)
 * this sends a change request that the team has to approve.
 */
function PathPicker({ e, sessions, today, onChanged, onCancel }: { e: Enrolment; sessions: Session[]; today: string; onChanged: () => void; onCancel?: () => void }) {
  const isChange = !!onCancel;
  const options = (isChange ? PATHS : firstChoicePaths(e.track)).filter((p) => p !== e.path);
  const [pick, setPick] = useState<Path | "">(options.length === 1 ? options[0] : "");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async () => {
    if (!pick) return setErr("Please choose a path first.");
    setBusy(true);
    setErr("");
    try {
      await api(`/api/me/enrolments/${e.id}/path`, { method: "POST", json: { path: pick, note: reason } });
      onChanged();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`rounded-xl border p-4 sm:p-5 ${isChange ? "border-slate-200 bg-soft" : "border-orange-200 bg-orange-50"}`}>
      <h3 className="font-bold text-ink flex items-center gap-2"><Compass className="w-4 h-4 text-accent-ink" /> {isChange ? "Request a different path" : "Choose your path"}</h3>
      <p className="text-sm text-slate-600 mt-1">
        {isChange
          ? "Pick the path you would like to move to. Our team reviews every change, and you stay on your current path until it is approved."
          : "Pick the path you want to follow. You can ask to change it later, but a change needs our team's approval."}
      </p>

      <div role="radiogroup" aria-label="Path" className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        {options.map((p) => {
          const on = pick === p;
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setPick(p)}
              className={`text-left rounded-xl border-2 px-4 py-3 bg-surface cursor-pointer transition-colors ${on ? "border-accent" : "border-slate-200 hover:border-slate-300"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">{PATH_LABEL[p]}</span>
                <span className={`flex items-center justify-center w-5 h-5 rounded-full border-2 shrink-0 ${on ? "border-accent bg-accent text-white" : "border-slate-300"}`}>
                  {on && <Check className="w-3 h-3" />}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{PATH_BLURB[p]}</p>
              <div className="mt-2 pt-2 border-t border-slate-100 text-xs"><SessionLine path={p} sessions={sessions} today={today} compact /></div>
            </button>
          );
        })}
      </div>

      {isChange && (
        <div className="mt-4">
          <Field label="Why would you like to change? (optional)">
            <textarea value={reason} onChange={(ev) => setReason(ev.target.value)} rows={2} maxLength={500} className={inputCls} />
          </Field>
        </div>
      )}
      {err && <p className="text-xs text-rose-600 mt-3">{err}</p>}
      <div className="flex flex-wrap gap-2 mt-4">
        <Btn onClick={submit} disabled={busy || !pick}>
          {busy ? "Saving…" : isChange ? "Send request" : "Confirm my path"} {!busy && <ArrowRight className="w-4 h-4" />}
        </Btn>
        {onCancel && <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>}
      </div>
    </div>
  );
}

function Mentoring({ list }: { list: Me["mentoring"] }) {
  return (
    <Card title={`Your apprentices (${list.length})`}>
      {list.length === 0 ? (
        <div className="flex items-start gap-3 text-sm text-slate-500">
          <Users className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
          <p>No apprentices have been assigned to you yet. You'll get an email when one is.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {list.map((a) => (
            <li key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <div className="font-semibold text-ink">{a.full_name}</div>
                <div className="text-xs text-slate-500">{trackLabel(a.track)} · {programmeLabel(a.programme)}</div>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={a.status} />
                <a href={`mailto:${a.email}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-navy-solid hover:bg-navy-solid-hover rounded-lg">
                  <Mail className="w-3.5 h-3.5" /> Email
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
      {list.length > 0 && <p className="text-xs text-slate-500 mt-3">Please contact each apprentice to arrange your first session.</p>}
    </Card>
  );
}

function Progress() {
  return (
    <Card title="Progress & assignments">
      <div className="flex items-start gap-3 text-sm text-slate-600">
        <BookOpen className="w-5 h-5 text-[#38bdf8] shrink-0 mt-0.5" />
        <p>Your assignments, submissions and mentor feedback will appear here once your programme begins.</p>
      </div>
    </Card>
  );
}

function Payments({ payments }: { payments: Me["payments"] }) {
  return (
    <Card title="Payments">
      {payments.length === 0 ? (
        <p className="text-sm text-slate-500">No payments yet.</p>
      ) : (
        <div className="overflow-x-auto -mx-5 sm:-mx-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <th className="px-5 sm:px-6 py-2 font-semibold">Date</th>
                <th className="px-3 py-2 font-semibold">Programme</th>
                <th className="px-3 py-2 font-semibold text-right">Amount</th>
                <th className="px-5 sm:px-6 py-2 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 sm:px-6 py-3 whitespace-nowrap">{fmtDate(p.paid_at)}</td>
                  <td className="px-3 py-3">{programmeLabel(p.programme)}</td>
                  <td className="px-3 py-3 text-right font-semibold text-ink tabular-nums whitespace-nowrap">
                    {money(p.amount, p.currency)}
                    {p.status === "refunded" && <span className="block text-xs font-medium text-slate-500">Refunded</span>}
                    {p.status === "partially_refunded" && <span className="block text-xs font-medium text-slate-500">{money(p.refunded_amount ?? 0, p.currency)} refunded</span>}
                  </td>
                  <td className="px-5 sm:px-6 py-3 text-right">
                    <a href={apiUrl(`/api/me/receipts/${p.id}`)} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-accent-ink font-semibold">
                      <FileText className="w-3.5 h-3.5" /> View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-slate-500 mt-4">To update your card, log in to your PayPal account. Prices are in USD.</p>
    </Card>
  );
}

function Profile({ me, onSaved }: { me: Me; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(me.user.full_name);
  const [institution, setInstitution] = useState(me.user.institution ?? "");
  const [gradYear, setGradYear] = useState(me.user.graduation_year ? String(me.user.graduation_year) : "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const save = async () => {
    setBusy(true);
    setErr("");
    try {
      await api("/api/me", {
        method: "PATCH",
        json: { fullName, institution, graduationYear: gradYear ? Number(gradYear) : null },
      });
      setEditing(false);
      onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  };

  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - 1 + i);

  return (
    <Card
      title="My details"
      action={
        !editing && (
          <button onClick={() => setEditing(true)} className="text-xs font-semibold text-accent-ink inline-flex items-center gap-1 cursor-pointer">
            <Pencil className="w-3.5 h-3.5" /> Edit
          </button>
        )
      }
    >
      {editing ? (
        <div className="space-y-3">
          <Field label="Full name"><input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} /></Field>
          <Field label="University / College"><input value={institution} onChange={(e) => setInstitution(e.target.value)} className={inputCls} /></Field>
          <Field label="Expected graduation year">
            <select value={gradYear} onChange={(e) => setGradYear(e.target.value)} className={inputCls}>
              <option value="">Other / not applicable</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </Field>
          {err && <p className="text-xs text-rose-600">{err}</p>}
          <div className="flex gap-2 pt-1">
            <Btn size="sm" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</Btn>
            <Btn size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Btn>
          </div>
        </div>
      ) : (
        <dl className="text-sm space-y-2.5">
          <div><dt className="text-xs text-slate-500">Name</dt><dd className="font-medium text-ink">{me.user.full_name}</dd></div>
          <div><dt className="text-xs text-slate-500">Email</dt><dd className="font-medium text-ink break-all">{me.user.email}</dd></div>
          <div><dt className="text-xs text-slate-500">Institution</dt><dd className="font-medium text-ink">{me.user.institution || "—"}</dd></div>
          <div><dt className="text-xs text-slate-500">Graduation year</dt><dd className="font-medium text-ink">{me.user.graduation_year ?? "—"}</dd></div>
        </dl>
      )}
      <p className="text-xs text-slate-500 mt-4">To change your email address, contact support.</p>
    </Card>
  );
}

function Updates({ updates, isApprentice }: { updates: Me["updates"]; isApprentice: boolean }) {
  return (
    <Card title={isApprentice ? "Updates from your mentor" : "Updates from the team"}>
      {updates.length === 0 ? (
        <div className="flex items-start gap-3 text-sm text-slate-500">
          <MessageSquare className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
          <p>Nothing yet. Messages from {isApprentice ? "your mentor and the team" : "the team"} will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {updates.map((u) => (
            <li key={u.id} className="text-sm">
              <p className="text-slate-700 whitespace-pre-line">{u.body}</p>
              <p className="text-xs text-slate-400 mt-1">{programmeLabel(u.programme)} · {fmtDate(u.created_at)}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
