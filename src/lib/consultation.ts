/**
 * Answer keys for the pre-consultation form, shared by the form and
 * /api/consultation so the server only accepts values the form can send.
 * Labels live in messages under consultation.form.options.
 */
export const CONSULTATION_OPTIONS = {
  level: ["bachelor", "master", "dual", "prep", "unsure"],
  education: ["highschool", "highschoolFinal", "highschoolGrad", "university", "universityGrad", "masterGrad"],
  german: ["none", "basic", "intermediate", "advanced", "certified"],
  english: ["basic", "intermediate", "advanced", "certified"],
  funding: ["family", "partial", "unsure"],
  contactMethod: ["whatsapp", "phone", "email"],
  contactTime: ["morning", "afternoon", "any"],
} as const;

export type ConsultationOption = keyof typeof CONSULTATION_OPTIONS;

export const INTAKE_UNDECIDED = "undecided";
const INTAKE_RE = /^(ss|ws)-(\d{4})$/;

/**
 * The next `count` German semester starts after `now`, as "ss-2027" (summer,
 * starts in April) or "ws-2027" (winter, starts in October).
 */
export function upcomingIntakes(now: Date, count = 4): string[] {
  const intakes: string[] = [];
  for (let year = now.getFullYear(); intakes.length < count; year++) {
    if (new Date(year, 3, 1) > now) intakes.push(`ss-${year}`);
    if (intakes.length < count && new Date(year, 9, 1) > now) intakes.push(`ws-${year}`);
  }
  return intakes;
}

/** Splits an intake key into the parts its label needs; null for an unknown key. */
export function parseIntake(key: string): { season: "summer" | "winter"; year: string; nextShort: string } | null {
  const match = INTAKE_RE.exec(key);
  if (!match) return null;
  const year = Number(match[2]);
  return { season: match[1] === "ss" ? "summer" : "winter", year: String(year), nextShort: String(year + 1).slice(-2) };
}

/** Phone numbers are free-form; at least 7 digits rules out obvious typos. */
export function isPlausiblePhone(value: string) {
  return /^[+\d\s().-]+$/.test(value) && value.replace(/\D/g, "").length >= 7;
}
