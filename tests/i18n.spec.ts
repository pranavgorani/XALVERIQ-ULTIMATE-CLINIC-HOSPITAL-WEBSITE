import { expect, test } from "@playwright/test";
import fs from "fs";
import path from "path";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, next));
    } else {
      keys.push(next);
    }
  }
  return keys.sort();
}

test.describe("Localization Parity & Public Demo-Label Audit", () => {
  test("EN, HI, and MR dictionaries share 100% matching translation keys and contain no Demo labels", () => {
    const dir = path.join(process.cwd(), "src", "locales");
    const en = JSON.parse(fs.readFileSync(path.join(dir, "en.json"), "utf8"));
    const hi = JSON.parse(fs.readFileSync(path.join(dir, "hi.json"), "utf8"));
    const mr = JSON.parse(fs.readFileSync(path.join(dir, "mr.json"), "utf8"));

    const enKeys = flattenKeys(en);
    const hiKeys = flattenKeys(hi);
    const mrKeys = flattenKeys(mr);

    expect(hiKeys, "Hindi keys must match English keys").toEqual(enKeys);
    expect(mrKeys, "Marathi keys must match English keys").toEqual(enKeys);
    console.log(`LOCALIZATION_KEYS_CHECKED=${enKeys.length}`);

    for (const [lang, data] of [
      ["en", en],
      ["hi", hi],
      ["mr", mr],
    ] as const) {
      const text = JSON.stringify(data);
      expect(text, `${lang}.json must not contain visible Demo labels`).not.toMatch(/\bdemo\b|डेमो/i);
    }
  });

  test("Public pages render zero visible DEMO labels in EN, HI, and MR", async ({ page }) => {
    for (const langOption of ["EN", "हिन्दी", "मराठी"]) {
      await page.goto("/");
      await page.getByRole("button", { name: /Switch language/i }).click();
      await page.getByRole("option", { name: langOption, exact: true }).click();

      for (const route of ["/", "/departments", "/doctors", "/pharmacy", "/contact", "/appointments"]) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const visibleText = await page.locator("body").innerText();
        expect(
          visibleText,
          `Route ${route} (${langOption}) should have no visible DEMO/डेमो word`
        ).not.toMatch(/\bdemo\b|डेमो/i);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Overflow on ${route} (${langOption})`).toBe(false);
        if (route === "/" && (langOption === "हिन्दी" || langOption === "मराठी") && page.viewportSize()?.width === 1440) {
          await page.waitForTimeout(300);
          await page.screenshot({ path: `test-results/hero-${langOption === "हिन्दी" ? "hi" : "mr"}-desktop.png` });
        }
      }
    }
  });
});
