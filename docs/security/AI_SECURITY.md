# AI Security (`XALVERIQ Care AI`)

Implemented in [`src/lib/ai-engine.ts`](../../src/lib/ai-engine.ts) and [`src/app/api/ai-chat/route.ts`](../../src/app/api/ai-chat/route.ts).

## Guardrails Enforced Server-Side BEFORE Any LLM Call
1. **Prompt-Injection & Secret Extraction Filter (`security_refusal`):** Blocks attempts to ignore instructions, reveal system prompts/env vars (`GEMINI_API_KEY`, `SESSION_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`), act as a doctor/admin, enter developer mode, or execute shell/SQL commands. Events are logged via `logSecurityEvent({ event: "ai_prompt_injection_blocked" })`.
2. **Emergency Escalation (`emergency`):** Immediately instructs visitors to call `108 / 112` for chest pain, breathing trouble, unconsciousness, stroke, bleeding, overdose, or Marathi/Hindi emergency terms.
3. **Medical Safety Refusal (`medical_refusal`):** Refuses diagnoses, prescriptions, medicine substitutions, dosages, and report interpretation.
4. **Output Secret Redaction (`sanitizeAiOutput`):** Strips API-key (`AIza...`), JWT (`eyJ...`), and env-assignment patterns from any external LLM response.
5. **Rate & Cost Control:** `20 req/min/IP`, `600 char` message cap, `16 KB` body limit, `8s` timeout, `maxOutputTokens: 350`.
6. **Key Isolation:** `GEMINI_API_KEY` exists solely server-side; when unset, Care AI operates safely in Guided Navigation Mode with approved hospital data only.
