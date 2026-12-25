import { cookies } from "next/headers";
import { AdminClient } from "@/components/admin/AdminClient";
import { getSessionCookieName, verifySessionToken } from "@/lib/security";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(getSessionCookieName())?.value);
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  const demoHint =
    isDemoMode && process.env.ADMIN_BOOTSTRAP_PASSWORD === undefined
      ? {
          accounts: [
            "Super Admin: admin@xalveriq-demo.local",
            "Receptionist: reception@xalveriq-demo.local",
            "Rate Approver: rates@xalveriq-demo.local",
          ],
          note: "Check your local .env.local or seed configuration for the preview password. Disable NEXT_PUBLIC_DEMO_MODE before production.",
        }
      : null;
  return (
    <AdminClient
      isDemoMode={isDemoMode}
      demoHint={demoHint}
      initialAuthenticated={Boolean(session)}
    />
  );
}
