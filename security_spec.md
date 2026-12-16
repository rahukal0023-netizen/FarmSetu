# FarmSetu Security Specification & Single-Super-Admin Launch Invariants

## 1. Zero Hardcoded Admin Credentials
- No administrator email, password, UID, or bootstrap secret exists in frontend bundles or `firestore.rules`.
- Administrator identity is authenticated exclusively via Firebase Authentication (Email/Password) and role authorization is checked server-side and in `firestore.rules` via `/admins/{uid}` where `active == true`.

## 2. Single-Super-Admin Launch Lock
- **super_admin** (Active at launch): Full governance — manage Super Admin accounts & deactivation, inspect consultations, access Consent & Aggregated Insights (with minimum cohort threshold `k >= 10` and small-cell suppression), export cohort-aggregated CSVs, verify/delete knowledge & blog articles, edit system settings, view audit logs.
- **research_admin**, **data_analyst**, **support_admin** (Disabled at launch): Explicitly rejected by `firestore.rules`, `storage.rules`, server `/api/admin/*` middleware (`HTTP 403`), and Admin UI provisioning until explicitly enabled post-launch.

## 3. Security Assertions
1. Self-registration in `/admins/{uid}` by an ordinary user fails with `PERMISSION_DENIED`.
2. Deactivated admin (`active: false`) or deferred secondary role is blocked in `firestore.rules`, `storage.rules`, and server-side `/api/admin/*` endpoints.
3. `research_insights` and `/api/admin/export-research-csv` are restricted exclusively to `super_admin` and filter out any record with `consentWithdrawn == true`.
4. Farmer consent withdrawal atomically erases PII on `farmer_records/{recordId}`, locks the record against further non-admin feedback/re-consent edits, marks linked `research_insights/{insightId}` as `consentWithdrawn: true`, and appends an immutable `consent_withdrawn` audit log verified against the state transition in `firestore.rules`.
5. `rd_access_requests` public submissions are disabled (`allow create: if false`) with no R&D portal exposed on the public website.
6. Only `published` documents in `blog_articles` are readable publicly; creating/editing/deleting requires active `super_admin`.
7. `/api/admin/*` without valid `Authorization: Bearer <idToken>` fails with HTTP 401; valid token without an active `super_admin` `/admins/{uid}` doc fails with HTTP 403.
8. Research CSV exports strip all PII and raw record identifiers/timestamps, aggregate by `(state, district, crop, category)`, suppress all cohorts with `n < 10`, suppress small remainder counts to prevent differencing, and log an immutable `dataset_export` audit entry.
