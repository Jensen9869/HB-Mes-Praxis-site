// Shared labels — replaces the copies in index.ts, portal.ts, admin.ts, pages.ts.

export const PROGRAMME_LABELS: Record<string, string> = {
  apprenticeship: "Apprenticeship Programme (12 months)",
  "mentorship-6mo": "Professional Mentorship (6 months)",
  "mentorship-3mo": "Professional Mentorship (3 months)",
};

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

export const TRACK_LABEL: Record<string, string> = {
  swe: "Software Engineering",
  hr: "Human Resources",
  undecided: "Undecided",
};

export const programmeLabel = (p: string) => PROGRAMME_LABELS[p] ?? p;

/** Learning paths. Keep in sync with career-launch-platform/src/lib/labels.ts. */
export const PATHS = ["frontend", "backend", "fullstack", "hr"] as const;
export type Path = (typeof PATHS)[number];
export const PATH_LABEL: Record<Path, string> = {
  frontend: "Front-end Developer",
  backend: "Back-end Developer",
  fullstack: "Full-stack Developer",
  hr: "Human Resources",
};
export const isPath = (v: unknown): v is Path => typeof v === "string" && (PATHS as readonly string[]).includes(v);
export const pathLabel = (p?: string | null) => (isPath(p) ? PATH_LABEL[p] : "Not chosen yet");

/**
 * Paths a student may pick as their FIRST choice, from the track they enrolled on:
 * Software Engineering → one of the three developer paths; Human Resources → HR;
 * no track (mentorship, or "undecided") → any of the four.
 */
export const firstChoicePaths = (track?: string | null): readonly Path[] =>
  track === "swe" ? ["frontend", "backend", "fullstack"] : track === "hr" ? ["hr"] : PATHS;
