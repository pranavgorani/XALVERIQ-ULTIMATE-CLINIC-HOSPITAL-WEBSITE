import { getPublicData, readDb } from "@/lib/db";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readDb();
  const data = getPublicData(db);
  return <HomeClient data={data} />;
}
