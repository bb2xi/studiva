import { pageMetadata } from "@/lib/seo";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { ArrowRight, Phone, Mail, Clock, MessageCircle, ClipboardList } from "lucide-react";
import Container from "@/components/Container";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/Button";
import { Heading } from "@/components/Typography";
import { heroPhotos } from "@/lib/heroPhotos";
import { WHATSAPP_NUMBER, whatsappHref } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return pageMetadata({ locale, path: "/contact", title: `${t("hero.title")} | Studiva`, description: t("hero.subtitle") });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "contact" });
  const common = await getTranslations({ locale, namespace: "common" });
  const whatsapp = whatsappHref(common("whatsappMessage"));

  const infoRows = [
    { icon: Phone, label: t("info.phoneLabel"), value: t("info.phone"), href: `tel:+${WHATSAPP_NUMBER}` },
    { icon: MessageCircle, label: t("info.whatsappLabel"), value: t("info.phone"), href: whatsapp, external: true },
    { icon: Mail, label: t("info.emailLabel"), value: t("info.email"), href: `mailto:${t("info.email")}` },
    { icon: Clock, label: t("info.hoursLabel"), value: t("info.hours") },
  ];

  return (
    <>
      <PageHero title={t("hero.title")} subtitle={t("hero.subtitle")} photo={heroPhotos.contact} />

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Reveal className="flex h-full flex-col rounded-sm border border-brand/30 bg-brand-light p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-fill text-white">
                <ClipboardList size={20} aria-hidden />
              </span>
              <Heading as="h2" size="sm" className="mt-3">
                {t("consultationCard.title")}
              </Heading>
              <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-foreground-secondary">
                {t("consultationCard.description")}
              </p>
              <Button href="/consultation" className="mt-5 self-start">
                {t("consultationCard.button")}
                <ArrowRight size={16} aria-hidden />
              </Button>
            </Reveal>

            <Reveal delay={80} className="flex h-full flex-col rounded-sm border border-clay/30 bg-clay-light p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-clay text-white">
                <MessageCircle size={20} aria-hidden />
              </span>
              <Heading as="h2" size="sm" className="mt-3">
                {t("scheduling.title")}
              </Heading>
              <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-foreground-secondary">{t("scheduling.description")}</p>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 self-start rounded-sm bg-clay px-6 py-3 font-sans text-sm font-semibold text-white transition-all duration-200 ease-out hover:bg-clay-dark active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/50 focus-visible:ring-offset-2"
              >
                <MessageCircle size={16} aria-hidden />
                {t("scheduling.button")}
              </a>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-5">
            <Reveal className="lg:col-span-2">
              <Heading as="h2" size="sm">
                {t("info.title")}
              </Heading>
              <dl className="mt-6 space-y-6">
                {infoRows.map((row) => (
                  // dt/dd must be the row's only children, so the icon sits inside the dt.
                  <div key={row.label} className="relative min-h-10 pl-14">
                    <dt className="text-xs font-medium uppercase tracking-wide text-foreground-muted">
                      <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-sm border border-border-strong text-forest">
                        <row.icon size={18} aria-hidden />
                      </span>
                      {row.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {row.href ? (
                        <a
                          href={row.href}
                          {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-forest hover:decoration-forest"
                        >
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={120} className="lg:col-span-3">
              <ContactForm />
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
