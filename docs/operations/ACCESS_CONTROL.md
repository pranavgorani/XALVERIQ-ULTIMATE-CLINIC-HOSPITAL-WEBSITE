# Operational Access Control

- Follow **least privilege**: assign `receptionist` to front desk staff, `content_editor` to website managers, `rate_approver` to pharmacy pricing officers, and reserve `super_admin` for owners/IT leads.
- Disable unused accounts immediately by setting `isActive: false` in `admin_users`.
- Rotate admin passwords whenever staff change roles or leave the organization.
- Review `auditLogs` periodically for unusual login bursts, rate approvals, or settings edits.
- Enroll MFA on GitHub, Vercel, Supabase, and admin accounts (**PLANNED** for app-level MFA).
