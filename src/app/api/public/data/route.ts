import { NextResponse } from "next/server";
import { getPublicData, readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(getPublicData(db), {
    headers: { "Cache-Control": "no-store" },
  });
}
