"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, AlertCircle, MessageCircle } from "lucide-react";
import { Heading } from "./Typography";
import { ButtonAction, ButtonExternal } from "./Button";
import { FormField, FieldError, ConsentCheckbox, fieldA11y, fieldClass } from "./FormField";
import {
  CONSULTATION_OPTIONS,
  INTAKE_UNDECIDED,
  isPlausiblePhone,
  parseIntake,
  upcomingIntakes,
  type ConsultationOption,
} from "@/lib/consultation";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY = {
  level: "",
  field: "",
  intake: "",
  education: "",
  gpa: "",
  german: "",
  english: "",
  funding: "",
  name: "",
  email: "",
  phone: "",
  contactMethod: "whatsapp",
  contactTime: "",
  notes: "",
  website: "",
};

type Answers = typeof EMPTY;
type ErrorKey = "level" | "intake" | "education" | "german" | "english" | "name" | "email" | "phone" | "consent";
type Errors = Partial<Record<ErrorKey, string>>;
type Status = "idle" | "submitting" | "success" | "error";

const STEP_COUNT = 3;

const noopSubscribe = () => () => {};

export default function ConsultationForm({ whatsappHref }: { whatsappHref: string }) {
  const t = useTranslations("consultation.form");
  const locale = useLocale();
  const id = useId();
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Semester options depend on today's date, so they're only built in the
  // browser: the page itself is prerendered at build time.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const intakes = hydrated ? upcomingIntakes(new Date()) : [];

  // Move focus to the new step's heading after the visitor navigates, but
  // never on the initial render; and to the confirmation once sent.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);
  useEffect(() => {
    if (status === "success") headingRef.current?.focus();
  }, [status]);

  const stepTitles = t.raw("steps") as string[];
  const fieldId = (key: string) => `${id}-${key}`;
  const optionLabel = (key: ConsultationOption, value: string) => t(`options.${key}.${value}`);
  const intakeLabel = (key: string) => {
    const intake = parseIntake(key)!;
    return t(`options.intake.${intake.season}`, { year: intake.year, nextShort: intake.nextShort });
  };

  function update<K extends keyof Answers>(key: K, value: Answers[K]) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    clearError(key === "contactMethod" ? "phone" : (key as ErrorKey));
  }

  function clearError(key: ErrorKey) {
    if (!(key in errors)) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validate(index: number): Errors {
    const e: Errors = {};
    if (index === 0) {
      if (!answers.level) e.level = t("errors.level");
      if (!answers.intake) e.intake = t("errors.intake");
    } else if (index === 1) {
      if (!answers.education) e.education = t("errors.education");
      if (!answers.german) e.german = t("errors.german");
      if (!answers.english) e.english = t("errors.english");
    } else {
      if (!answers.name.trim()) e.name = t("errors.name");
      if (!EMAIL_RE.test(answers.email.trim())) e.email = t("errors.email");
      const phone = answers.phone.trim();
      if (phone ? !isPlausiblePhone(phone) : answers.contactMethod !== "email") e.phone = t("errors.phone");
      if (!consent) e.consent = t("errors.consent");
    }
    return e;
  }

  /** Shows the errors and focuses the first invalid control; true when the step is valid. */
  function check(index: number) {
    const e = validate(index);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (!first) return true;
    // Radio groups have no element with the field's own id; focus their first option instead.
    const target = document.getElementById(fieldId(first)) ?? document.querySelector<HTMLElement>(`[name="${fieldId(first)}"]`);
    target?.focus();
    return false;
  }

  function goTo(index: number) {
    moved.current = true;
    setErrors({});
    setStep(index);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < STEP_COUNT - 1) {
      if (check(step)) goTo(step + 1);
      return;
    }
    if (!check(step)) return;

    setStatus("submitting");
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, consent, locale }),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-center rounded-sm border border-border bg-surface p-8 text-center shadow-soft sm:p-10">
        <CheckCircle2 size={44} className="text-forest" aria-hidden />
        <h3 ref={headingRef} tabIndex={-1} className="mt-4 font-display text-xl font-medium leading-snug outline-none">
          {t("success.title")}
        </h3>
        <p className="mt-2 max-w-md font-sans text-sm leading-relaxed text-foreground-secondary">{t("success.text")}</p>
        <ButtonExternal href={whatsappHref} variant="secondary" className="mt-6">
          <MessageCircle size={16} aria-hidden />
          {t("success.whatsapp")}
        </ButtonExternal>
      </div>
    );
  }

  const radioCard =
    "flex cursor-pointer items-center gap-3 rounded-sm border px-4 py-3 text-sm transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50";
  const radioCardState = (checked: boolean, invalid?: boolean) =>
    checked
      ? "border-brand-fill bg-brand-light text-foreground"
      : `${invalid ? "border-clay" : "border-border-strong"} bg-surface text-foreground-secondary hover:border-brand`;

  const select = (key: "education" | "german" | "english" | "funding" | "contactTime", required: boolean) => (
    <FormField
      id={fieldId(key)}
      label={t(`fields.${key}`)}
      optional={required ? undefined : t("optional")}
      error={errors[key as ErrorKey]}
    >
      <select
        {...fieldA11y(fieldId(key), errors[key as ErrorKey])}
        value={answers[key]}
        onChange={(e) => update(key, e.target.value)}
        className={fieldClass}
      >
        <option value="" disabled={required}>
          {t("select")}
        </option>
        {(CONSULTATION_OPTIONS[key] as readonly string[]).map((value) => (
          <option key={value} value={value}>
            {optionLabel(key, value)}
          </option>
        ))}
      </select>
    </FormField>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-sm border border-border bg-surface p-6 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Heading as="h2" size="sm">
          {t("title")}
        </Heading>
        <span className="font-sans text-xs font-semibold uppercase tracking-wide text-foreground-muted">
          {t("stepOf", { current: step + 1, total: STEP_COUNT })}
        </span>
      </div>

      <ol className="mt-5 grid grid-cols-3 gap-2">
        {stepTitles.map((title, i) => {
          const done = i < step;
          const current = i === step;
          const content = (
            <>
              <span className={`block h-1 rounded-full ${done || current ? "bg-brand-fill" : "bg-border"}`} />
              <span
                className={`mt-2 flex items-center gap-1 text-left font-sans text-xs font-semibold ${
                  current ? "text-foreground" : done ? "text-brand-dark" : "text-foreground-muted"
                }`}
              >
                {done && <Check size={12} aria-hidden className="shrink-0" />}
                <span className="truncate">{title}</span>
              </span>
            </>
          );
          return (
            <li key={title} aria-current={current ? "step" : undefined}>
              {done ? (
                <button type="button" onClick={() => goTo(i)} className="block w-full rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
                  {content}
                </button>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6">
        <h3 ref={headingRef} tabIndex={-1} className="font-display text-lg font-medium outline-none">
          {stepTitles[step]}
        </h3>

        {step === 0 && (
          <div className="mt-5 space-y-6">
            <fieldset aria-describedby={errors.level ? `${fieldId("level")}-error` : undefined}>
              <legend className="text-sm font-medium text-foreground-secondary">{t("fields.level")}</legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CONSULTATION_OPTIONS.level.map((value) => (
                  <label key={value} className={`${radioCard} ${radioCardState(answers.level === value, Boolean(errors.level))}`}>
                    <input
                      type="radio"
                      name={fieldId("level")}
                      value={value}
                      checked={answers.level === value}
                      onChange={() => update("level", value)}
                      className="h-4 w-4 shrink-0 accent-[var(--brand-fill)]"
                    />
                    {optionLabel("level", value)}
                  </label>
                ))}
              </div>
              <FieldError id={fieldId("level")} error={errors.level} />
            </fieldset>

            <FormField id={fieldId("field")} label={t("fields.field")} optional={t("optional")}>
              <input
                id={fieldId("field")}
                type="text"
                maxLength={120}
                value={answers.field}
                onChange={(e) => update("field", e.target.value)}
                placeholder={t("fields.fieldPlaceholder")}
                className={fieldClass}
              />
            </FormField>

            <FormField id={fieldId("intake")} label={t("fields.intake")} error={errors.intake}>
              <select
                {...fieldA11y(fieldId("intake"), errors.intake)}
                value={answers.intake}
                onChange={(e) => update("intake", e.target.value)}
                className={fieldClass}
              >
                <option value="" disabled>
                  {t("select")}
                </option>
                {intakes.map((key) => (
                  <option key={key} value={key}>
                    {intakeLabel(key)}
                  </option>
                ))}
                <option value={INTAKE_UNDECIDED}>{t("options.intake.undecided")}</option>
              </select>
            </FormField>
          </div>
        )}

        {step === 1 && (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">{select("education", true)}</div>
            <FormField id={fieldId("gpa")} label={t("fields.gpa")} optional={t("optional")} className="sm:col-span-2">
              <input
                id={fieldId("gpa")}
                type="text"
                maxLength={40}
                value={answers.gpa}
                onChange={(e) => update("gpa", e.target.value)}
                placeholder={t("fields.gpaPlaceholder")}
                className={fieldClass}
              />
            </FormField>
            {select("german", true)}
            {select("english", true)}
            <div className="sm:col-span-2">{select("funding", false)}</div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField id={fieldId("name")} label={t("fields.name")} error={errors.name} className="sm:col-span-2">
                <input
                  {...fieldA11y(fieldId("name"), errors.name)}
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  value={answers.name}
                  onChange={(e) => update("name", e.target.value)}
                  className={fieldClass}
                />
              </FormField>
              <FormField id={fieldId("email")} label={t("fields.email")} error={errors.email}>
                <input
                  {...fieldA11y(fieldId("email"), errors.email)}
                  type="email"
                  autoComplete="email"
                  maxLength={200}
                  value={answers.email}
                  onChange={(e) => update("email", e.target.value)}
                  className={fieldClass}
                />
              </FormField>
              <FormField
                id={fieldId("phone")}
                label={t("fields.phone")}
                optional={answers.contactMethod === "email" ? t("optional") : undefined}
                error={errors.phone}
              >
                <input
                  {...fieldA11y(fieldId("phone"), errors.phone)}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={40}
                  value={answers.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder={t("fields.phonePlaceholder")}
                  className={fieldClass}
                />
              </FormField>
            </div>

            <fieldset>
              <legend className="text-sm font-medium text-foreground-secondary">{t("fields.contactMethod")}</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {CONSULTATION_OPTIONS.contactMethod.map((value) => (
                  <label key={value} className={`${radioCard} justify-center px-2 ${radioCardState(answers.contactMethod === value)}`}>
                    <input
                      type="radio"
                      name={fieldId("contactMethod")}
                      value={value}
                      checked={answers.contactMethod === value}
                      onChange={() => update("contactMethod", value)}
                      className="h-4 w-4 shrink-0 accent-[var(--brand-fill)]"
                    />
                    {optionLabel("contactMethod", value)}
                  </label>
                ))}
              </div>
            </fieldset>

            {select("contactTime", false)}

            <FormField id={fieldId("notes")} label={t("fields.notes")} optional={t("optional")}>
              <textarea
                id={fieldId("notes")}
                rows={3}
                maxLength={2000}
                value={answers.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder={t("fields.notesPlaceholder")}
                className={fieldClass}
              />
            </FormField>

            <ConsentCheckbox
              id={fieldId("consent")}
              checked={consent}
              onChange={(checked) => {
                setConsent(checked);
                if (checked) clearError("consent");
              }}
              error={errors.consent}
              prefix={t("consentPrefix")}
              linkText={t("consentLinkText")}
              suffix={t("consentSuffix")}
            />
          </div>
        )}
      </div>

      {/* Honeypot for bots; hidden from people and assistive technology. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" value={answers.website} onChange={(e) => update("website", e.target.value)} />
        </label>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {step > 0 ? (
          <ButtonAction type="button" variant="secondary" onClick={() => goTo(step - 1)}>
            <ArrowLeft size={16} aria-hidden />
            {t("back")}
          </ButtonAction>
        ) : (
          <span className="hidden sm:block" />
        )}
        <ButtonAction type="submit" disabled={status === "submitting"} className="disabled:opacity-60">
          {step < STEP_COUNT - 1 ? t("next") : status === "submitting" ? t("submitting") : t("submit")}
          {step < STEP_COUNT - 1 && <ArrowRight size={16} aria-hidden />}
        </ButtonAction>
      </div>

      {status === "error" && (
        <p role="alert" className="mt-4 flex items-center gap-1.5 text-sm text-clay-dark">
          <AlertCircle size={14} className="shrink-0" aria-hidden />
          {t("errorNote")}
        </p>
      )}
    </form>
  );
}
