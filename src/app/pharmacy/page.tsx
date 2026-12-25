import { getPublicData, readDb } from "@/lib/db";
import { PharmacyClient } from "@/components/pharmacy/PharmacyClient";

export const dynamic = "force-dynamic";

export default async function PharmacyPage() {
  const db = await readDb();
  const { medicines, settings } = getPublicData(db);
  return <PharmacyClient medicines={medicines} settings={settings} />;
}
