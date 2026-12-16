# Security Summary

FarmSetu Phase 2 pre-launch security, privacy, and QA hardening completed across backend Express routes, Firestore and Storage security rules, Firebase data access helpers, and frontend farmer and admin components.

## Key Security & Privacy Controls Hardened

1. **Single-Super-Admin Launch Access Lock**
   - Locked `firestore.rules`, `storage.rules`, `/server/middleware/adminAuth.ts`, `/server.ts`, and `/src/components/admin/AdminPortal.tsx` so only active `super_admin` accounts can authenticate or mutate administrative resources at launch.
   - Deferred secondary roles (`research_admin`, `data_analyst`, `support_admin`) are explicitly rejected with `HTTP 403` by server middleware, denied by Firestore and Storage security rules, and disabled in the Admin provisioning UI.
   - All `/api/admin/*` endpoints (`/session`, `/telemetry`, `/export-research-csv`, `/knowledge-ai-draft`) enforce verified Firebase Auth Bearer tokens, `/admins/{uid}` active `super_admin` validation, and IP rate limiting (`25 requests / 60s`).

2. **End-to-End Farmer Consent Lifecycle & Withdrawal Propagation**
   - Added `consentWithdrawn: boolean` to `research_insights` in `firebase-blueprint.json`, `src/types/farmsetu.ts`, `firestore.rules`, `src/lib/firebase.ts`, and `server/middleware/adminAuth.ts`.
   - Withdrawing consent via `withdrawConsentAndErasePii` atomically sets `consentWithdrawn: true` and `consentResearchSharing: false`, clears optional farmer PII fields, and propagates `consentWithdrawn: true` onto the linked `research_insights` document in the same Firestore batch.
   - Added terminal-state locks in `firestore.rules` preventing non-admin updates once `consentWithdrawn == true` or overwriting submitted farmer feedback, and bound non-admin `audit_logs` `consent_withdrawn` creation to atomic batch transitions (`get` before `false` -> `getAfter` `true`) on `farmer_records/{targetId}`.
   - Localized the optional consent label in `SoilWaterAnalyserSection.tsx` across English, Hindi, and Marathi.

3. **K-Anonymity (`k >= 10`) & Anti-Differencing Safeguards**
   - Raised `MIN_COHORT_THRESHOLD` from `3` to `10` in `AdminPortal.tsx` and `/api/admin/export-research-csv`.
   - Replaced row-level research CSV exports with cohort-aggregated exports grouped by `(state, district, crop, category)` that strip raw `insightId` and `createdAt` fields and omit every group with fewer than `10` records.
   - Removed exact `< 10` remainder counts and suppressed overview charts and filtered ledger tables when fewer than `10` records match, preventing small-area re-identification and differencing.

4. **Secret Hygiene, Error Sanitization & Mobile Layout Fixes**
   - Added API-key and Bearer-token redaction to terminal server error messages in `server/ai/geminiProvider.ts`.
   - Verified production bundle build produces zero `.map` source maps and zero server secrets (`GEMINI_API_KEY`, service-account keys, or private keys).
   - Fixed mobile horizontal overflow and narrow-screen button clipping (`CropGuidanceSection.tsx`, `TopNav.tsx`, `FarmerDiagnosisSection.tsx`, `App.tsx`, `src/index.css`).

---

## PoC Verification

### Executed Runtime & Build Checks (Verified Passing)
- `npx eslint firestore.rules` -> Exit code `0` (zero rule lint errors).
- `DeployRules` (`fax.DeployRules`) -> Deployed updated `firestore.rules` cleanly.
- `compile_applet` & `lint_applet` (`tsc --noEmit`) & `npm run build` -> Succeeded (`0` source maps in `dist/`, `0` private keys or `GEMINI_API_KEY` occurrences in `src/` or `dist/`).
- `bun audit` -> `No vulnerabilities found (checked 493 packages)`.
- **Live HTTP Verification (`http://127.0.0.1:3000`)**:
  - `GET /api/health` -> `HTTP 200`, returns `{ status: "ok", geminiConfigured, providers }` with zero admin metrics or secrets.
  - Unauthenticated `GET /api/admin/session`, `GET /api/admin/telemetry`, `POST /api/admin/export-research-csv`, `POST /api/admin/knowledge-ai-draft` -> all returned `HTTP 401`.
  - Malformed Bearer token on `/api/admin/session` -> returned `HTTP 401`.
  - `POST /api/diagnose?stream=1` (`demoMode: true`) across `en`, `hi`, `mr` -> `HTTP 200` SSE streams containing `Solution A`, `Solution B`, confidence, uncertainty, and references.
  - Upload validation: rejected `text/plain` MIME (`400`), magic-byte spoofed JPEG (`400`), magic-byte spoofed PDF (`400`), `> 10 MB` upload (`400`), and `> 3` crop photos (`400`).
  - `POST /api/ask-assistant` (`demoMode: true`, `en`/`hi`/`mr` -> `200`; `< 8` char question -> `400`), `POST /api/analyze-report` (`soil`/`water` demo -> `200`), `POST /api/discover-crops` (demo -> `200`), `POST /api/translate-batch` (`en` passthrough -> `200`).
  - Rate limiting (`X-Forwarded-For: 203.0.113.77`): requests 1–25 returned `HTTP 200`; requests 26–27 returned `HTTP 429` (`QUOTA_EXCEEDED`).
  - Dataset verification: confirmed `14` organic farming guides, `12` curated blog categories and `12` curated articles, and `4` farming calculators.

### Checks Blocked by Container Environment (Not Executed at Runtime)
- **Complete Git history secret scan (`git log -p`)**: `git` CLI is present, but `.git` directory is absent in this workspace container; must be run locally or in CI against the actual Git repository.
- **Firebase Emulator Suite runtime rules tests**: `java` JRE is not installed in the container, blocking `firebase emulators:start --only firestore`; security rules correctness was checked via `npx eslint firestore.rules`, `DeployRules`, and manual semantic audit.
- **Automated headless browser click-through (`360px`/`390px`/`430px`/desktop), live Firebase Admin console sign-in, and live non-demo Gemini API calls**: Playwright/Chromium binaries are not installed in this container and no Admin test credentials or live `GEMINI_API_KEY` test run were executed here.
