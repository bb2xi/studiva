# Studiva

Studiva is a study-abroad consultancy site (Next.js App Router + `next-intl`) covering Bachelor's and Master's admissions advising across 9 European countries: Germany, the UK, the Netherlands, France, Switzerland, Sweden, Belgium, Denmark, and Estonia.

Available in Turkish (default) and English.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Structure

- `src/app/[locale]/` — routed pages: home, services, programs, universities (list + `[slug]` detail), about, contact, consultation
- `src/messages/{tr,en}.json` — all site copy, per locale, including `universities.items` (61 universities with history/highlights/pros/cons) and `universities.countries` (country metadata)
- `src/lib/universityMedia.ts` — campus photos and logos per university, sourced from Wikimedia Commons under free licenses
- `src/i18n/` — `next-intl` routing/navigation config
- `src/components/` — shared UI (Navbar, Footer, ConsultationForm, ContactForm, etc.)

## Forms

- **Pre-consultation form** (`ConsultationForm`, on `/consultation` and at the end of the home page) — a 3-step form (goal, academic profile, contact) posting to `/api/consultation`. Its answer keys are in `src/lib/consultation.ts`; the semester options are computed in the browser from today's date.
- **Contact form** (`ContactForm`, on `/contact`) — general questions, posting to `/api/contact`.

Both email the team through [Resend](https://resend.com) when `RESEND_API_KEY` is set (`CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` are optional). Without the key, submissions are only written to the server log.

## Notes

- The phone/WhatsApp number lives in `src/lib/constants.ts` (`WHATSAPP_NUMBER`, `PHONE_DISPLAY`) for links and in `src/messages/{tr,en}.json` (`footer.phone`, `contact.info.phone`) for displayed text — change both together.
