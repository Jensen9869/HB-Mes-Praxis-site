// Labels + formatting shared by the portal and admin pages.
// Keep in sync with career-launch-api/src/labels.ts.

export const PROGRAMME_LABELS: Record<string, string> = {
  apprenticeship: "Apprenticeship Programme",
  "mentorship-6mo": "Professional Mentorship · 6 months",
  "mentorship-3mo": "Professional Mentorship · 3 months",
};
export const programmeLabel = (p: string) => PROGRAMME_LABELS[p] ?? p;

export const TRACK_LABEL: Record<string, string> = {
  swe: "Software Engineering",
  hr: "Human Resources",
  undecided: "Undecided",
};
export const trackLabel = (t?: string | null) => (t ? (TRACK_LABEL[t] ?? t) : "—");

/** Learning paths. Keep in sync with career-launch-api/src/labels.ts. */
export const PATHS = ["frontend", "backend", "fullstack", "hr"] as const;
export type Path = (typeof PATHS)[number];
export const PATH_LABEL: Record<Path, string> = {
  frontend: "Front-end Developer",
  backend: "Back-end Developer",
  fullstack: "Full-stack Developer",
  hr: "Human Resources",
};
/** One line shown under each path when a student chooses. */
export const PATH_BLURB: Record<Path, string> = {
  frontend: "Build what people see and use: web pages, interfaces and the code behind them.",
  backend: "Build what runs behind the scenes: servers, databases and the logic that connects them.",
  fullstack: "Work across both sides: the interface people use and the systems behind it.",
  hr: "People operations: recruitment, onboarding and day-to-day HR practice.",
};
export const isPath = (v: unknown): v is Path => typeof v === "string" && (PATHS as readonly string[]).includes(v);
export const pathLabel = (p?: string | null) => (isPath(p) ? PATH_LABEL[p] : "Not chosen yet");
/** First-choice options, from the track chosen at enrolment (same rule as the API). */
export const firstChoicePaths = (track?: string | null): readonly Path[] =>
  track === "swe" ? ["frontend", "backend", "fullstack"] : track === "hr" ? ["hr"] : PATHS;

/** A course session: one run of a path, from starts_on to ends_on (YYYY-MM-DD, both included). */
export type Session = { id: string; path: string; title: string | null; starts_on: string; ends_on: string };

/** For one path: the session running today (if any) and the next one to start. */
export function sessionStatus(sessions: Session[], path: string, today: string) {
  const mine = sessions.filter((s) => s.path === path).sort((a, b) => a.starts_on.localeCompare(b.starts_on));
  return {
    current: mine.find((s) => s.starts_on <= today && today <= s.ends_on) ?? null,
    next: mine.find((s) => s.starts_on > today) ?? null,
  };
}

/** "2027-01-11" → "11 Jan 2027". A plain calendar date: the same everywhere, whatever the time zone. */
export function fmtDay(day?: string | null) {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return "—";
  return new Date(day + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
/** Whole days from one YYYY-MM-DD to another. */
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000);

export const STATUSES = [
  "awaiting_payment",
  "active",
  "approved",
  "rejected",
  "payment_failed",
  "cancelled",
  "completed",
] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  awaiting_payment: "Awaiting payment",
  active: "Paid · under review",
  approved: "Approved",
  rejected: "Rejected",
  payment_failed: "Payment failed",
  cancelled: "Cancelled",
  completed: "Completed",
};

/** Tailwind classes for the status pill. */
export const STATUS_STYLE: Record<Status, string> = {
  awaiting_payment: "bg-amber-50 text-amber-700 border-amber-200",
  active: "bg-sky-50 text-sky-700 border-sky-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
  payment_failed: "bg-rose-50 text-rose-700 border-rose-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  completed: "bg-violet-50 text-violet-700 border-violet-200",
};

/** What the student sees under the pill. */
export const STATUS_HINT: Record<Status, string> = {
  awaiting_payment: "Complete your first payment to reserve your place.",
  active: "Payment received. We are reviewing your application and will confirm by email.",
  approved: "Your place is confirmed. Onboarding details will arrive by email.",
  rejected: "We were unable to offer a place this time.",
  payment_failed: "Your last instalment failed. Please update your payment method in PayPal.",
  cancelled: "This enrolment has been cancelled. No further payments will be taken.",
  completed: "Programme completed — congratulations.",
};

export const billingLabel = (b?: string | null) => (b === "upfront" ? "Paid upfront" : "Monthly instalments");

/** D1 stores "YYYY-MM-DD HH:MM:SS" (UTC, no zone) — normalise before Date parses it. */
export function parseDate(s?: string | null): Date | null {
  if (!s) return null;
  const iso = /\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s) ? s.replace(" ", "T") + "Z" : s;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fmtDate(s?: string | null, withTime = false) {
  const d = parseDate(s);
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function money(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100);
}
