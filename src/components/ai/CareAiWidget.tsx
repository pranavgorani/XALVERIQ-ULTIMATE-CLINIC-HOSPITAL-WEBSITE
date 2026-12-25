"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Phone,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  safetyFlag?: "none" | "emergency" | "medical_refusal";
  suggestedLinks?: { label: string; href: string }[];
  mode?: "live" | "demo";
}

const SUGGESTED_QUESTIONS = [
  "Tell me about Cardiology",
  "How do I book an appointment?",
  "Check Pharmacy availability",
  "What are your contact details?",
];

function renderSafeMarkdownBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-inherit">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function CareAiWidget() {
  const { locale } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [modeLabel, setModeLabel] = useState<"demo" | "live">("demo");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      mode: "demo",
      content:
        "Hello! I am **XALVERIQ Care AI**. I can guide you to hospital departments, sample doctor schedules, appointment steps, pharmacy availability, and contact details. I never diagnose or prescribe medicines.",
      suggestedLinks: [
        { label: "Departments", href: "/departments" },
        { label: "Book Appointment", href: "/appointments" },
      ],
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, messages]);

  const sendMessage = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;

    setInput("");
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          locale,
          history: messages
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content.slice(0, 400) })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            content:
              data.error ||
              "Care AI is temporarily unavailable. Please contact hospital reception directly at +91 98765 43210.",
            suggestedLinks: [{ label: "Contact Reception", href: "/contact" }],
          },
        ]);
      } else {
        setModeLabel(data.mode || "demo");
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: data.reply,
            safetyFlag: data.safetyFlag,
            suggestedLinks: data.suggestedLinks,
            mode: data.mode,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content:
            "Unable to reach Care AI right now. You can call reception directly at **+91 98765 43210** or open the Contact page.",
          suggestedLinks: [{ label: "Open Contact", href: "/contact" }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        mode: modeLabel,
        content:
          "Conversation cleared. How can I help you navigate departments, appointments, doctors, or pharmacy info?",
      },
    ]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 no-print">
      {/* Expandable Chat Drawer */}
      {open && (
        <div
          role="dialog"
          aria-label="XALVERIQ Care AI Assistant"
          className="mb-3 w-[calc(100vw-2.5rem)] max-w-sm sm:w-96 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-navy-900/25 overflow-hidden flex flex-col max-h-[75vh]"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-navy-900 via-navy-800 to-teal-700 px-4 py-3.5 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-cyan-400/20 border border-cyan-300/40 flex items-center justify-center">
                <Bot className="w-5 h-5 text-cyan-300" />
              </div>
              <div>
                <p className="text-sm font-display font-bold leading-tight">
                  XALVERIQ Care AI
                </p>
                <p className="text-[11px] text-cyan-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block" />
                  {modeLabel === "live"
                    ? "Live Approved-Knowledge Mode"
                    : "Demo Mode · No LLM Key Connected"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="p-2 rounded-full hover:bg-white/15 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Care AI"
                className="p-2 rounded-full hover:bg-white/15 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Safety strip */}
          <div className="bg-amber-50 border-b border-amber-100 px-3.5 py-1.5 text-[10px] text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
            <span>
              Navigation helper only — never diagnoses or prescribes. Emergencies: call{" "}
              <strong>108 / 112</strong>.
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50/70">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-navy-900 text-white rounded-br-md"
                      : m.safetyFlag === "emergency"
                      ? "bg-rose-50 border border-rose-300 text-rose-950 rounded-bl-md"
                      : m.safetyFlag === "medical_refusal"
                      ? "bg-amber-50 border border-amber-300 text-amber-950 rounded-bl-md"
                      : "bg-white border border-slate-200 text-navy-800 rounded-bl-md shadow-sm"
                  }`}
                >
                  {renderSafeMarkdownBold(m.content)}
                </div>
                {m.suggestedLinks && m.suggestedLinks.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {m.suggestedLinks.map((lnk) => (
                      <Link
                        key={lnk.href + lnk.label}
                        href={lnk.href}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 transition-colors"
                      >
                        {lnk.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-2xl w-fit shadow-sm">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:120ms]" />
                <span className="w-2 h-2 rounded-full bg-electric-500 animate-bounce [animation-delay:240ms]" />
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Quick Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="shrink-0 rounded-full bg-slate-100 hover:bg-cyan-50 hover:text-teal-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input & Human Handoff */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about departments, hours..."
              aria-label="Message XALVERIQ Care AI"
              maxLength={600}
              className="flex-1 rounded-full bg-slate-100 border border-slate-200 px-3.5 py-2 text-xs sm:text-sm text-navy-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-400 outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-400 to-teal-500 text-navy-950 flex items-center justify-center disabled:opacity-40 hover:brightness-105 transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="px-3 pb-2.5 bg-white flex items-center justify-between text-[11px] text-slate-500">
            <a
              href="tel:+919876543210"
              className="inline-flex items-center gap-1 hover:text-teal-700 font-medium"
            >
              <Phone className="w-3 h-3" />
              Human handoff: +91 98765 43210
            </a>
            <Link href="/appointments" className="text-teal-700 font-semibold hover:underline">
              Book Slot
            </Link>
          </div>
        </div>
      )}

      {/* Floating Glowing AI Orb Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close XALVERIQ Care AI" : "Open XALVERIQ Care AI"}
        aria-expanded={open}
        className="ml-auto group relative flex items-center gap-2 rounded-full bg-gradient-to-br from-navy-900 via-navy-800 to-teal-700 border border-cyan-400/50 pl-3.5 pr-4 py-3 text-white shadow-xl shadow-cyan-500/25 hover:shadow-cyan-400/40 hover:scale-[1.03] active:scale-[0.98] transition-all"
      >
        <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-400 via-teal-400 to-violet-500">
          <Sparkles className="w-4 h-4 text-navy-950" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-navy-900" />
        </span>
        <span className="text-xs font-display font-bold tracking-wide">
          Care AI
        </span>
      </button>
    </div>
  );
}
