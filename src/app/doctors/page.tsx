import { getPublicData, readDb } from "@/lib/db";
import { DoctorsClient } from "@/components/doctors/DoctorsClient";

export const dynamic = "force-dynamic";

export default async function DoctorsPage() {
  const db = await readDb();
  const { doctors, departments } = getPublicData(db);
  return <DoctorsClient doctors={doctors} departments={departments} />;
}
