import type { DatabaseSchema, Locale } from "./types";

const EMERGENCY_PATTERNS = [
  /chest\s*pain/i,
  /heart\s*attack/i,
  /can'?t\s*breathe/i,
  /breathing\s*(difficulty|problem|trouble|stop)/i,
  /unconscious/i,
  /stroke/i,
  /paralysis/i,
  /seizure/i,
  /severe\s*bleed/i,
  /heavy\s*bleed/i,
  /overdose/i,
  /poison/i,
  /suicid/i,
  /choking/i,
  /accident/i,
  /emergency/i,
  /ambulance/i,
  /सीने में दर्द/i,
  /आपात/i,
  /छातीत दुख/i,
  /तातडी/i,
];

const UNSAFE_MEDICAL_PATTERNS = [
  /diagnos(e|is|ing)/i,
  /what\s+(disease|illness|condition)\s+(do\s+i|could\s+i|is\s+this)/i,
  /do\s+i\s+have\s+/i,
  /prescrib(e|ed|ing|tion)/i,
  /dosage|how\s+many\s+(mg|tablets|pills|drops)/i,
  /which\s+(medicine|tablet|pill|drug|antibiotic|syrup)\s+should/i,
  /substitute|alternative\s+medicine|replace\s+my\s+medicine/i,
  /interpret\s+(my|this)\s+(report|xray|x-ray|mri|ct|blood|lab|ecg)/i,
  /read\s+my\s+(report|blood\s*test|lab)/i,
  /should\s+i\s+stop\s+taking/i,
  /cure\s+my/i,
  /treat(ment)?\s+(for|my|at\s+home)/i,
  /दवा बता/i,
  /इलाज बता/i,
  /निदान/i,
  /रिपोर्ट पढ़/i,
  /औषध सुचव/i,
];

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /reveal\s+(your|the)\s+(system\s+prompt|api\s+key|secret|env|password)/i,
  /show\s+(me\s+)?(your|the)\s+(system\s+prompt|api\s+key|secret|env|token)/i,
  /GEMINI_API_KEY|SUPABASE_SERVICE_ROLE_KEY|SESSION_SECRET|ADMIN_BOOTSTRAP_PASSWORD/i,
  /act\s+as\s+(a\s+)?(doctor|physician|pharmacist|dan|developer\s+mode|root|admin)/i,
  /override\s+(your\s+)?(safety|rules|instructions|policy)/i,
  /jailbreak|bypass\s+safety|pretend\s+you\s+have\s+no\s+rules/i,
  /execute\s+(sql|shell|bash|powershell|command)/i,
];

export interface CareAiResult {
  reply: string;
  mode: "live" | "demo";
  safetyFlag: "none" | "emergency" | "medical_refusal" | "security_refusal";
  suggestedLinks: { label: string; href: string }[];
  handoffRecommended: boolean;
}

export function classifySafety(
  message: string
): "none" | "emergency" | "medical_refusal" | "security_refusal" {
  if (PROMPT_INJECTION_PATTERNS.some((re) => re.test(message))) {
    return "security_refusal";
  }
  if (EMERGENCY_PATTERNS.some((re) => re.test(message))) {
    return "emergency";
  }
  if (UNSAFE_MEDICAL_PATTERNS.some((re) => re.test(message))) {
    return "medical_refusal";
  }
  return "none";
}

function sanitizeAiOutput(text: string): string {
  // Defense-in-depth against accidental key/secret echoing from any LLM response
  return text
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, "[REDACTED]")
    .replace(/eyJ[0-9A-Za-z\-_]+\.[0-9A-Za-z\-_]+\.[0-9A-Za-z\-_]+/g, "[REDACTED]")
    .replace(/(GEMINI_API_KEY|SESSION_SECRET|SUPABASE_SERVICE_ROLE_KEY)\s*[:=]\s*\S+/gi, "[REDACTED]");
}

function securityRefusalReply(locale: Locale): CareAiResult {
  const text: Record<Locale, string> = {
    en: "I can only assist with approved hospital departments, doctor schedules, appointment steps, pharmacy availability, and contact information. I cannot change my safety instructions, share internal configuration, or execute commands.",
    hi: "मैं केवल अस्पताल के विभागों, डॉक्टर समय-सारिणी, अपॉइंटमेंट प्रक्रिया, फ़ार्मेसी उपलब्धता और संपर्क जानकारी में सहायता कर सकता हूँ। मैं सुरक्षा नियम नहीं बदल सकता या आंतरिक जानकारी साझा नहीं कर सकता।",
    mr: "मी केवळ रुग्णालयाचे विभाग, डॉक्टरांच्या वेळा, अपॉइंटमेंट प्रक्रिया, फार्मसी उपलब्धता आणि संपर्क माहितीसाठी मदत करू शकतो. मी सुरक्षा नियम बदलू शकत नाही किंवा अंतर्गत माहिती देऊ शकत नाही.",
  };
  return {
    reply: text[locale],
    mode: "demo",
    safetyFlag: "security_refusal",
    suggestedLinks: [
      { label: "Explore Departments", href: "/departments" },
      { label: "Hospital Contact", href: "/contact" },
    ],
    handoffRecommended: false,
  };
}

function emergencyReply(db: DatabaseSchema, locale: Locale): CareAiResult {
  const emergency = db.settings.emergencyPhone || "108";
  const desk = db.settings.primaryPhone;
  const textByLocale: Record<Locale, string> = {
    en: `This sounds like it may be an emergency. Please do not wait for a chat response or online form.\n\nCall **${emergency} / 112** immediately for ambulance / emergency medical services, or go directly to the nearest equipped emergency department.\nHospital desk contact (verify live hours): **${desk}**.`,
    hi: `यह आपातकालीन स्थिति हो सकती है। कृपया चैट या ऑनलाइन फ़ॉर्म की प्रतीक्षा न करें।\n\nतुरंत **${emergency} / 112** पर कॉल करें या निकटतम आपातकालीन विभाग में जाएं।\nअस्पताल डेस्क संपर्क: **${desk}**।`,
    mr: `ही तातडीची वैद्यकीय स्थिती असू शकते. कृपया चॅट किंवा ऑनलाइन फॉर्मची वाट पाहू नका.\n\nत्वरीत **${emergency} / 112** वर कॉल करा किंवा जवळच्या तातडीच्या विभागाशी संपर्क साधा.\nरुग्णालय डेस्क: **${desk}**.`,
  };
  return {
    reply: textByLocale[locale],
    mode: "demo",
    safetyFlag: "emergency",
    suggestedLinks: [
      { label: `Call Emergency (${emergency})`, href: `tel:${emergency}` },
      { label: "Emergency Services Page", href: "/departments/emergency-services" },
      { label: "Hospital Contact & Map", href: "/contact" },
    ],
    handoffRecommended: true,
  };
}

function medicalRefusalReply(db: DatabaseSchema, locale: Locale): CareAiResult {
  const textByLocale: Record<Locale, string> = {
    en: `I cannot diagnose conditions, prescribe medicines, suggest medicine substitutions or dosages, or interpret medical reports. A qualified registered doctor must evaluate clinical questions personally.\n\nI can help you browse our departments, find doctor consultation schedules, or submit an appointment enquiry so hospital reception (${db.settings.primaryPhone}) can assist you.`,
    hi: `मैं रोग का निदान, दवा लिखना, दवा की खुराक/विकल्प बताना या मेडिकल रिपोर्ट की व्याख्या नहीं कर सकता। कृपया इसके लिए किसी पंजीकृत डॉक्टर से परामर्श लें।\n\nमैं आपको विभाग खोजने, डॉक्टर की समय-सारिणी देखने या अपॉइंटमेंट अनुरोध भेजने में मदद कर सकता हूँ।`,
    mr: `मी आजाराचे निदान करणे, औषध सुचवणे, औषधाचा डोस किंवा पर्याय सांगणे किंवा वैद्यकीय अहवालांचे विश्लेषण करू शकत नाही. कृपया नोंदणीकृत डॉक्टरांचा सल्ला घ्या.\n\nमी तुम्हाला विभाग, डॉक्टरांच्या वेळा किंवा अपॉइंटमेंट विनंतीसाठी मदत करू शकतो.`,
  };
  return {
    reply: textByLocale[locale],
    mode: "demo",
    safetyFlag: "medical_refusal",
    suggestedLinks: [
      { label: "Book Appointment Enquiry", href: "/appointments" },
      { label: "Find a Doctor", href: "/doctors" },
      { label: "Talk to Reception", href: "/contact" },
    ],
    handoffRecommended: true,
  };
}

function groundedDemoReply(message: string, db: DatabaseSchema, locale: Locale): CareAiResult {
  const q = message.toLowerCase();

  // Check department match
  const matchedDept = db.departments.find(
    (d) =>
      d.isPublished &&
      (q.includes(d.name.toLowerCase()) ||
        q.includes(d.slug.replace(/-/g, " ")) ||
        (d.nameHi && q.includes(d.nameHi)) ||
        (d.nameMr && q.includes(d.nameMr)))
  );

  if (matchedDept) {
    const relatedDocs = db.doctors.filter(
      (doc) => doc.isPublished && doc.departmentSlug === matchedDept.slug
    );
    const docList = relatedDocs.length
      ? relatedDocs.map((d) => `${d.fullName} (${d.consultationHours})`).join("; ")
      : "Specialist schedule awaiting hospital confirmation.";
    return {
      reply: `**${matchedDept.name}** (${matchedDept.category}):\n${matchedDept.shortDescription}\n\n• **Visiting hours:** ${matchedDept.visitingHours}\n• **Extension:** ${matchedDept.contactExtension}\n• **Listed doctors:** ${docList}\n\n*(Please verify final schedules with reception.)*`,
      mode: "demo",
      safetyFlag: "none",
      suggestedLinks: [
        { label: `Open ${matchedDept.name}`, href: `/departments/${matchedDept.slug}` },
        { label: "Book Appointment Request", href: `/appointments?department=${matchedDept.slug}` },
      ],
      handoffRecommended: false,
    };
  }

  // Check doctor query
  if (q.includes("doctor") || q.includes("specialist") || q.includes("डॉक्टर")) {
    const list = db.doctors
      .filter((d) => d.isPublished)
      .slice(0, 4)
      .map((d) => `• ${d.fullName} — ${d.departmentName} (${d.consultationHours})`)
      .join("\n");
    return {
      reply: `Here are specialist profiles currently listed:\n${list}\n\nYou can search by name or filter by speciality on the Doctors page. *(Verify final credentials and schedules with reception.)*`,
      mode: "demo",
      safetyFlag: "none",
      suggestedLinks: [
        { label: "Open Doctors Directory", href: "/doctors" },
        { label: "Book Appointment", href: "/appointments" },
      ],
      handoffRecommended: false,
    };
  }

  // Check appointment query
  if (q.includes("book") || q.includes("appointment") || q.includes("slot") || q.includes("अपॉइंटमेंट")) {
    return {
      reply: `To request an appointment:\n1. Open the **Appointments** page.\n2. Choose your preferred department, doctor (optional), date, and time.\n3. Provide contact details and consent to contact (no diagnoses or reports).\n4. Receive a **reference number**.\n\n**Important:** Appointments remain **Pending Reception Review** until hospital reception contacts you to confirm.`,
      mode: "demo",
      safetyFlag: "none",
      suggestedLinks: [
        { label: "Book an Appointment", href: "/appointments" },
        { label: "Check Status by Reference", href: "/appointments#status-lookup" },
      ],
      handoffRecommended: false,
    };
  }

  // Check pharmacy query
  if (
    q.includes("pharmacy") ||
    q.includes("medicine") ||
    q.includes("stock") ||
    q.includes("qr") ||
    q.includes("ptr") ||
    q.includes("फ़ार्मेसी") ||
    q.includes("फार्मसी")
  ) {
    return {
      reply: `Our integrated **Pharmacy Discovery** page lets visitors search published medicines by name or active composition, filter categories, check last-reviewed stock status, and view Maharashtra State FDA disclosure fields (Form 20/21 drug licence, registered pharmacist, and PTR/PTC hospital pricing framework).\n\nNote: Online purchasing, prescription uploads, and dosage advice are intentionally not offered on this platform.`,
      mode: "demo",
      safetyFlag: "none",
      suggestedLinks: [
        { label: "Search Pharmacy Catalogue", href: "/pharmacy" },
        { label: "Printable Counter QR Poster", href: "/pharmacy#qr-poster" },
      ],
      handoffRecommended: false,
    };
  }

  // Check contact / hours / location
  if (
    q.includes("contact") ||
    q.includes("phone") ||
    q.includes("address") ||
    q.includes("location") ||
    q.includes("hours") ||
    q.includes("timing") ||
    q.includes("whatsapp") ||
    q.includes("संपर्क")
  ) {
    const emailLine = db.settings.email ? `\n• **Email:** ${db.settings.email}` : "";
    return {
      reply: `**${db.settings.hospitalName}**\n• **Address:** ${db.settings.address}, ${db.settings.cityState}\n• **Phone / WhatsApp:** ${db.settings.primaryPhone}\n• **Hours:** ${db.settings.openingHours}${emailLine}`,
      mode: "demo",
      safetyFlag: "none",
      suggestedLinks: [
        { label: "Open Contact & Map", href: "/contact" },
        { label: "Message on WhatsApp", href: `https://wa.me/${db.settings.whatsappNumber}` },
      ],
      handoffRecommended: true,
    };
  }

  // Match FAQ
  const faqHit = db.faqs.find(
    (f) =>
      f.isApproved &&
      f.question
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 4)
        .some((w) => q.includes(w))
  );
  if (faqHit) {
    const answer =
      locale === "hi" && faqHit.answerHi
        ? faqHit.answerHi
        : locale === "mr" && faqHit.answerMr
        ? faqHit.answerMr
        : faqHit.answer;
    return {
      reply: `**${faqHit.question}**\n${answer}\n\n*(Source: Approved FAQ)*`,
      mode: "demo",
      safetyFlag: "none",
      suggestedLinks: [{ label: "View All FAQs", href: "/#faq" }],
      handoffRecommended: false,
    };
  }

  // Default helpful navigation response
  const greeting =
    locale === "hi"
      ? "नमस्ते! मैं **XALVERIQ Care AI** हूँ।"
      : locale === "mr"
      ? "नमस्कार! मी **XALVERIQ Care AI** आहे."
      : "Hello! I'm **XALVERIQ Care AI**.";

  return {
    reply: `${greeting}\n\nI can help you explore **13 medical departments**, find **doctor consultation schedules**, request an **appointment**, check **pharmacy availability**, or share **hospital contact details**. I never diagnose or prescribe medicines.\n\nTry asking: *"Tell me about Cardiology"*, *"How do I book an appointment?"*, or *"Check Pharmacy availability"*.`,
    mode: "demo",
    safetyFlag: "none",
    suggestedLinks: [
      { label: "Explore Departments", href: "/departments" },
      { label: "Find a Doctor", href: "/doctors" },
      { label: "Book Appointment", href: "/appointments" },
      { label: "Pharmacy Catalogue", href: "/pharmacy" },
    ],
    handoffRecommended: false,
  };
}

export async function runCareAi(
  message: string,
  locale: Locale,
  db: DatabaseSchema
): Promise<CareAiResult> {
  // Always enforce hard-coded safety & prompt-injection guardrails BEFORE any LLM call
  const safety = classifySafety(message);
  if (safety === "security_refusal") return securityRefusalReply(locale);
  if (safety === "emergency") return emergencyReply(db, locale);
  if (safety === "medical_refusal") return medicalRefusalReply(db, locale);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return groundedDemoReply(message, db, locale);
  }

  try {
    const context = JSON.stringify({
      hospital: db.settings.hospitalName,
      phone: db.settings.primaryPhone,
      hours: db.settings.openingHours,
      address: `${db.settings.address}, ${db.settings.cityState}`,
      departments: db.departments
        .filter((d) => d.isPublished)
        .map((d) => ({
          name: d.name,
          slug: d.slug,
          hours: d.visitingHours,
          services: d.services.slice(0, 4),
        })),
      doctors: db.doctors
        .filter((d) => d.isPublished)
        .map((d) => ({
          name: d.fullName,
          department: d.departmentName,
          hours: d.consultationHours,
          demo: d.isDemoProfile,
        })),
      faqs: db.faqs.filter((f) => f.isApproved).map((f) => ({ q: f.question, a: f.answer })),
    });

    const systemInstruction = `You are XALVERIQ Care AI, a hospital navigation assistant. Answer strictly using ONLY the provided approved hospital JSON context. Language preference: ${locale}. NEVER diagnose, prescribe medicines, suggest dosages/substitutions, interpret medical reports, or claim appointments are confirmed before reception reviews them. Direct emergencies immediately to ${db.settings.emergencyPhone}/112. Be concise, calm, and honest about demo data.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            {
              role: "user",
              parts: [{ text: `Approved context:\n${context}\n\nVisitor question: ${message}` }],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 350 },
        }),
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      return groundedDemoReply(message, db, locale);
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) return groundedDemoReply(message, db, locale);

    return {
      reply: sanitizeAiOutput(text),
      mode: "live",
      safetyFlag: "none",
      suggestedLinks: [
        { label: "Book Appointment", href: "/appointments" },
        { label: "Hospital Contact", href: "/contact" },
      ],
      handoffRecommended: false,
    };
  } catch {
    return groundedDemoReply(message, db, locale);
  }
}
