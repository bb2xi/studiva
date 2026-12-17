import { getTranslations } from "next-intl/server";
import { CheckCircle2, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Heading, Data } from "./Typography";
import { WHATSAPP_NUMBER, PHONE_DISPLAY } from "@/lib/constants";

/** What the call covers, what happens after the form, and the no-form alternatives. */
export default async function ConsultationAside({ locale, whatsapp }: { locale: string; whatsapp: string }) {
  const t = await getTranslations({ locale, namespace: "consultation.aside" });
  const agenda = t.raw("agenda") as string[];
  const next = t.raw("next") as string[];

  return (
    <div className="space-y-8">
      <div>
        <Heading as="h2" size="sm">
          {t("agendaTitle")}
        </Heading>
        <ul className="mt-4 space-y-2.5">
          {agenda.map((item) => (
            <li key={item} className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-foreground-secondary">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-forest" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <Heading as="h2" size="sm">
          {t("nextTitle")}
        </Heading>
        <ol className="mt-4 space-y-3">
          {next.map((item, i) => (
            <li key={item} className="flex items-start gap-3 font-sans text-sm leading-relaxed text-foreground-secondary">
              <Data
                as="span"
                kind="number"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent text-xs font-bold text-accent-dark"
              >
                {i + 1}
              </Data>
              {item}
            </li>
          ))}
        </ol>
        <p className="mt-5 flex items-start gap-2 rounded-sm border border-forest/25 bg-forest-light p-3 font-sans text-sm text-foreground">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-forest" aria-hidden />
          {t("freeNote")}
        </p>
      </div>

      <div className="border-t border-border pt-6">
        <p className="font-sans text-sm font-semibold text-foreground">{t("altTitle")}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm bg-clay px-4 py-2.5 font-sans text-sm font-semibold text-white transition-colors hover:bg-clay-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/50 focus-visible:ring-offset-2"
          >
            <MessageCircle size={16} aria-hidden />
            {t("whatsapp")}
          </a>
          <a
            href={`tel:+${WHATSAPP_NUMBER}`}
            className="inline-flex items-center gap-2 rounded-sm border border-border-strong px-4 py-2.5 font-sans text-sm font-semibold text-foreground-secondary transition-colors hover:border-forest hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
          >
            <Phone size={16} aria-hidden />
            {t("call")}: {PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </div>
  );
}
