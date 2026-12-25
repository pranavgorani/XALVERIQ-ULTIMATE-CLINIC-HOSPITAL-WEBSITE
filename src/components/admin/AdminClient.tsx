"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  FileText,
  HelpCircle,
  Loader2,
  LogOut,
  Mail,
  Pill,
  Plus,
  Settings,
  Shield,
  Stethoscope,
  Trash2,
  Users,
} from "lucide-react";
import { XalveriqLogo } from "@/components/brand/XalveriqLogo";
import { DoctorVerifiedBadge } from "@/components/doctors/DoctorVerifiedBadge";
import { getDoctorVerificationLabel, isDoctorVerified } from "@/lib/doctor-verification";
import type {
  Appointment,
  AppointmentStatus,
  AuditLog,
  Department,
  Doctor,
  DoctorVerificationStatus,
  Enquiry,
  FaqItem,
  HospitalSettings,
  PharmacyMedicine,
  ServiceRate,
} from "@/lib/types";

interface AdminOverview {
  user: {
    email: string;
    fullName: string;
    role: string;
    permissions: string[];
  };
  metrics: {
    totalAppointments: number | null;
    pendingAppointments: number | null;
    newEnquiries: number | null;
    publishedDoctors: number;
    publishedDepartments: number;
    medicinesCount: number;
    aiMode: "live" | "demo";
  };
  appointments: Appointment[];
  enquiries: Enquiry[];
  doctors: Doctor[];
  departments: Department[];
  medicines: PharmacyMedicine[];
  serviceRates: ServiceRate[];
  faqs: FaqItem[];
  settings: HospitalSettings | null;
  auditLogs: AuditLog[];
}

type TabId =
  | "overview"
  | "appointments"
  | "enquiries"
  | "doctors"
  | "departments"
  | "pharmacy"
  | "rates"
  | "faqs"
  | "settings"
  | "audit";

export function AdminClient({
  isDemoMode,
  demoHint,
  initialAuthenticated = false,
}: {
  isDemoMode: boolean;
  demoHint: { accounts: string[]; note: string } | null;
  initialAuthenticated?: boolean;
}) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(initialAuthenticated);
  const [tab, setTab] = useState<TabId>("overview");
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Quick-add forms state
  const [newDocName, setNewDocName] = useState("");
  const [newDocDept, setNewDocDept] = useState("cardiology");
  const [newDocSpec, setNewDocSpec] = useState("");
  const [verifyingDocId, setVerifyingDocId] = useState<string | null>(null);
  const [verifyCreds, setVerifyCreds] = useState("");
  const [verifyRegNo, setVerifyRegNo] = useState("");
  const [verifyNotes, setVerifyNotes] = useState("");
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [newMedName, setNewMedName] = useState("");
  const [newMedComp, setNewMedComp] = useState("");
  const [newMedStatus, setNewMedStatus] = useState<PharmacyMedicine["stockStatus"]>("available");
  const [newRateName, setNewRateName] = useState("");
  const [newRateAmount, setNewRateAmount] = useState("500");
  const [newRateStatus, setNewRateStatus] = useState<"draft" | "approved">("draft");
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");
  const [settingsDraft, setSettingsDraft] = useState<HospitalSettings | null>(null);

  const notify = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setData(null);
        return;
      }
      if (!res.ok) return;
      const json = (await res.json()) as AdminOverview;
      setData(json);
      if (json.settings) setSettingsDraft(json.settings);
    } catch {
      setData(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    if (initialAuthenticated) {
      loadOverview();
    }
  }, [initialAuthenticated, loadOverview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Sign-in failed.");
        return;
      }
      await loadOverview();
      notify("ok", `Signed in as ${json.user.fullName}`);
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
    setEmail("");
    setPassword("");
    setTab("overview");
  };

  const updateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify("ok", `Appointment updated to ${status.replace(/_/g, " ")}.`);
      loadOverview();
    } else {
      const d = await res.json();
      notify("err", d.error || "Update failed.");
    }
  };

  const addDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/doctors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: newDocName,
        departmentSlug: newDocDept,
        speciality: newDocSpec || "Specialist Consultant",
        qualifications: "Pending hospital verification",
        bio: "Added via Xalveriq Admin Dashboard. Update verified credentials before publishing publicly.",
        consultationHours: "10:00 AM – 04:00 PM",
        isDemoProfile: true,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setNewDocName("");
      setNewDocSpec("");
      notify("ok", "Doctor profile created.");
      loadOverview();
    } else {
      const d = await res.json();
      notify("err", d.error || "Failed to add doctor.");
    }
  };

  const deleteDoctor = async (id: string) => {
    const res = await fetch(`/api/admin/doctors?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("ok", "Doctor removed.");
      loadOverview();
    } else {
      notify("err", "Delete failed.");
    }
  };

  const updateDoctorVerification = async (
    doctorId: string,
    verificationStatus: DoctorVerificationStatus,
    payload?: { approvedCredentials?: string; registrationNumber?: string; notes?: string }
  ) => {
    setVerifyBusy(true);
    try {
      const res = await fetch("/api/admin/doctors/verify", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          verificationStatus,
          approvedCredentials: payload?.approvedCredentials ?? "",
          registrationNumber: payload?.registrationNumber ?? "",
          notes: payload?.notes ?? "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("err", json.error || "Could not update verification status.");
        return;
      }
      setVerifyingDocId(null);
      setVerifyCreds("");
      setVerifyRegNo("");
      setVerifyNotes("");
      notify("ok", `Doctor verification set to ${verificationStatus}. Audit log recorded.`);
      loadOverview();
    } catch {
      notify("err", "Network error while updating verification status.");
    } finally {
      setVerifyBusy(false);
    }
  };

  const addMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/medicines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newMedName,
        dosageForm: "Tablet",
        composition: newMedComp,
        strength: "Standard",
        category: "General Care",
        manufacturer: "Configured Entry",
        packSize: "10 units",
        stockStatus: newMedStatus,
        priceApproved: false,
      }),
    });
    if (res.ok) {
      setNewMedName("");
      setNewMedComp("");
      notify("ok", "Medicine added & stock timestamp updated.");
      loadOverview();
    } else {
      const d = await res.json();
      notify("err", d.error || "Failed to add medicine.");
    }
  };

  const deleteMedicine = async (id: string) => {
    const res = await fetch(`/api/admin/medicines?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("ok", "Medicine deleted.");
      loadOverview();
    }
  };

  const addRate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/rates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceName: newRateName,
        departmentSlug: "general-medicine",
        amountInr: Number(newRateAmount) || 0,
        unitBasis: "per visit",
        status: newRateStatus,
        effectiveFrom: new Date().toISOString().slice(0, 10),
      }),
    });
    if (res.ok) {
      setNewRateName("");
      notify("ok", "New rate version recorded.");
      loadOverview();
    } else {
      const d = await res.json();
      notify("err", d.error || "Could not create rate version.");
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "General",
        question: newFaqQ,
        answer: newFaqA,
        isApproved: true,
      }),
    });
    if (res.ok) {
      setNewFaqQ("");
      setNewFaqA("");
      notify("ok", "FAQ added.");
      loadOverview();
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hospitalName: settingsDraft.hospitalName,
        tagline: settingsDraft.tagline,
        primaryPhone: settingsDraft.primaryPhone,
        emergencyPhone: settingsDraft.emergencyPhone,
        whatsappNumber: settingsDraft.whatsappNumber,
        email: settingsDraft.email,
        address: settingsDraft.address,
        cityState: settingsDraft.cityState,
        openingHours: settingsDraft.openingHours,
        pharmacyLicenceNumber: settingsDraft.pharmacyLicenceNumber,
        pharmacyLicenceType: settingsDraft.pharmacyLicenceType,
        pharmacyLicenceHolder: settingsDraft.pharmacyLicenceHolder,
        pharmacistName: settingsDraft.pharmacistName,
        pharmacistRegistration: settingsDraft.pharmacistRegistration,
        pharmacistQualification: settingsDraft.pharmacistQualification,
      }),
    });
    if (res.ok) {
      notify("ok", "Hospital settings & disclosures saved.");
      loadOverview();
    } else {
      const d = await res.json();
      notify("err", d.error || "Could not save settings.");
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center pt-20">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  // LOGIN SCREEN
  if (!data) {
    return (
      <div className="pt-28 pb-20 min-h-[85vh] bg-medical-grey flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <XalveriqLogo variant="dark" showSubtitle size="lg" />
            </div>
            <h1 className="text-2xl font-display font-bold text-navy-900 pt-2">
              Hospital Admin Portal
            </h1>
            <p className="text-xs text-slate-600">
              Server-enforced RBAC with HttpOnly signed session cookies &amp; audit logging.
            </p>
          </div>

          {loginError && (
            <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-navy-900 mb-1">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@xalveriq-demo.local"
                className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cyan-500 outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-navy-900 mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl bg-medical-grey border border-slate-300 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cyan-500 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full rounded-full bg-navy-900 hover:bg-teal-700 text-white py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loginBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4 text-cyan-300" />}
              Sign In Securely
            </button>
          </form>

          {isDemoMode && demoHint && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-[11px] text-amber-950 space-y-1.5">
              <p className="font-bold">Local Preview Accounts:</p>
              {demoHint.accounts.map((acc) => (
                <p key={acc} className="font-mono">{acc}</p>
              ))}
              <p className="text-amber-800 pt-1">{demoHint.note}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const can = (perm: string) => data.user.permissions.includes(perm);

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; show: boolean }[] = [
    { id: "overview", label: "Overview", icon: Activity, show: true },
    { id: "appointments", label: "Appointments", icon: CalendarCheck, show: can("appointments") },
    { id: "enquiries", label: "Enquiries", icon: Mail, show: can("enquiries") },
    { id: "doctors", label: "Doctors", icon: Users, show: can("doctors") },
    { id: "departments", label: "Departments", icon: Stethoscope, show: can("departments") },
    { id: "pharmacy", label: "Pharmacy", icon: Pill, show: can("pharmacy") },
    { id: "rates", label: "Rate Versions", icon: ClipboardList, show: can("rates") },
    { id: "faqs", label: "FAQs", icon: HelpCircle, show: can("faqs") },
    { id: "settings", label: "Settings", icon: Settings, show: can("settings") },
    { id: "audit", label: "Audit Logs", icon: FileText, show: can("audit") },
  ];

  return (
    <div className="pt-20 min-h-screen bg-medical-grey">
      {/* Admin Top Bar */}
      <div className="bg-navy-900 text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-cyan-300 font-semibold uppercase tracking-wider">
              XALVERIQ Admin Console · {data.user.role.replace(/_/g, " ")}
            </p>
            <h1 className="text-xl font-display font-bold">{data.user.fullName}</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-5 z-50 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-xl flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-600 text-white"
              : "bg-rose-600 text-white"
          }`}
        >
          {toast.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 space-y-1.5">
          <div className="rounded-3xl bg-white border border-slate-200 p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems
              .filter((n) => n.show)
              .map((n) => {
                const Icon = n.icon;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setTab(n.id)}
                    className={`shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-colors text-left ${
                      tab === n.id
                        ? "bg-navy-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${tab === n.id ? "text-cyan-300" : "text-slate-500"}`} />
                    <span>{n.label}</span>
                  </button>
                );
              })}
          </div>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9 space-y-6">
          {tab === "overview" && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {data.metrics.pendingAppointments !== null && (
                <div className="rounded-3xl bg-white border border-slate-200 p-5">
                  <p className="text-xs text-slate-500">Pending Requests</p>
                  <p className="text-3xl font-display font-bold text-amber-600 mt-1">
                    {data.metrics.pendingAppointments}
                  </p>
                </div>
              )}
              {data.metrics.totalAppointments !== null && (
                <div className="rounded-3xl bg-white border border-slate-200 p-5">
                  <p className="text-xs text-slate-500">Total Appointments</p>
                  <p className="text-3xl font-display font-bold text-navy-900 mt-1">
                    {data.metrics.totalAppointments}
                  </p>
                </div>
              )}
              {data.metrics.newEnquiries !== null && (
                <div className="rounded-3xl bg-white border border-slate-200 p-5">
                  <p className="text-xs text-slate-500">New Enquiries</p>
                  <p className="text-3xl font-display font-bold text-cyan-600 mt-1">
                    {data.metrics.newEnquiries}
                  </p>
                </div>
              )}
              <div className="rounded-3xl bg-white border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Published Departments</p>
                <p className="text-3xl font-display font-bold text-navy-900 mt-1">
                  {data.metrics.publishedDepartments}
                </p>
              </div>
              <div className="rounded-3xl bg-white border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Doctors Listed</p>
                <p className="text-3xl font-display font-bold text-navy-900 mt-1">
                  {data.metrics.publishedDoctors}
                </p>
              </div>
              <div className="rounded-3xl bg-white border border-slate-200 p-5">
                <p className="text-xs text-slate-500">Care AI Mode</p>
                <p className="text-lg font-display font-bold text-teal-700 mt-2 uppercase">
                  {data.metrics.aiMode === "live" ? "Live LLM" : "Guided Mode"}
                </p>
              </div>
            </div>
          )}

          {tab === "appointments" && (
            <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="font-display font-bold text-lg text-navy-900">
                  Appointment Requests ({data.appointments.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-medical-grey border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Patient</th>
                      <th className="py-3 px-4">Department / Slot</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.appointments.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3 px-4 font-mono font-bold text-navy-900">
                          {a.referenceNumber}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-navy-900">{a.patientName}</p>
                          <p className="text-slate-500">{a.phone}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold">{a.departmentName}</p>
                          <p className="text-slate-500">
                            {a.preferredDate} · {a.preferredTime}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Status for ${a.referenceNumber}`}
                            value={a.status}
                            onChange={(e) =>
                              updateAppointmentStatus(a.id, e.target.value as AppointmentStatus)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <option value="pending_review">Pending Review</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="reschedule_requested">Reschedule Requested</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "enquiries" && (
            <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
              <h2 className="font-display font-bold text-lg text-navy-900">
                General Enquiries ({data.enquiries.length})
              </h2>
              {data.enquiries.map((eq) => (
                <div key={eq.id} className="rounded-2xl bg-medical-grey border border-slate-200 p-4 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-navy-900">
                    <span>{eq.fullName} · {eq.phone}</span>
                    <span className="font-mono text-teal-700">{eq.referenceNumber}</span>
                  </div>
                  <p className="font-semibold text-slate-700">{eq.subject}</p>
                  <p className="text-slate-600">{eq.message}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "doctors" && (
            <div className="space-y-5">
              <form onSubmit={addDoctor} className="rounded-3xl bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Doctor Name</label>
                  <input required value={newDocName} onChange={(e) => setNewDocName(e.target.value)} placeholder="Dr. Full Name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Department</label>
                  <select value={newDocDept} onChange={(e) => setNewDocDept(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs">
                    {data.departments.map((d) => (
                      <option key={d.slug} value={d.slug}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Speciality</label>
                  <input value={newDocSpec} onChange={(e) => setNewDocSpec(e.target.value)} placeholder="Consultant" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <button type="submit" className="rounded-xl bg-navy-900 hover:bg-teal-700 text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Add Doctor
                </button>
              </form>

              <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
                {data.doctors.map((d) => {
                  const canVerify = data.user.permissions.includes("doctors:verify");
                  const verified = isDoctorVerified(d);
                  const statusLabel = getDoctorVerificationLabel(d);
                  const isOpen = verifyingDocId === d.id;

                  return (
                    <div key={d.id} className="rounded-2xl bg-medical-grey border border-slate-200/80 px-4 py-3 text-xs space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-navy-900 flex items-center gap-1.5 flex-wrap">
                            <span>{d.fullName}</span>
                            {verified && <DoctorVerifiedBadge size="sm" tooltip="Hospital Verified" />}
                            <span
                              className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                verified
                                  ? "bg-blue-100 text-blue-800"
                                  : d.verificationStatus === "rejected"
                                    ? "bg-rose-100 text-rose-800"
                                    : d.isDemoProfile
                                      ? "bg-slate-200 text-slate-700"
                                      : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </p>
                          <p className="text-slate-500 mt-0.5">
                            {d.departmentName} · {d.consultationHours}
                            {d.verifiedBy && d.verifiedAt
                              ? ` · Updated by ${d.verifiedBy} (${new Date(d.verifiedAt).toLocaleDateString("en-IN")})`
                              : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {canVerify && (
                            <>
                              {!verified && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVerifyingDocId(isOpen ? null : d.id);
                                    setVerifyCreds(d.approvedCredentials || "");
                                    setVerifyRegNo(
                                      d.registrationNumber && d.registrationNumber !== "Pending Approval"
                                        ? d.registrationNumber
                                        : ""
                                    );
                                    setVerifyNotes("");
                                  }}
                                  className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 text-[11px] font-bold transition-colors"
                                >
                                  Verify Doctor
                                </button>
                              )}
                              {d.verificationStatus !== "pending" && (
                                <button
                                  type="button"
                                  disabled={verifyBusy}
                                  onClick={() => updateDoctorVerification(d.id, "pending")}
                                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 text-[11px] font-semibold"
                                >
                                  Set Pending
                                </button>
                              )}
                              {d.verificationStatus !== "rejected" && (
                                <button
                                  type="button"
                                  disabled={verifyBusy}
                                  onClick={() => updateDoctorVerification(d.id, "rejected")}
                                  className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1.5 text-[11px] font-semibold"
                                >
                                  Reject
                                </button>
                              )}
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteDoctor(d.id)}
                            aria-label={`Delete ${d.fullName}`}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {canVerify && isOpen && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            updateDoctorVerification(d.id, "verified", {
                              approvedCredentials: verifyCreds,
                              registrationNumber: verifyRegNo,
                              notes: verifyNotes,
                            });
                          }}
                          className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200"
                        >
                          <input
                            required
                            value={verifyCreds}
                            onChange={(e) => setVerifyCreds(e.target.value)}
                            placeholder="Approved credentials (e.g. MBBS, MD)"
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            required
                            value={verifyRegNo}
                            onChange={(e) => setVerifyRegNo(e.target.value)}
                            placeholder="Verified Reg. No."
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <input
                            value={verifyNotes}
                            onChange={(e) => setVerifyNotes(e.target.value)}
                            placeholder="Verification note (optional)"
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="submit"
                            disabled={verifyBusy}
                            className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                          >
                            {verifyBusy ? "Saving..." : "Confirm Verified"}
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "departments" && (
            <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-2.5">
              <h2 className="font-display font-bold text-lg text-navy-900 mb-3">
                Configured Departments ({data.departments.length})
              </h2>
              {data.departments.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-medical-grey px-4 py-3 text-xs">
                  <div>
                    <p className="font-bold text-navy-900">{d.name} <span className="text-slate-400 font-normal">({d.slug})</span></p>
                    <p className="text-slate-500">{d.category} · {d.visitingHours}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full font-semibold ${d.isVerifiedLive ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {d.isVerifiedLive ? "Verified Live" : "Pending Verification"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === "pharmacy" && (
            <div className="space-y-5">
              <form onSubmit={addMedicine} className="rounded-3xl bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Medicine Name</label>
                  <input required value={newMedName} onChange={(e) => setNewMedName(e.target.value)} placeholder="Sample Tablet" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Composition</label>
                  <input required value={newMedComp} onChange={(e) => setNewMedComp(e.target.value)} placeholder="Active salt" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Stock Status</label>
                  <select value={newMedStatus} onChange={(e) => setNewMedStatus(e.target.value as PharmacyMedicine["stockStatus"])} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs">
                    <option value="available">Available</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="confirm_at_counter">Confirm at Counter</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
                <button type="submit" className="rounded-xl bg-teal-700 hover:bg-teal-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
              </form>
              <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-2">
                {data.medicines.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-xl bg-medical-grey px-4 py-3 text-xs">
                    <div>
                      <p className="font-bold text-navy-900">{m.name}</p>
                      <p className="text-slate-500">{m.composition} · {m.stockStatus.replace(/_/g, " ")}</p>
                    </div>
                    <button type="button" onClick={() => deleteMedicine(m.id)} aria-label={`Delete ${m.name}`} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "rates" && (
            <div className="space-y-5">
              <form onSubmit={addRate} className="rounded-3xl bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Service Name</label>
                  <input required value={newRateName} onChange={(e) => setNewRateName(e.target.value)} placeholder="OPD Fee" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Amount (₹)</label>
                  <input required type="number" min="0" value={newRateAmount} onChange={(e) => setNewRateAmount(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">Approval Status</label>
                  <select value={newRateStatus} onChange={(e) => setNewRateStatus(e.target.value as "draft" | "approved")} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs">
                    <option value="draft">Draft</option>
                    <option value="approved">Approved</option>
                  </select>
                </div>
                <button type="submit" className="rounded-xl bg-navy-900 text-white px-4 py-2 text-xs font-bold">
                  Create Version
                </button>
              </form>
              <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-2">
                {data.serviceRates.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-xl bg-medical-grey px-4 py-3 text-xs">
                    <div>
                      <p className="font-bold text-navy-900">{r.serviceName} <span className="font-mono text-teal-700">v{r.versionNumber}</span></p>
                      <p className="text-slate-500">₹{r.amountInr} {r.unitBasis} · Effective {r.effectiveFrom} · {r.approvedBy}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold ${r.status === "approved" ? "bg-emerald-100 text-emerald-800" : r.status === "superseded" ? "bg-slate-200 text-slate-600" : "bg-amber-100 text-amber-800"}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "faqs" && (
            <div className="space-y-5">
              <form onSubmit={addFaq} className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
                <input required value={newFaqQ} onChange={(e) => setNewFaqQ(e.target.value)} placeholder="Approved question..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                <textarea required value={newFaqA} onChange={(e) => setNewFaqA(e.target.value)} placeholder="Approved answer..." rows={2} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                <button type="submit" className="rounded-xl bg-navy-900 text-white px-4 py-2 text-xs font-bold">Add Approved FAQ</button>
              </form>
              <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-2">
                {data.faqs.map((f) => (
                  <div key={f.id} className="rounded-xl bg-medical-grey px-4 py-3 text-xs space-y-1">
                    <p className="font-bold text-navy-900">{f.question}</p>
                    <p className="text-slate-600">{f.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "settings" && settingsDraft && (
            <form onSubmit={saveSettings} className="rounded-3xl bg-white border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <h2 className="sm:col-span-2 font-display font-bold text-lg text-navy-900">
                Hospital Details &amp; Pharmacy Disclosures
              </h2>
              {[
                ["hospitalName", "Hospital Name"],
                ["primaryPhone", "Primary Phone"],
                ["emergencyPhone", "Emergency Phone"],
                ["whatsappNumber", "WhatsApp Number (digits)"],
                ["email", "Contact Email"],
                ["address", "Address"],
                ["cityState", "City / State / PIN"],
                ["openingHours", "Opening Hours"],
                ["pharmacyLicenceNumber", "Pharmacy Drug Licence No."],
                ["pharmacistName", "Registered Pharmacist Name"],
                ["pharmacistRegistration", "State Council Registration"],
                ["pharmacistQualification", "Pharmacist Qualification"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block font-semibold text-slate-700 mb-1">{label}</label>
                  <input
                    value={String(settingsDraft[key as keyof HospitalSettings] || "")}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, [key]: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <button type="submit" className="rounded-full bg-navy-900 hover:bg-teal-700 text-white px-6 py-2.5 text-xs font-bold">
                  Save Settings
                </button>
              </div>
            </form>
          )}

          {tab === "audit" && (
            <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-2">
              <h2 className="font-display font-bold text-lg text-navy-900 mb-3">
                Audit Log ({data.auditLogs.length})
              </h2>
              {data.auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl bg-medical-grey px-4 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="font-mono font-bold text-teal-700">{log.action}</span>{" "}
                    <span className="text-slate-700">— {log.summary}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {log.actorEmail} ({log.actorRole})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
