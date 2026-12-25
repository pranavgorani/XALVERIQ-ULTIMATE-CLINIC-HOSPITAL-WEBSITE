import { getPublicData, readDb } from "@/lib/db";
import { DepartmentsClient } from "@/components/departments/DepartmentsClient";

export const dynamic = "force-dynamic";

export default async function DepartmentsPage() {
  const db = await readDb();
  const { departments } = getPublicData(db);
  return <DepartmentsClient departments={departments} />;
}
