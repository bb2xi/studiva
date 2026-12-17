import { NextResponse } from "next/server";
import trMessages from "@/messages/tr.json";
import { EMAIL_RE, clean, readJson, invalidInput, deliverSubmission } from "@/lib/submissions";
import { CONSULTATION_OPTIONS, INTAKE_UNDECIDED, isPlausiblePhone, parseIntake, type ConsultationOption } from "@/lib/consultation";

// The team reads these emails in Turkish, whatever language the visitor used.
const labels = trMessages.consultation.form;

function option(body: Record<string, unknown>, key: ConsultationOption, required: boolean) {
  const value = clean(body[key], 40);
  if (!value) return required ? null : "";
  return (CONSULTATION_OPTIONS[key] as readonly string[]).includes(value) ? value : null;
}

function optionLabel(key: ConsultationOption, value: string) {
  return value ? (labels.options[key] as Record<string, string>)[value] : "-";
}

function intakeLabel(value: string) {
  if (value === INTAKE_UNDECIDED) return labels.options.intake.undecided;
  const intake = parseIntake(value)!;
  return labels.options.intake[intake.season].replace("{year}", intake.year).replace("{nextShort}", intake.nextShort);
}

/** Pre-consultation requests from the multi-step form. */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return invalidInput();

  // Honeypot: real visitors never see this field, so a filled one is a bot. Answer as if it worked.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true, delivered: false });

  const level = option(body, "level", true);
  const education = option(body, "education", true);
  const german = option(body, "german", true);
  const english = option(body, "english", true);
  const funding = option(body, "funding", false);
  const contactMethod = option(body, "contactMethod", true);
  const contactTime = option(body, "contactTime", false);

  const intake = clean(body.intake, 20);
  const intakeYear = Number(parseIntake(intake)?.year);
  const thisYear = new Date().getFullYear();
  const intakeValid = intake === INTAKE_UNDECIDED || (intakeYear >= thisYear && intakeYear <= thisYear + 4);

  const field = clean(body.field, 120);
  const gpa = clean(body.gpa, 40);
  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  const notes = clean(body.notes, 2000);
  const locale = body.locale === "en" ? "en" : "tr";

  if (
    level === null || education === null || german === null || english === null || funding === null ||
    contactMethod === null || contactTime === null || !intakeValid ||
    !name || !EMAIL_RE.test(email) || body.consent !== true ||
    (phone ? !isPlausiblePhone(phone) : contactMethod !== "email")
  ) {
    return invalidInput();
  }

  const f = labels.fields;
  const text = [
    `${f.name}: ${name}`,
    `${f.email}: ${email}`,
    `${f.phone}: ${phone || "-"}`,
    `${f.contactMethod}: ${optionLabel("contactMethod", contactMethod)}`,
    `${f.contactTime}: ${optionLabel("contactTime", contactTime)}`,
    `Site dili: ${locale.toUpperCase()}`,
    "",
    `${f.level}: ${optionLabel("level", level)}`,
    `${f.field}: ${field || "-"}`,
    `${f.intake}: ${intakeLabel(intake)}`,
    "",
    `${f.education}: ${optionLabel("education", education)}`,
    `${f.gpa}: ${gpa || "-"}`,
    `${f.german}: ${optionLabel("german", german)}`,
    `${f.english}: ${optionLabel("english", english)}`,
    `${f.funding}: ${optionLabel("funding", funding)}`,
    "",
    `${f.notes}:`,
    notes || "-",
  ].join("\n");

  return deliverSubmission("consultation", {
    subject: `Yeni ön görüşme talebi — ${name} (${optionLabel("level", level)})`,
    replyTo: email,
    text,
  });
}
