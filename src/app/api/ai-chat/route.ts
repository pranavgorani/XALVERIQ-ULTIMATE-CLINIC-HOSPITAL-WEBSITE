import { NextRequest, NextResponse } from "next/server";
import { runCareAi } from "@/lib/ai-engine";
import { readDb } from "@/lib/db";
import { logSecurityEvent } from "@/lib/logger";
import {
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
  readJsonWithLimit,
} from "@/lib/security";
import { aiChatSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!isSameOriginRequest(req)) {
    logSecurityEvent({ event: "csrf_origin_blocked", level: "warn", route: "/api/ai-chat", ip });
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!checkRateLimit(`ai:${ip}`, 20, 60_000).allowed) {
    logSecurityEvent({ event: "ai_rate_limited", level: "warn", route: "/api/ai-chat", ip });
    return NextResponse.json(
      { error: "Rate limit reached for Care AI. Please wait a moment." },
      { status: 429 }
    );
  }

  const parsedBody = await readJsonWithLimit(req, 16_384);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = aiChatSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a short message (up to 600 characters)." },
      { status: 400 }
    );
  }

  const db = await readDb();
  const result = await runCareAi(parsed.data.message, parsed.data.locale, db);
  if (result.safetyFlag === "security_refusal") {
    logSecurityEvent({ event: "ai_prompt_injection_blocked", level: "warn", route: "/api/ai-chat", ip });
  }
  return NextResponse.json(result);
}
