# FarmSetu Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Two-Layer Separation**: `/farmer_records` (Layer A, may contain optional farmer name, village, PIN code) can NEVER be listed by public or non-admin users. Only an administrator (`isAdmin()`) may list `/farmer_records`.
2. **PII-Free Research Layer**: `/research_insights` (Layer B) MUST always satisfy `isAnonymised == true` and `containsPii == false` and strictly forbid PII fields (`farmerName`, `village`, `pinCode`, `email`, `phone`) via `keys().hasOnly(...)`.
3. **Receipt Token Protection**: Unregistered farmers can update feedback or withdraw consent or delete only their own `/farmer_records/{recordId}` when `recordId` is at least 24 characters long and they present the matching `receiptToken` (`existing().receiptToken == incoming().receiptToken`).
4. **R&D Approval Gate**: `/rd_access_requests` can only be created with `status == 'pending'` and `agreedToEthicsCharter == true`. Only verified Admins can read, approve, or reject requests.
5. **Immutable Audit Trail**: `/audit_logs` records cannot be updated or deleted once created; only verified Admins can list or create admin audit logs.
6. **Verified Admin Email Spoofing Defense**: Bootstrapped admin check verifies both `request.auth.token.email == "rahulkalkar2011@gmail.com"` AND `request.auth.token.email_verified == true`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated `list` query on `/farmer_records` to scrape farmer names and villages.
2. Signed-in non-admin user attempting `list` on `/farmer_records`.
3. Farmer attempting to create a `/farmer_records` doc with a short predictable ID (`"1"` or `"test"` < 24 chars).
4. Shadow field injection: creating `/farmer_records` with extra undocumented field `isAdmin: true`.
5. Creating `/research_insights` with `containsPii: true` or `isAnonymised: false`.
6. Injecting `farmerName` or `village` into `/research_insights` payload.
7. Non-admin updating `/farmer_records` with mismatched `receiptToken` or modifying immutable `recordId`/`createdAt`.
8. Non-admin creating `/rd_access_requests` with pre-approved `status: "approved"`.
9. Non-admin reading `/rd_access_requests` to harvest institutional contact emails.
10. Unverified email claim spoofing admin email (`email_verified: false`).
11. Non-admin updating or deleting an `/audit_logs` entry.
12. Non-admin writing themselves into `/admins/{uid}` for privilege escalation.
