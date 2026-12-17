import { UNIVERSITY_SLUGS } from "@/lib/universities";
import { EMAIL_RE, clean, readJson, invalidInput, deliverSubmission } from "@/lib/submissions";

const FIELDS = new Set(["tuition", "link", "programs", "other"]);

/** Visitor reports of outdated university data or broken official links. */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return invalidInput();

  const slug = clean(body.slug, 40);
  const field = clean(body.field, 20);
  const message = clean(body.message, 1000);
  const email = clean(body.email, 200);
  const page = clean(body.page, 200);

  if (!UNIVERSITY_SLUGS.includes(slug) || !FIELDS.has(field) || (email && !EMAIL_RE.test(email))) return invalidInput();

  return deliverSubmission("data-report", {
    subject: `Data report — ${slug} (${field})`,
    replyTo: email || undefined,
    text: `University: ${slug}\nField: ${field}\nPage: ${page || "-"}\nReporter email: ${email || "-"}\n\n${message || "-"}`,
  });
}
