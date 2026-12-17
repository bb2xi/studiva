"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { Heading } from "./Typography";
import { ButtonAction } from "./Button";
import { FormField, ConsentCheckbox, fieldA11y, fieldClass } from "./FormField";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = "idle" | "submitting" | "success" | "error";
type ErrorKey = "name" | "email" | "message" | "consent";

/** General questions; consultation requests use ConsultationForm. */
export default function ContactForm() {
  const t = useTranslations("contact.form");
  const formId = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<ErrorKey, string>>>({});
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const id = (key: string) => `${formId}-${key}`;

  function clearError(key: ErrorKey) {
    if (!(key in errors)) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fields = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      message: String(data.get("message") ?? "").trim(),
    };

    const next: Partial<Record<ErrorKey, string>> = {};
    if (!fields.name) next.name = t("errors.name");
    if (!EMAIL_RE.test(fields.email)) next.email = t("errors.email");
    if (!fields.message) next.message = t("errors.message");
    if (!consent) next.consent = t("errors.consent");
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, consent }),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-center justify-center rounded-sm border border-border bg-surface p-10 text-center">
        <CheckCircle2 size={40} className="text-forest" aria-hidden />
        <h3 ref={successRef} tabIndex={-1} className="mt-4 font-display text-xl font-medium leading-snug outline-none">
          {t("successTitle")}
        </h3>
        <p className="mt-2 font-sans text-sm text-foreground-secondary">{t("successText")}</p>
        <button
          type="button"
          onClick={() => {
            setConsent(false);
            setStatus("idle");
          }}
          className="mt-5 text-sm font-semibold text-forest underline underline-offset-4 hover:text-brand-dark"
        >
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-sm border border-border bg-surface p-6 sm:p-8" noValidate>
      <Heading as="h2" size="sm">
        {t("title")}
      </Heading>
      <p className="mt-1 font-sans text-sm text-foreground-secondary">{t("intro")}</p>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField id={id("name")} label={t("name")} error={errors.name}>
          <input {...fieldA11y(id("name"), errors.name)} name="name" type="text" autoComplete="name" maxLength={120} onChange={() => clearError("name")} className={fieldClass} />
        </FormField>
        <FormField id={id("email")} label={t("email")} error={errors.email}>
          <input {...fieldA11y(id("email"), errors.email)} name="email" type="email" autoComplete="email" maxLength={200} onChange={() => clearError("email")} className={fieldClass} />
        </FormField>
        <FormField id={id("phone")} label={t("phone")} optional={t("optional")} className="sm:col-span-2">
          <input id={id("phone")} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={40} className={fieldClass} />
        </FormField>
      </div>

      <FormField id={id("message")} label={t("message")} error={errors.message} className="mt-5">
        <textarea
          {...fieldA11y(id("message"), errors.message)}
          name="message"
          rows={4}
          maxLength={5000}
          placeholder={t("messagePlaceholder")}
          onChange={() => clearError("message")}
          className={fieldClass}
        />
      </FormField>

      <div className="mt-5">
        <ConsentCheckbox
          id={id("consent")}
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

      <ButtonAction type="submit" className="mt-6 w-full disabled:opacity-60 sm:w-auto" disabled={status === "submitting"}>
        {status === "submitting" ? t("submitting") : t("submit")}
      </ButtonAction>

      {status === "error" && (
        <p role="alert" className="mt-3 flex items-center gap-1.5 text-sm text-clay-dark">
          <AlertCircle size={14} className="shrink-0" aria-hidden />
          {t("errorNote")}
        </p>
      )}

      <p className="mt-4 text-xs text-foreground-muted">{t("disclaimer")}</p>
    </form>
  );
}
