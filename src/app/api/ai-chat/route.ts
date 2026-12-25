import { NextRequest, NextResponse } from "next/server";
import { runCareAi } from "@/lib/ai-engine";
import { readDb } from "@/lib/db";
import { checkRateLimit, getClientIp, isSameOriginRequest } from "@/lib/security";
import { aiChatSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`ai:${ip}`, 20, 60_000).allowed) {
    return NextResponse.json(
      { error: "Rate limit reached for Care AI. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = aiChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a short message (up to 600 characters)." },
      { status: 400 }
    );
  }

  const db = await readDb();
  const result = await runCareAi(parsed.data.message, parsed.data.locale, db);
  return NextResponse.json(result);
}
