import { expect, test } from "@playwright/test";

test.describe("Doctor Verification System & Blue Verified Badge", () => {
  test("Sample profiles show Sample Profile label and never falsely show blue verified tick", async ({ page }) => {
    await page.goto("/doctors", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("doctor-status-pill")).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      await expect(page.getByTestId("doctor-status-pill").nth(i)).toHaveText("Sample Profile");
    }
    await expect(page.getByTestId("doctor-verified-badge")).toHaveCount(0);

    await page.goto("/doctors/dr-arjun-mehta-demo", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("doctor-detail-status-pill")).toHaveText("Sample Profile");
    await expect(page.getByTestId("doctor-verified-badge")).toHaveCount(0);
    await expect(page.getByText("Pending hospital verification", { exact: true })).toBeVisible();
  });

  test("Verification endpoint enforces server-side RBAC, blocks mass assignment, logs audit, and renders blue verified badge", async ({
    request,
    page,
  }, testInfo) => {
    const pwd = process.env.ADMIN_BOOTSTRAP_PASSWORD || "Xalveriq@Demo2026!";
    const ipBase = testInfo.project.name === "desktop" ? "10.40.1" : "10.40.2";

    // 1. Unauthenticated rejected
    const unauth = await request.patch("/api/admin/doctors/verify", {
      data: {
        doctorId: "doc-1",
        verificationStatus: "verified",
        approvedCredentials: "MBBS, MD",
        registrationNumber: "TEST-123",
      },
    });
    expect(unauth.status()).toBe(401);

    // 2. Content editor (can edit doctors, CANNOT verify doctors) rejected with 403
    const editorLogin = await request.post("/api/auth/login", {
      headers: { "X-Forwarded-For": `${ipBase}.1` },
      data: { email: "editor@xalveriq-demo.local", password: pwd },
    });
    expect(editorLogin.status()).toBe(200);
    const editorVerify = await request.patch("/api/admin/doctors/verify", {
      data: {
        doctorId: "doc-1",
        verificationStatus: "verified",
        approvedCredentials: "MBBS, MD",
        registrationNumber: "TEST-EDITOR",
      },
    });
    expect(editorVerify.status()).toBe(403);

    // 3. Super admin logs in
    const adminLogin = await request.post("/api/auth/login", {
      headers: { "X-Forwarded-For": `${ipBase}.2` },
      data: { email: "admin@xalveriq-demo.local", password: pwd },
    });
    expect(adminLogin.status()).toBe(200);

    // 4. Mass-assignment check: creating a doctor with spoofed verification fields still starts pending
    const suffix = testInfo.project.name === "desktop" ? "Desktop" : "Mobile";
    const createRes = await request.post("/api/admin/doctors", {
      data: {
        fullName: `Dr. Verify Check ${suffix}`,
        departmentSlug: "cardiology",
        speciality: "Synthetic Verification Test",
        qualifications: "Pending hospital verification",
        bio: "Automated synthetic doctor record to verify server-side approval and blue badge rendering.",
        consultationHours: "10:00 AM – 01:00 PM",
        photoUrl: "/images/doctors/doctor-arjun.webp",
        verificationStatus: "verified",
        registrationVerified: true,
        isDemoProfile: true,
        isPublished: true,
      },
    });
    expect(createRes.status()).toBe(201);
    const createdDoc = (await createRes.json()).doctor;
    expect(createdDoc.verificationStatus).toBe("pending");
    expect(createdDoc.registrationVerified).toBe(false);

    try {
      // 5. Missing approved credentials rejected with 400
      const missingCreds = await request.patch("/api/admin/doctors/verify", {
        data: {
          doctorId: createdDoc.id,
          verificationStatus: "verified",
          approvedCredentials: "",
          registrationNumber: "",
        },
      });
      expect(missingCreds.status()).toBe(400);

      // 6. Authorized admin marks synthetic doctor verified with required metadata
      const verifyRes = await request.patch("/api/admin/doctors/verify", {
        data: {
          doctorId: createdDoc.id,
          verificationStatus: "verified",
          approvedCredentials: "MBBS, MD (Test Record)",
          registrationNumber: `MMC-TEST-${suffix.toUpperCase()}`,
          notes: "Automated verification test record",
        },
      });
      expect(verifyRes.status()).toBe(200);
      const verifiedDoc = (await verifyRes.json()).doctor;
      expect(verifiedDoc.verificationStatus).toBe("verified");
      expect(verifiedDoc.registrationVerified).toBe(true);
      expect(verifiedDoc.verifiedBy).toBe("admin@xalveriq-demo.local");
      expect(verifiedDoc.verifiedAt).toBeTruthy();

      // 7. Audit log records verification event
      const overviewRes = await request.get("/api/admin/overview");
      const overview = await overviewRes.json();
      const auditMatch = overview.auditLogs.find(
        (l: { action: string; entityId: string }) =>
          l.action === "DOCTOR_VERIFIED" && l.entityId === createdDoc.id
      );
      expect(auditMatch).toBeTruthy();

      // 8. Public detail page displays blue Hospital Verified badge, Verified Doctor pill, and approved credentials
      await page.goto(`/doctors/${verifiedDoc.slug}`, { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("doctor-detail-status-pill")).toHaveText("Verified Doctor");
      const badge = page.getByTestId("doctor-verified-badge");
      await expect(badge).toBeVisible();
      await expect(badge).toHaveAttribute("aria-label", "Hospital Verified");
      await expect(page.getByText("MBBS, MD (Test Record)")).toBeVisible();
      await expect(page.getByText(`MMC-TEST-${suffix.toUpperCase()}`)).toBeVisible();

      if (page.viewportSize()?.width === 1440) {
        await page.screenshot({
          path: testInfo.outputPath("verified-doctor-detail.png"),
          animations: "disabled",
          fullPage: false,
        });
      }

      // 9. Public department page card displays blue badge right beside verified doctor name
      await page.goto("/departments/cardiology", { waitUntil: "domcontentloaded" });
      const cardBadge = page.getByTestId("doctor-verified-badge").first();
      await expect(cardBadge).toBeVisible();
      if (page.viewportSize()?.width === 1440) {
        await cardBadge.scrollIntoViewIfNeeded();
        await page.screenshot({
          path: testInfo.outputPath("verified-cardiology-cards.png"),
          animations: "disabled",
          fullPage: false,
        });
      }
    } finally {
      // Clean up synthetic test doctor so only genuine seeded profiles remain
      await request.delete(`/api/admin/doctors?id=${encodeURIComponent(createdDoc.id)}`);
    }
  });
});
