import { pageMetadata } from "@/lib/seo";
import { setRequestLocale, getTranslations } from "next-intl/server";
import Container from "@/components/Container";
import ConsultationForm from "@/components/ConsultationForm";
import ConsultationAside from "@/components/ConsultationAside";
import { whatsappHref } from "@/lib/constants";
import { Heading, Dek, Label } from "@/components/Typography";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "consultation.hero" });
  return pageMetadata({ locale, path: "/consultation", title: `${t("title")} | Studiva`, description: t("subtitle") });
}

export default async function ConsultationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "consultation.hero" });
  const common = await getTranslations({ locale, namespace: "common" });
  const whatsapp = whatsappHref(common("whatsappMessage"));

  return (
    <>
      {/* A short header instead of PageHero, so the form starts above the fold. */}
      <section className="bg-grain relative border-b border-black/20 bg-[#15130f] text-white">
        <Container className="py-14 sm:py-16">
          <Label className="text-accent opacity-100">{t("eyebrow")}</Label>
          <Heading size="xl" className="mt-3">
            {t("title")}
          </Heading>
          <Dek className="mt-4 max-w-2xl">{t("subtitle")}</Dek>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ConsultationForm whatsappHref={whatsapp} />
            </div>
            <aside className="lg:col-span-2">
              <ConsultationAside locale={locale} whatsapp={whatsapp} />
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
