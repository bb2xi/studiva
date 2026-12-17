import { EMAIL_RE, clean, readJson, invalidInput, deliverSubmission } from "@/lib/submissions";

/** General questions from the contact page; consultation requests go to /api/consultation. */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return invalidInput();

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 40);
  const message = clean(body.message, 5000);

  if (!name || !EMAIL_RE.test(email) || !message || body.consent !== true) return invalidInput();

  return deliverSubmission("contact", {
    subject: `Yeni iletişim mesajı — ${name}`,
    replyTo: email,
    text: `Ad Soyad: ${name}\nE-posta: ${email}\nTelefon: ${phone || "-"}\n\nMesaj:\n${message}`,
  });
}
