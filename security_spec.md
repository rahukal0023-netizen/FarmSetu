# FarmSetu Security Specification & 4-Role RBAC Invariants

## 1. Zero Hardcoded Admin Credentials
- No administrator email, password, UID, or bootstrap secret exists in frontend bundles or `firestore.rules`.
- Administrator identity is authenticated exclusively via Firebase Authentication (Email/Password) and role authorization is checked server-side and in `firestore.rules` via `/admins/{uid}` where `active == true`.

## 2. Four-Role RBAC Matrix
- **super_admin**: Full governance — manage admin accounts & deactivation, final approve/reject R&D partner applications, verify/delete knowledge entries, export anonymised datasets, edit system settings, view audit logs.
- **research_admin**: Curate & verify Knowledge Base entries, mark R&D applications `under_review`, view Layer A & Layer B analytics, export anonymised Layer B CSVs.
- **data_analyst**: Read Layer B anonymised `research_insights`, AI performance metrics, and export approved anonymised CSVs. Blocked from listing Layer A PII (`farmer_records`).
- **support_admin**: View `farmer_records` for farmer triage, submit `under_review` knowledge drafts, view audit logs. Blocked from exporting research datasets, verifying knowledge, or modifying admins.

## 3. Dirty Dozen Security Assertions
1. Self-registration in `/admins/{uid}` by an ordinary user fails with `PERMISSION_DENIED`.
2. Deactivated admin (`active: false`) is blocked in both `firestore.rules` and server-side `/api/admin/*` endpoints.
3. `data_analyst` attempting `list` on `/farmer_records` fails with `PERMISSION_DENIED`.
4. `research_admin` attempting to set `/rd_access_requests` `status: "approved"` fails (requires `super_admin`).
5. `support_admin` attempting to create `/knowledge_base` with `status: "verified"` fails.
6. Anonymous user attempting `list` on `/farmer_records` or `/admins` or `/audit_logs` fails.
7. `/api/admin/*` without valid `Authorization: Bearer <idToken>` fails with HTTP 401; valid token without active `/admins/{uid}` doc fails with HTTP 403.
8. Research CSV exports strip any PII keys (`farmerName`, `village`, `taluka`, `pinCode`) and log an immutable `dataset_export` audit entry.
