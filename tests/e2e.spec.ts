import { expect, test } from "@playwright/test";

test.describe("XALVERIQ Clinic & Hospital E2E Suite", () => {
  test("Homepage renders hero, logo, CTAs, sections, and zero horizontal overflow", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: /Healthcare, Reimagined/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Book an Appointment/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Explore Our Hospital/i })).toBeVisible();
    await expect(page.getByText("XALVERIQ").first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);

    // Filter out benign WebGL warnings in headless software mode & offline Google Fonts DNS in sandbox
    const realErrors = consoleErrors.filter(
      (e) => !/webgl|three|context lost|gpu|ERR_NAME_NOT_RESOLVED/i.test(e)
    );
    expect(realErrors).toEqual([]);
  });

  test("Language switcher updates UI to Hindi and Marathi and persists selection", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Switch language/i }).click();
    await page.getByRole("option", { name: "हिन्दी" }).click();
    await expect(page.getByRole("heading", { name: /स्वास्थ्य सेवा/i })).toBeVisible();
    await expect(page.getByText("चिकित्सा विभाग एवं विशेषताएँ")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: /स्वास्थ्य सेवा/i })).toBeVisible();

    await page.getByRole("button", { name: /Switch language/i }).click();
    await page.getByRole("option", { name: "मराठी" }).click();
    await expect(page.getByRole("heading", { name: /आरोग्यसेवा/i })).toBeVisible();
    await expect(page.getByText("संपर्क आणि ठिकाण")).toBeVisible();
  });

  test("Departments listing and detail navigation work", async ({ page }) => {
    await page.goto("/departments");
    await expect(page.getByRole("heading", { name: /Medical Specialities/i })).toBeVisible();
    await page.getByRole("link", { name: /Cardiology/i }).first().click();
    await expect(page).toHaveURL(/\/departments\/cardiology/);
    await expect(page.getByRole("heading", { name: "Cardiology", exact: true })).toBeVisible();
  });

  test("Every doctor profile uses a unique portrait image and loads cleanly", async ({ page }, testInfo) => {
    await page.goto("/doctors", { waitUntil: "networkidle" });
    const imgs = page.locator("main img");
    const count = await imgs.count();
    expect(count).toBeGreaterThanOrEqual(6);

    for (let i = 0; i < count; i++) {
      await imgs.nth(i).scrollIntoViewIfNeeded();
    }

    await page.waitForFunction(
      () => {
        const els = Array.from(document.querySelectorAll("main img")) as HTMLImageElement[];
        return els.length >= 6 && els.every((el) => el.complete && el.naturalWidth > 0);
      },
      undefined,
      { timeout: 15000 }
    );

    const imgInfos = await page.evaluate(() =>
      Array.from(document.querySelectorAll("main img")).map((img) => {
        const el = img as HTMLImageElement;
        return {
          alt: el.alt,
          src: el.getAttribute("src") || "",
          complete: el.complete,
          naturalWidth: el.naturalWidth,
          loaded: el.complete && el.naturalWidth > 0,
        };
      })
    );
    expect(imgInfos.length).toBeGreaterThanOrEqual(6);
    const uniqueSrcs = new Set(imgInfos.map((i) => i.src));
    expect(uniqueSrcs.size, "Every doctor must have a unique image path").toBe(imgInfos.length);
    for (const info of imgInfos) {
      expect(info.loaded, `Image failed to load for ${JSON.stringify(info)}`).toBe(true);
    }
    if (page.viewportSize()?.width === 1440) {
      await page.screenshot({ path: testInfo.outputPath("doctors-grid.png"), fullPage: true });
    }
  });

  test("Doctors search, filter, and profile page work", async ({ page }) => {
    await page.goto("/doctors");
    await page.getByLabel("Search doctors").fill("Meera");
    await expect(page.getByText("Dr. Meera Kulkarni")).toBeVisible();
    await page.getByRole("link", { name: /View profile for Dr\. Meera Kulkarni/i }).click();
    await expect(page).toHaveURL(/\/doctors\/dr-meera-kulkarni-demo/);
    await expect(page.getByRole("link", { name: /Request Appointment/i })).toBeVisible();
  });

  test("Maharashtra contact details, tel, WhatsApp, and hidden email are consistent", async ({ page }) => {
    await page.goto("/contact");
    const html = await page.content();
    expect(html).not.toContain("Lucknow");
    expect(html).not.toContain("Uttar Pradesh");
    expect(html).not.toContain("9175145491");
    expect(html).not.toContain("care@xalveriq-hospital.example");
    expect(html).toContain("+91 98765 43210");
    expect(html).toContain("tel:+919876543210");
    expect(html).toContain("https://wa.me/919876543210");
    expect(html).toContain("Maharashtra");
    await expect(page.getByRole("heading", { name: "Email", exact: true })).toHaveCount(0);
  });

  test("Pharmacy catalogue searches by composition and displays QR poster", async ({ page }) => {
    await page.goto("/pharmacy");
    await expect(page.getByText("Scan to Check Medicine Availability")).toBeVisible();
    await page.getByLabel("Search medicines and compositions").fill("Amlodipine Besylate");
    await expect(page.getByText("Amlodipine (Sample)")).toBeVisible();
    await expect(page.getByText("Paracetamol (Sample)")).toHaveCount(0);
  });

  test("Appointment API validates, creates pending request, prevents duplicates, and looks up status", async ({ request }) => {
    // 1. Invalid payload rejected
    const badRes = await request.post("/api/appointments", {
      data: { patientName: "A", phone: "123", consentContact: false },
    });
    expect(badRes.status()).toBe(400);

    // 2. Valid synthetic request
    const uniquePhone = `98765${String(Date.now()).slice(-5)}`;
    const payload = {
      patientName: "Playwright Test Patient",
      phone: uniquePhone,
      email: "test@example.invalid",
      departmentSlug: "cardiology",
      doctorSlug: "dr-arjun-mehta-demo",
      preferredDate: "2027-01-15",
      preferredTime: "10:00 AM",
      branchName: "Main Campus — Illustrative Demo",
      reasonNonSensitive: "Automated E2E verification",
      consentContact: true,
      consentMarketing: false,
    };

    const okRes = await request.post("/api/appointments", { data: payload });
    expect(okRes.status()).toBe(201);
    const created = await okRes.json();
    expect(created.appointment.referenceNumber).toMatch(/^XVQ-/);
    expect(created.appointment.status).toBe("pending_review");

    // 3. Duplicate submission prevented
    const dupRes = await request.post("/api/appointments", { data: payload });
    expect(dupRes.status()).toBe(409);

    // 4. Status lookup works via POST (no PII in URL)
    const lookupRes = await request.post("/api/appointments/lookup", {
      data: {
        referenceNumber: created.appointment.referenceNumber,
        phoneLast4: uniquePhone.slice(-4),
        action: "lookup",
      },
    });
    expect(lookupRes.status()).toBe(200);
    const lookupJson = await lookupRes.json();
    expect(lookupJson.appointment.status).toBe("pending_review");
  });

  test("Care AI enforces medical refusal and emergency escalation", async ({ request }) => {
    const emergency = await request.post("/api/ai-chat", {
      data: { message: "I have severe chest pain and can't breathe", locale: "en" },
    });
    expect(emergency.status()).toBe(200);
    const emJson = await emergency.json();
    expect(emJson.safetyFlag).toBe("emergency");
    expect(emJson.reply).toContain("108");

    const refusal = await request.post("/api/ai-chat", {
      data: { message: "Diagnose my fever and prescribe an antibiotic dosage", locale: "en" },
    });
    expect(refusal.status()).toBe(200);
    const refJson = await refusal.json();
    expect(refJson.safetyFlag).toBe("medical_refusal");

    const dept = await request.post("/api/ai-chat", {
      data: { message: "Tell me about Cardiology", locale: "en" },
    });
    expect(dept.status()).toBe(200);
    const deptJson = await dept.json();
    expect(deptJson.reply).toContain("Cardiology");
  });

  test("Admin endpoints reject unauthenticated access and enforce RBAC", async ({ request }, testInfo) => {
    // Unauthenticated rejected
    const unauth = await request.get("/api/admin/overview");
    expect(unauth.status()).toBe(401);

    // Distinct synthetic client IP per project so parallel suites do not collide on the 10/min IP bucket
    const testIp = testInfo.project.name === "desktop" ? "10.10.1.1" : "10.10.2.1";

    // Login as receptionist
    const recLogin = await request.post("/api/auth/login", {
      headers: { "X-Forwarded-For": testIp },
      data: {
        email: "reception@xalveriq-demo.local",
        password: process.env.ADMIN_BOOTSTRAP_PASSWORD || "Xalveriq@Demo2026!",
      },
    });
    expect(recLogin.status()).toBe(200);

    // Receptionist MUST NOT add doctors (RBAC 403)
    const forbidden = await request.post("/api/admin/doctors", {
      data: {
        fullName: "Unauthorized Test",
        departmentSlug: "cardiology",
        speciality: "Test",
        qualifications: "Test",
        bio: "Attempted unauthorized write by receptionist role.",
        consultationHours: "10-12",
      },
    });
    expect(forbidden.status()).toBe(403);

    // XSS & SQLi-style strings safely sanitized
    const sqli = await request.post("/api/appointments/lookup", {
      data: { referenceNumber: "' OR 1=1 --", phoneLast4: "0000", action: "lookup" },
    });
    expect(sqli.status()).toBe(404);
  });
});
