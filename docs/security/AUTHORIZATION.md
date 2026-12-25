# Authorization Security (RBAC)

Every `/api/admin/*` route verifies `getSessionFromRequest(req)` AND `hasPermission(session.role, resource)` **server-side**. Frontend tab visibility is strictly cosmetic.

## Role Permission Matrix (`src/lib/security.ts`)
| Role | Permitted Resources |
| --- | --- |
| `super_admin` | overview, appointments, enquiries, doctors, departments, facilities, pharmacy, rates, faqs, settings, audit |
| `hospital_admin` | overview, appointments, enquiries, doctors, departments, facilities, pharmacy, rates, faqs, settings, audit |
| `receptionist` | overview, appointments, enquiries |
| `content_editor` | overview, departments, facilities, faqs, doctors |
| `department_manager` | overview, departments, doctors, facilities |
| `rate_approver` | overview, rates, pharmacy, audit |

- **Deny-by-default:** Any unlisted role/resource returns `false` → `HTTP 403`.
- **Destructive appointment deletion:** Restricted solely to `super_admin` and `hospital_admin`.
- **Cross-tenant isolation:** Single hospital instance in MVP; `branch_id` column is included in `supabase/schema.sql` for future multi-branch isolation (**PLANNED**).
