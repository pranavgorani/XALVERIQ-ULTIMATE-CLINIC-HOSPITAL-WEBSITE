import { expect, test } from "@playwright/test";

test.describe("Visual & Multi-Viewport Audit", () => {
  test("Capture desktop/mobile screenshots and verify zero overflow across breakpoints", async ({ page }) => {
    const viewports = [
      { width: 320, height: 640 },
      { width: 360, height: 740 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 414, height: 896 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ];

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: "test-results/hero-desktop.png" });

    // Measure actual requestAnimationFrame cadence (FPS sample) over 600ms
    const fps = await page.evaluate(async () => {
      return await new Promise<number>((resolve) => {
        let frames = 0;
        const start = performance.now();
        function step() {
          frames++;
          if (performance.now() - start >= 600) {
            resolve(Math.round((frames / (performance.now() - start)) * 1000));
          } else {
            requestAnimationFrame(step);
          }
        }
        requestAnimationFrame(step);
      });
    });
    console.log(`MEASURED_FPS_DESKTOP=${fps}`);

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(120);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Horizontal overflow at ${vp.width}x${vp.height}`).toBe(false);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: "test-results/hero-mobile.png" });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/pharmacy", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: "test-results/pharmacy-desktop.png" });
  });
});
