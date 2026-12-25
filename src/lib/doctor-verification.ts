import type { Doctor, DoctorVerificationStatus } from "./types";

/**
 * Defense-in-depth verification gate.
 * A doctor profile may ONLY display the Hospital Verified blue tick when:
 *   1. An authorized hospital admin explicitly set verificationStatus === "verified",
 *   2. registrationVerified === true (approved registration number recorded), AND
 *   3. The profile is NOT flagged as an illustrative sample/demo profile.
 */
export function isDoctorVerified(
  doctor: Pick<Doctor, "verificationStatus" | "registrationVerified" | "isDemoProfile">
): boolean {
  return (
    doctor.verificationStatus === "verified" &&
    doctor.registrationVerified === true &&
    !doctor.isDemoProfile
  );
}

/**
 * Normalizes legacy or partially populated doctor records so verification
 * state is always well-defined and fails closed to "pending".
 */
export function normalizeDoctorVerification(doctor: Doctor): Doctor {
  const status: DoctorVerificationStatus =
    doctor.verificationStatus === "verified" ||
    doctor.verificationStatus === "rejected" ||
    doctor.verificationStatus === "pending"
      ? doctor.verificationStatus
      : "pending";

  const verified =
    status === "verified" && doctor.registrationVerified === true && !doctor.isDemoProfile;

  return {
    ...doctor,
    verificationStatus: verified ? "verified" : status === "rejected" ? "rejected" : "pending",
    registrationVerified: verified,
    verifiedBy: doctor.verifiedBy ?? null,
    verifiedAt: doctor.verifiedAt ?? null,
    approvedCredentials: doctor.approvedCredentials ?? null,
  };
}

/**
 * Returns the canonical English status label for a doctor profile.
 */
export function getDoctorVerificationLabel(
  doctor: Pick<Doctor, "verificationStatus" | "registrationVerified" | "isDemoProfile">
): "Verified Doctor" | "Sample Profile" | "Verification Rejected" | "Verification Pending" {
  if (isDoctorVerified(doctor)) return "Verified Doctor";
  if (doctor.verificationStatus === "rejected") return "Verification Rejected";
  if (doctor.isDemoProfile) return "Sample Profile";
  return "Verification Pending";
}

/**
 * Returns approved credentials only when the doctor is genuinely verified.
 */
export function getDoctorDisplayCredentials(
  doctor: Pick<
    Doctor,
    "verificationStatus" | "registrationVerified" | "isDemoProfile" | "approvedCredentials" | "qualifications"
  >
): string {
  if (isDoctorVerified(doctor) && doctor.approvedCredentials) {
    return doctor.approvedCredentials;
  }
  return doctor.qualifications;
}
