import { expect, test, type Page } from "@playwright/test";
import { DESKTOP, PHONE, axeViolations, overflow } from "./helpers";

const form = (page: Page) => page.locator("main form").first();

/** Captures what the form posts and answers like a working mail setup. */
async function interceptSubmit(page: Page) {
  const bodies: Record<string, unknown>[] = [];
  await page.route("**/api/consultation", async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true, delivered: true } });
  });
  return bodies;
}

async function fillGoalAndProfile(page: Page) {
  await page.getByLabel("Master (Yüksek Lisans)").check();
  await page.getByLabel("İlgilendiğiniz bölüm veya alan").fill("Bilgisayar Bilimi");
  const intake = page.getByLabel("Ne zaman başlamayı hedefliyorsunuz?");
  // The first real semester, whatever today's date is.
  await intake.selectOption({ index: 1 });
  await page.getByRole("button", { name: "Devam" }).click();

  await expect(page.getByRole("heading", { name: "Akademik Profil" })).toBeFocused();
  await page.getByLabel("Şu anki eğitim durumunuz").selectOption("universityGrad");
  await page.getByLabel("Almanca seviyeniz").selectOption("basic");
  await page.getByLabel("İngilizce seviyeniz").selectOption("certified");
  await page.getByRole("button", { name: "Devam" }).click();
  await expect(page.getByRole("heading", { name: "İletişim", exact: true })).toBeFocused();
}

test.describe("pre-consultation form", () => {
  test.use({ viewport: DESKTOP });

  test("every consultation CTA leads to the form page", async ({ page }) => {
    await page.goto("/tr");
    await expect(page.getByRole("banner").getByRole("link", { name: "Ücretsiz Ön Görüşme Al" })).toHaveAttribute("href", "/tr/consultation");
    await expect(page.locator("section").first().getByRole("link", { name: /Ücretsiz Ön Görüşme Al/ })).toHaveAttribute("href", "/tr/consultation");
    await page.goto("/tr/services");
    await expect(page.locator("main").getByRole("link", { name: /Ücretsiz Ön Görüşme Al/ })).toHaveAttribute("href", "/tr/consultation");
  });

  test("a step can't be skipped: errors are announced next to the fields and focus moves to the first one", async ({ page }) => {
    await page.goto("/tr/consultation");
    await page.getByRole("button", { name: "Devam" }).click();
    await expect(page.getByText("Lütfen bir program türü seçin.")).toBeVisible();
    await expect(page.getByText("Lütfen bir dönem seçin.")).toBeVisible();
    await expect(page.getByLabel("Bachelor (Lisans)")).toBeFocused();
    await expect(page.getByText("Adım 1 / 3")).toBeVisible();

    await page.getByLabel("Bachelor (Lisans)").check();
    await expect(page.getByText("Lütfen bir program türü seçin.")).toHaveCount(0);
  });

  test("offers the next four semesters from today's date", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-12-17T10:00:00"));
    await page.goto("/tr/consultation");
    const options = await page.getByLabel("Ne zaman başlamayı hedefliyorsunuz?").locator("option").allTextContents();
    expect(options).toEqual([
      "Seçiniz",
      "Yaz dönemi 2027 (Nisan)",
      "Kış dönemi 2027/28 (Ekim)",
      "Yaz dönemi 2028 (Nisan)",
      "Kış dönemi 2028/29 (Ekim)",
      "Henüz belli değil",
    ]);
  });

  test("sends the answers and confirms", async ({ page }) => {
    const bodies = await interceptSubmit(page);
    await page.goto("/tr/consultation");
    await fillGoalAndProfile(page);

    await page.getByRole("button", { name: "Ön Görüşme Talebini Gönder" }).click();
    await expect(page.getByText("Lütfen adınızı ve soyadınızı yazın.")).toBeVisible();
    await expect(page.getByText("Devam etmek için onay kutusunu işaretleyin.")).toBeVisible();
    expect(bodies).toHaveLength(0);

    await page.getByLabel("Ad Soyad").fill("Ayşe Yılmaz");
    await page.getByRole("textbox", { name: "E-posta" }).fill("ayse@example.com");
    await page.getByRole("textbox", { name: /^Telefon/ }).fill("+90 532 000 00 00");
    await page.getByLabel(/Kişisel verilerimin/).check();
    await page.getByRole("button", { name: "Ön Görüşme Talebini Gönder" }).click();

    await expect(page.getByRole("heading", { name: "Teşekkürler, talebiniz bize ulaştı" })).toBeFocused();
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toMatchObject({
      level: "master",
      field: "Bilgisayar Bilimi",
      education: "universityGrad",
      german: "basic",
      english: "certified",
      name: "Ayşe Yılmaz",
      email: "ayse@example.com",
      contactMethod: "whatsapp",
      consent: true,
      locale: "tr",
      website: "",
    });
    expect(bodies[0].intake).toMatch(/^(ss|ws)-\d{4}$/);
  });

  test("the real endpoint accepts what the form sends", async ({ page }) => {
    await page.goto("/tr/consultation");
    await fillGoalAndProfile(page);
    await page.getByLabel("Ad Soyad").fill("Ayşe Yılmaz");
    await page.getByRole("textbox", { name: "E-posta" }).fill("ayse@example.com");
    // E-mail as the channel makes the phone optional.
    await page.getByRole("radio", { name: "E-posta" }).check();
    await page.getByLabel(/Kişisel verilerimin/).check();
    const response = page.waitForResponse("**/api/consultation");
    await page.getByRole("button", { name: "Ön Görüşme Talebini Gönder" }).click();
    expect((await response).status()).toBe(200);
    await expect(page.getByRole("heading", { name: "Teşekkürler, talebiniz bize ulaştı" })).toBeVisible();
  });

  test("going back keeps the answers", async ({ page }) => {
    await page.goto("/tr/consultation");
    await fillGoalAndProfile(page);
    await page.getByRole("button", { name: "Geri" }).click();
    await expect(page.getByLabel("Almanca seviyeniz")).toHaveValue("basic");
    await page.getByRole("button", { name: /Hedefiniz/ }).click();
    await expect(page.getByLabel("Master (Yüksek Lisans)")).toBeChecked();
  });

  test("the form page has no accessibility violations", async ({ page }) => {
    await page.goto("/tr/consultation");
    expect(await axeViolations(page)).toEqual([]);
    await page.getByRole("button", { name: "Devam" }).click();
    expect(await axeViolations(page)).toEqual([]);
  });

  test("the home page ends with the form itself", async ({ page }) => {
    await page.goto("/en");
    const section = page.locator("#consultation");
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByRole("heading", { name: "Consultation Form" })).toBeVisible();
    await expect(section.getByText("Step 1 of 3")).toBeVisible();
  });
});

test.describe("on a phone", () => {
  test.use(PHONE);

  test("the form fits the screen", async ({ page }) => {
    await page.goto("/tr/consultation");
    await expect(form(page)).toBeVisible();
    expect(await overflow(page)).toBe(0);
  });
});

test.describe("site copy", () => {
  test("no admission guarantee and no street address anywhere on the main pages", async ({ request }) => {
    for (const path of ["/tr", "/en", "/tr/about", "/tr/faq", "/en/faq", "/tr/contact", "/en/contact", "/tr/blog/dual-studium-nedir"]) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toMatch(/garanti|guarant/i);
      expect(html, path).not.toMatch(/Büyükdere|Buyukdere|PostalAddress"[^}]*streetAddress/);
    }
  });
});
