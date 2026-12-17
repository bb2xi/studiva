import { useTranslations } from "next-intl";
import { Phone, Mail } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { WHATSAPP_NUMBER } from "@/lib/constants";

export default function Footer() {
  const t = useTranslations("footer");
  const services = useTranslations("home.services");
  const tools = useTranslations("discovery.nav");

  const year = new Date().getFullYear();

  const serviceItems = services.raw("items") as { title: string }[];

  const legalLinks = [
    { href: "/consultation", label: t("consultation") },
    { href: "/faq", label: t("faq") },
    { href: "/privacy", label: t("privacy") },
    { href: "/contact", label: t("contactLink") },
  ];

  const toolLinks = [
    { href: "/universities", label: tools("directory") },
    { href: "/universities/finder", label: tools("finder") },
    { href: "/universities/programmes", label: tools("programmes") },
    { href: "/universities/subjects", label: tools("subjects") },
    { href: "/germany", label: tools("states") },
    { href: "/cost-calculator", label: tools("costs") },
    { href: "/scholarships", label: tools("scholarships") },
  ];

  const linkClass = "opacity-80 transition-colors duration-200 hover:text-accent hover:opacity-100";

  return (
    // Always-dark footer regardless of site theme (matching the editorial
    // "ink paper" family from dark mode), so it reads as a fixed colophon
    // band rather than flipping light when the page itself is in dark mode.
    <footer className="border-t border-black/20 bg-[#1a160f] text-[#f3ede1]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-3 sm:px-6 md:grid-cols-5 lg:px-8">
        <div className="sm:col-span-3 md:col-span-2">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-icon.png" alt="" className="h-9 w-9" />
            <span className="font-display text-xl font-medium tracking-tight">Studiva</span>
          </div>
          <p className="mt-4 max-w-sm font-sans text-sm leading-relaxed opacity-70">{t("description")}</p>
        </div>

        {/* h2, not h3: the footer follows each page's own outline, and an h3
            here skipped a level on pages whose content ends at the h1. */}
        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wide opacity-60">
            {t("servicesTitle")}
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {serviceItems.slice(0, 5).map((item) => (
              <li key={item.title}>
                <Link href="/services" className={linkClass}>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wide opacity-60">{tools("label")}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {toolLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wide opacity-60">
            {t("companyTitle")}
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="opacity-70">
            &copy; {year} Studiva. {t("rights")}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href={`tel:+${WHATSAPP_NUMBER}`} className={`flex items-center gap-2 ${linkClass}`}>
              <Phone size={14} aria-hidden /> {t("phone")}
            </a>
            <a href={`mailto:${t("email")}`} className={`flex items-center gap-2 ${linkClass}`}>
              <Mail size={14} aria-hidden /> {t("email")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
