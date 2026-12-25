import { z } from "zod";

const phoneRegex = /^[+]?[0-9\s\-()]{10,16}$/;

export const appointmentCreateSchema = z.object({
  patientName: z
    .string()
    .trim()
    .min(2, "Please enter the patient's full name (at least 2 characters).")
    .max(120),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid 10-digit contact or WhatsApp number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  departmentSlug: z.string().trim().min(1, "Please select a preferred department."),
  doctorSlug: z.string().trim().optional().or(z.literal("")),
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid appointment date."),
  preferredTime: z.string().trim().min(2, "Please select a preferred time slot.").max(40),
  branchName: z.string().trim().min(2).max(120).optional(),
  reasonNonSensitive: z
    .string()
    .trim()
    .max(300, "Please keep the visit note under 300 characters.")
    .optional()
    .or(z.literal("")),
  consentContact: z.literal(true, {
    errorMap: () => ({
      message: "Consent to contact is required so reception can respond to your request.",
    }),
  }),
  consentMarketing: z.boolean().optional().default(false),
  website: z.string().max(0).optional(), // Honeypot spam trap
});

export const appointmentStatusUpdateSchema = z.object({
  status: z.enum([
    "pending_review",
    "contacted",
    "confirmed",
    "reschedule_requested",
    "cancelled",
    "completed",
  ]),
  staffNotes: z.string().trim().max(500).optional(),
});

export const enquiryCreateSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid 10-digit phone number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().min(2, "Please select or enter a subject.").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please provide a brief enquiry (at least 10 characters).")
    .max(1000),
  consentContact: z.literal(true, {
    errorMap: () => ({ message: "Please confirm consent so our desk can reply." }),
  }),
  website: z.string().max(0).optional(), // Honeypot spam trap
});

export const appointmentLookupSchema = z.object({
  referenceNumber: z.string().trim().min(6).max(32),
  phoneLast4: z.string().trim().regex(/^\d{4}$/, "Enter the last 4 digits of your phone."),
  action: z.enum(["lookup", "cancel", "reschedule"]).default("lookup"),
  newPreferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  newPreferredTime: z.string().max(40).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password is required.").max(128),
});

export const doctorUpsertSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().trim().min(2).max(120),
  departmentSlug: z.string().trim().min(1),
  speciality: z.string().trim().min(2).max(120),
  qualifications: z.string().trim().min(2).max(200),
  registrationNumber: z.string().trim().max(80).default("Pending Approval"),
  experienceYears: z.number().int().min(0).max(70).nullable().default(null),
  experienceVerified: z.boolean().default(false),
  bio: z.string().trim().min(10).max(800),
  languages: z.array(z.string().trim().min(1).max(40)).min(1).max(10).default(["English"]),
  consultationHours: z.string().trim().min(2).max(120),
  availableDays: z.array(z.string().max(12)).min(1).max(7).default(["Mon", "Tue", "Wed", "Thu", "Fri"]),
  consultationFeeInr: z.number().min(0).max(100000).nullable().default(null),
  feeApproved: z.boolean().default(false),
  photoUrl: z.string().trim().default("/images/doctors/doctor-arjun.webp"),
  isDemoProfile: z.boolean().default(true),
  isPublished: z.boolean().default(true),
});

export const doctorVerificationSchema = z
  .object({
    doctorId: z.string().trim().min(2).max(80),
    verificationStatus: z.enum(["pending", "verified", "rejected"]),
    approvedCredentials: z.string().trim().max(240).optional().or(z.literal("")),
    registrationNumber: z.string().trim().max(80).optional().or(z.literal("")),
    notes: z.string().trim().max(400).optional().or(z.literal("")),
  })
  .superRefine((val, ctx) => {
    if (val.verificationStatus === "verified") {
      if (!val.approvedCredentials || val.approvedCredentials.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["approvedCredentials"],
          message: "Approved credentials are required before marking a doctor verified.",
        });
      }
      if (!val.registrationNumber || val.registrationNumber.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["registrationNumber"],
          message: "A verified registration number is required before marking a doctor verified.",
        });
      }
    }
  });

export const departmentUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(100),
  nameHi: z.string().trim().max(100).default(""),
  nameMr: z.string().trim().max(100).default(""),
  category: z.enum([
    "Cardiac & Neuro",
    "Surgical & Ortho",
    "Family & Women",
    "Speciality Care",
    "Diagnostics & Emergency",
  ]),
  shortDescription: z.string().trim().min(10).max(240),
  description: z.string().trim().min(10).max(1200),
  services: z.array(z.string().trim().min(1).max(120)).max(25).default([]),
  visitingHours: z.string().trim().max(160).default("Confirm with reception"),
  contactExtension: z.string().trim().max(40).default("Reception"),
  imageUrl: z.string().trim().default("/images/hospital-exterior.jpg"),
  iconName: z.string().trim().default("Stethoscope"),
  isVerifiedLive: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const medicineUpsertSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  dosageForm: z.string().trim().min(2).max(60),
  composition: z.string().trim().min(2).max(200),
  strength: z.string().trim().min(1).max(60),
  category: z.string().trim().min(2).max(80),
  manufacturer: z.string().trim().min(2).max(120),
  packSize: z.string().trim().min(1).max(60),
  stockStatus: z.enum(["available", "low_stock", "out_of_stock", "confirm_at_counter"]),
  mrpInr: z.number().min(0).max(500000).nullable().default(null),
  ptrInr: z.number().min(0).max(500000).nullable().default(null),
  ptcInr: z.number().min(0).max(500000).nullable().default(null),
  priceEffectiveDate: z.string().trim().default("2026-12-01"),
  priceApproved: z.boolean().default(false),
  requiresPrescriptionNote: z.boolean().default(false),
  rackLabel: z.string().trim().max(60).default(""),
});

export const faqUpsertSchema = z.object({
  id: z.string().optional(),
  category: z.string().trim().min(2).max(60),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(1000),
  questionHi: z.string().trim().max(300).default(""),
  answerHi: z.string().trim().max(1000).default(""),
  questionMr: z.string().trim().max(300).default(""),
  answerMr: z.string().trim().max(1000).default(""),
  isApproved: z.boolean().default(true),
});

export const rateUpsertSchema = z.object({
  serviceName: z.string().trim().min(2).max(160),
  departmentSlug: z.string().trim().min(1).max(60),
  amountInr: z.number().min(0).max(1000000),
  unitBasis: z.string().trim().min(2).max(60).default("per visit"),
  status: z.enum(["draft", "approved", "superseded"]).default("draft"),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const settingsUpdateSchema = z.object({
  hospitalName: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(240),
  primaryPhone: z.string().trim().min(7).max(30),
  emergencyPhone: z.string().trim().min(3).max(30),
  whatsappNumber: z.string().trim().min(7).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().min(5).max(240),
  cityState: z.string().trim().min(2).max(120),
  openingHours: z.string().trim().min(2).max(180),
  pharmacyLicenceNumber: z.string().trim().max(120),
  pharmacyLicenceType: z.string().trim().max(160),
  pharmacyLicenceHolder: z.string().trim().max(160),
  pharmacistName: z.string().trim().max(160),
  pharmacistRegistration: z.string().trim().max(120),
  pharmacistQualification: z.string().trim().max(120),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(1).max(600),
  locale: z.enum(["en", "hi", "mr"]).default("en"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(600),
      })
    )
    .max(10)
    .optional()
    .default([]),
});
