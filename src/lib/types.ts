export type Locale = "en" | "hi" | "mr";

export type UserRole =
  | "super_admin"
  | "hospital_admin"
  | "receptionist"
  | "content_editor"
  | "department_manager"
  | "rate_approver";

export type AppointmentStatus =
  | "pending_review"
  | "contacted"
  | "confirmed"
  | "reschedule_requested"
  | "cancelled"
  | "completed";

export type StockStatus =
  | "available"
  | "low_stock"
  | "out_of_stock"
  | "confirm_at_counter";

export interface Branch {
  id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  emergencyPhone: string;
  whatsapp: string;
  email: string;
  mapsUrl: string;
  openingHours: string;
  isActive: boolean;
}

export interface HospitalSettings {
  hospitalName: string;
  tagline: string;
  isDemoData: boolean;
  primaryPhone: string;
  emergencyPhone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  cityState: string;
  openingHours: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  pharmacyLicenceNumber: string;
  pharmacyLicenceType: string;
  pharmacyLicenceHolder: string;
  pharmacistName: string;
  pharmacistRegistration: string;
  pharmacistQualification: string;
  stockLastReviewedAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  nameMr: string;
  category: "Cardiac & Neuro" | "Surgical & Ortho" | "Family & Women" | "Speciality Care" | "Diagnostics & Emergency";
  shortDescription: string;
  description: string;
  services: string[];
  visitingHours: string;
  contactExtension: string;
  imageUrl: string;
  iconName: string;
  bodyRegion?: "head" | "chest" | "abdomen" | "joints" | "skin" | "eyes" | "dental" | "ent" | "general";
  isVerifiedLive: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export type DoctorVerificationStatus = "pending" | "verified" | "rejected";

export interface Doctor {
  id: string;
  slug: string;
  fullName: string;
  departmentSlug: string;
  departmentName: string;
  speciality: string;
  qualifications: string;
  registrationNumber: string;
  registrationVerified: boolean;
  verificationStatus: DoctorVerificationStatus;
  verifiedBy: string | null;
  verifiedAt: string | null;
  approvedCredentials: string | null;
  experienceYears: number | null;
  experienceVerified: boolean;
  bio: string;
  languages: string[];
  consultationHours: string;
  availableDays: string[];
  consultationFeeInr: number | null;
  feeApproved: boolean;
  photoUrl: string;
  isDemoProfile: boolean;
  isPublished: boolean;
}

export interface Facility {
  id: string;
  slug: string;
  title: string;
  category: "Critical Care" | "Diagnostics" | "Inpatient" | "Support";
  summary: string;
  highlights: string[];
  floorZone: string;
  imageUrl: string;
  availabilityLabel: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface PharmacyMedicine {
  id: string;
  name: string;
  dosageForm: string;
  composition: string;
  strength: string;
  category: string;
  manufacturer: string;
  packSize: string;
  stockStatus: StockStatus;
  mrpInr: number | null;
  ptrInr: number | null;
  ptcInr: number | null;
  priceEffectiveDate: string;
  priceApproved: boolean;
  requiresPrescriptionNote: boolean;
  rackLabel: string;
  updatedAt: string;
}

export interface ServiceRate {
  id: string;
  serviceName: string;
  departmentSlug: string;
  versionNumber: number;
  amountInr: number;
  unitBasis: string;
  status: "draft" | "approved" | "superseded";
  effectiveFrom: string;
  approvedBy: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  referenceNumber: string;
  idempotencyKey: string;
  patientName: string;
  phone: string;
  email: string;
  departmentSlug: string;
  departmentName: string;
  doctorSlug: string;
  doctorName: string;
  preferredDate: string;
  preferredTime: string;
  branchName: string;
  reasonNonSensitive: string;
  consentContact: boolean;
  consentMarketing: boolean;
  status: AppointmentStatus;
  staffNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  referenceNumber: string;
  idempotencyKey: string;
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  consentContact: boolean;
  status: "new" | "in_progress" | "resolved";
  createdAt: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  questionHi: string;
  answerHi: string;
  questionMr: string;
  answerMr: string;
  isApproved: boolean;
  sortOrder: number;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface DatabaseSchema {
  settings: HospitalSettings;
  branches: Branch[];
  departments: Department[];
  doctors: Doctor[];
  facilities: Facility[];
  medicines: PharmacyMedicine[];
  serviceRates: ServiceRate[];
  appointments: Appointment[];
  enquiries: Enquiry[];
  faqs: FaqItem[];
  adminUsers: AdminUserRecord[];
  auditLogs: AuditLog[];
}

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  exp: number;
}
