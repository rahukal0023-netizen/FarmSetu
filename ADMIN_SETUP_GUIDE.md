# FarmSetu — Administrator Setup, Security & Deployment Guide

## 1. Admin Portal URL
- **Separate Admin Route:** `/admin` (e.g. `https://<your-domain>/admin`)
- Public farmer pages (`/`) display zero admin links, buttons, or internal telemetry.
- Unauthorised visitors cannot self-register, and all `/api/admin/*` routes verify a Firebase Authentication ID token + active `/admins/{uid}` role on the Express server.

---

## 2. First Super Admin Creation Procedure (Owner-Controlled)
No admin email, password, or secret is hardcoded anywhere in frontend code or Firestore rules. Follow this exact 3-step owner setup:

### Step A — Enable Email/Password Sign-In in Firebase Authentication
1. Open [Firebase Console](https://console.firebase.google.com/) and select project **`robotic-particle-wn2tx`**.
2. Go to **Authentication -> Sign-in method**.
3. Click **Add new provider -> Email/Password**, enable **Email/Password**, and click **Save**.
   *(Keep public self-sign-up disabled in app UI; FarmSetu `/admin` has no sign-up form.)*

### Step B — Create the First Owner User
1. Go to **Authentication -> Users** and click **Add user**.
2. Enter your official owner Email and a strong Password, then click **Add user**.
3. Copy the generated **User UID** (28-character string).

### Step C — Provision the `/admins/{uid}` Super Admin Document
1. Go to **Firestore Database** and select database **`ai-studio-57df8f57-cbf3-41de-bb03-4ce769634d22`**.
2. Create collection **`admins`** with Document ID equal to the **User UID** copied in Step B.
3. Add these exact fields:
   - `uid` (string): `<User UID>`
   - `email` (string): `<Owner Email>`
   - `displayName` (string): `Platform Owner`
   - `role` (string): `super_admin`
   - `active` (boolean): `true`
   - `createdAt` (timestamp): `<current time>`
   - `updatedAt` (timestamp): `<current time>`
4. Navigate to `/admin` and sign in with that Email and Password. Once signed in, the Super Admin can provision additional administrators inside **Administrators** in `/admin`.

---

## 3. Firebase Configuration
The project is wired to Firebase via `/firebase-applet-config.json`:
- **Project ID:** `robotic-particle-wn2tx`
- **Firestore Database ID:** `ai-studio-57df8f57-cbf3-41de-bb03-4ce769634d22`
- **Client SDK:** `/src/lib/firebase.ts`
- **Server Token Verification & REST Governance:** `/server/middleware/adminAuth.ts` (uses `firebase-admin/auth` `verifyIdToken` + caller-authenticated Firestore REST queries so RBAC rules apply end-to-end).

---

## 4. Database Collection Structure
| Collection | Purpose | Layer / Access |
|---|---|---|
| `farmer_records/{recordId}` | Private farmer consultations (optional name, village, taluka, PIN, receipt token, consent flags, feedback) | Layer A (Restricted; Data Analysts blocked) |
| `research_insights/{insightId}` | De-identified agricultural trends (`isAnonymised: true`, `containsPii: false`, state, district, crop, issue, solution, outcome) | Layer B (Public R&D read; Admin CSV export) |
| `knowledge_base/{entryId}` | ICAR / KVK / Agricultural University / CIBRC publications & AI-assisted drafts (`verified`, `under_review`, `outdated`) | Grounding Knowledge (Verified entries public read & prioritised by AI) |
| `rd_access_requests/{requestId}` | R&D partner requests (org, type, contact, purpose, requested dataset, intended use, DPA charter, status) | Partner Governance (`super_admin` final approval) |
| `admins/{uid}` | Active administrator RBAC registry (`super_admin`, `research_admin`, `data_analyst`, `support_admin`, `active`) | Security Core (Only `super_admin` writes) |
| `system_settings/global_config` | Rate limits, upload MB cap, retention days, demo fallback flag, maintenance banner | Platform Governance (`super_admin` writes) |
| `audit_logs/{logId}` | Append-only immutable trail of exports, approvals, knowledge verifications, admin edits, consent withdrawals | Immutable Audit (`update`/`delete` forbidden) |

---

## 5. Firestore Security Rules (`/firestore.rules`)
- Default deny (`match /{document=**} { allow read, write: if false; }`).
- Zero hardcoded emails or client-trusted claims; RBAC strictly validates `exists(/admins/$(request.auth.uid))`, `active == true`, and `role`.
- `data_analyst` is explicitly excluded from `farmer_records` `list`/`update`/`delete`.
- Farmers can only retrieve or update their own private record using an unguessable 26-char `recordId` + `receiptToken` for feedback or consent withdrawal/PII erasure.
- `rd_access_requests` final `approved`/`rejected` status transitions require `super_admin`.
- Validated with `npx eslint firestore.rules` and deployed via Firebase `DeployRules`.

---

## 6. Firebase Storage Security Rules (`/storage.rules`)
- Default deny on all paths.
- `/knowledge_publications/{fileName}`: Public `get` (`list: false`), write up to 10 MB (PDF/JPG/PNG) restricted to active `super_admin` or `research_admin`.
- `/farmer_uploads/{recordId}/{fileName}`: Single-object `get`/`create` only with unguessable `>= 24` char `recordId`, 5 MB max (`image/jpeg|png|webp` or `application/pdf`), `list: false`, delete restricted to `super_admin`.

---

## 7. Role-Permission Matrix
| Capability | Super Admin | Research Admin | Data Analyst | Support Admin |
|---|---|---|---|---|
| Overview & AI Usage Telemetry | Full | Full | Full | Full |
| View Farmer Records (Layer A PII) | Full (incl. delete) | Read | **Blocked** | Read & support notes |
| Filter & Export Layer B Research CSV | Full | Full | Full | Read-only (no CSV export) |
| Curate/Delete Layer B Insights | Yes | Yes | No | No |
| Add/Verify ICAR & KVK Knowledge | Full (incl. delete) | Add / Edit / Verify | Read-only | Submit `under_review` drafts |
| Generate AI Knowledge Drafts | Yes | Yes | No | No |
| Review R&D Partner Requests | Mark review + **Final Approve/Reject** | Mark `under_review` only | Read-only | Read-only |
| Manage Admins & Deactivate Accounts | **Yes** | Read-only | Read-only | Read-only |
| Edit System Settings (`global_config`) | **Yes** | Read-only | Read-only | Read-only |
| View Immutable Audit Logs | Read | Read | Read | Read |

---

## 8. Deployment Instructions
1. Ensure environment secret `GEMINI_API_KEY` is configured on the server (Settings > Secrets in AI Studio, or `.env` on Node host). Never expose it in `VITE_*` variables.
2. Deploy Firestore rules (`firestore.rules`) and Storage rules (`storage.rules`) in Firebase Console or via Firebase CLI (`firebase deploy --only firestore:rules,storage`).
3. Build production bundle: `npm run build`.
4. Start production server: `npm start` (`node server.ts` / `tsx server.ts` on port `3000`).
5. Schedule automated daily Firestore exports to a separate Cloud Storage bucket with versioning enabled for backup & disaster recovery.

---

## 9. Admin Login & Password Recovery Instructions
- **Login:** Open `/admin`, enter your provisioned Administrator Email and Password, and click **Sign In to Admin Portal**. The frontend acquires a Firebase ID token and verifies active role membership against `/api/admin/session`.
- **Password Recovery:** On `/admin`, click **Forgot / Reset Password**, enter your administrator email, and submit. Firebase Authentication dispatches a secure password reset email.
- **Account Compromise / Offboarding:** A Super Admin opens `/admin -> Administrators` and clicks **Deactivate** (`active: false`), which immediately blocks both Firestore access and all `/api/admin/*` API endpoints.

---

## 10. Security Testing Checklist
- [ ] **Unauthenticated API check:** `GET /api/admin/session` and `POST /api/admin/export-research-csv` without Bearer token return `HTTP 401`.
- [ ] **Non-admin Firebase user check:** A regular Firebase Auth user with no `/admins/{uid}` document receives `HTTP 403` and is signed out.
- [ ] **Deactivated admin check:** Setting `active: false` on `/admins/{uid}` immediately returns `HTTP 403` and denies Firestore reads/writes.
- [ ] **Data Analyst PII isolation:** Signing in as `data_analyst` blocks listing `farmer_records` in Firestore Rules and shows the Layer A privacy boundary in `/admin`.
- [ ] **R&D Approval Escalation check:** `research_admin` attempting to write `status: 'approved'` to `rd_access_requests` is rejected by `firestore.rules`.
- [ ] **Research Export Consent check:** `POST /api/admin/export-research-csv` queries only `isAnonymised == true && containsPii == false` and writes an immutable `dataset_export` record to `audit_logs`.
- [ ] **Public homepage isolation:** Inspecting `/` confirms zero admin links, zero admin UI elements, and `/api/health` exposes zero admin usage or secret metadata.
- [ ] **Rules lint:** `npx eslint firestore.rules` exits with `0`.
