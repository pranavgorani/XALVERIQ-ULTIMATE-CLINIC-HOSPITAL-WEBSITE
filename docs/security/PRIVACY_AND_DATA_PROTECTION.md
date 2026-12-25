# Privacy and Data Protection

- **Data Minimization:** Appointment and contact forms collect only scheduling essentials (name, phone, optional email, preferred department/doctor/date/time, optional non-sensitive visit note).
- **Zero Medical Records:** Diagnoses, prescriptions, and lab reports are intentionally excluded.
- **Separated Consents:** Contact consent (required) is independent from optional health-camp/marketing consent.
- **No PII in URLs or Analytics:** Appointment status lookup uses `POST /api/appointments/lookup` (`referenceNumber` + `phoneLast4`).
- **Log Redaction:** `src/lib/logger.ts` automatically strips `phone`, `email`, `patientName`, `message`, `password`, `token`, `cookie`, `authorization`, and `secret` keys before emitting logs.
- **Email & Address Privacy:** Unconfigured email row stays hidden across public pages until formally supplied.
- **Compliance Note:** Formal DPDP Act (India) legal & privacy review is required before launching with live patient traffic.
