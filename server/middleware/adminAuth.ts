import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type AdminRole = 'super_admin' | 'research_admin' | 'data_analyst' | 'support_admin';

export interface VerifiedAdminContext {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  idToken: string;
}

export interface AdminRequest extends Request {
  adminUser?: VerifiedAdminContext;
}

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
  apiKey?: string;
}

let cachedConfig: FirebaseAppletConfig | null = null;

export function getFirebaseConfig(): FirebaseAppletConfig {
  if (cachedConfig) return cachedConfig;
  const configPath = path.resolve(__dirname, '../../firebase-applet-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  cachedConfig = JSON.parse(raw) as FirebaseAppletConfig;
  return cachedConfig;
}

function getFirebaseAdminAuth() {
  const cfg = getFirebaseConfig();
  const app = getApps().length ? getApp() : initializeApp({ projectId: cfg.projectId });
  return getAuth(app);
}

type FirestoreValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null };

function decodeFirestoreField(val: FirestoreValue | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('timestampValue' in val) return val.timestampValue;
  return undefined;
}

function decodeFirestoreDoc(doc: { name?: string; fields?: Record<string, FirestoreValue> }) {
  const out: Record<string, unknown> = {};
  if (doc.fields) {
    for (const [k, v] of Object.entries(doc.fields)) {
      out[k] = decodeFirestoreField(v);
    }
  }
  return out;
}

export async function fetchAdminDocViaRest(uid: string, idToken: string) {
  const cfg = getFirebaseConfig();
  const dbId = cfg.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(uid)}`;

  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    signal: AbortSignal.timeout(5000),
  });

  if (!resp.ok) {
    return null;
  }
  const raw = (await resp.json()) as { fields?: Record<string, FirestoreValue> };
  return decodeFirestoreDoc(raw);
}

export function requireAdminRole(allowedRoles?: AdminRole[]) {
  return async (req: AdminRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization || '';
      const match = authHeader.match(/^Bearer\s+(.+)$/i);
      if (!match) {
        res.status(401).json({ error: 'Missing Bearer authentication token.' });
        return;
      }

      const idToken = match[1].trim();
      const adminAuth = getFirebaseAdminAuth();
      const decoded = await adminAuth.verifyIdToken(idToken);

      if (!decoded.uid) {
        res.status(401).json({ error: 'Invalid authentication token.' });
        return;
      }

      const adminDoc = await fetchAdminDocViaRest(decoded.uid, idToken);
      if (!adminDoc) {
        res.status(403).json({ error: 'Administrator record not found. Self-registration is disabled.' });
        return;
      }

      const role = adminDoc.role as AdminRole;
      const active = adminDoc.active === true;
      const validRoles: AdminRole[] = ['super_admin', 'research_admin', 'data_analyst', 'support_admin'];
      const launchEnabledRoles: AdminRole[] = ['super_admin'];

      if (!active) {
        res.status(403).json({ error: 'This administrator account has been deactivated.' });
        return;
      }

      if (!validRoles.includes(role)) {
        res.status(403).json({ error: 'Invalid administrator role assignment.' });
        return;
      }

      if (!launchEnabledRoles.includes(role)) {
        res.status(403).json({
          error: `Role '${role}' is disabled under FarmSetu's single-Super-Admin launch policy until explicitly enabled.`,
        });
        return;
      }

      if (allowedRoles && !allowedRoles.includes(role)) {
        res.status(403).json({
          error: `Role '${role}' does not have permission for this administrative action.`,
        });
        return;
      }

      req.adminUser = {
        uid: decoded.uid,
        email: String(adminDoc.email || decoded.email || ''),
        displayName: String(adminDoc.displayName || decoded.name || 'FarmSetu Admin'),
        role,
        active,
        idToken,
      };
      next();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Token verification failed.';
      res.status(401).json({ error: `Authentication failed: ${msg}` });
    }
  };
}

export async function verifyBearerOnly(idToken: string) {
  const adminAuth = getFirebaseAdminAuth();
  return adminAuth.verifyIdToken(idToken);
}

export async function fetchVerifiedKnowledgeEntries(cropHint?: string): Promise<
  Array<{
    title: string;
    sourceType: string;
    crop: string;
    region: string;
    treatmentGuidance: string;
    referenceUrl?: string;
  }>
> {
  try {
    const cfg = getFirebaseConfig();
    const dbId = cfg.firestoreDatabaseId || '(default)';
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents:runQuery`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'knowledge_base' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'verified' },
            },
          },
          limit: 25,
        },
      }),
      signal: AbortSignal.timeout(4000),
    });

    if (!resp.ok) return [];
    const rows = (await resp.json()) as Array<{
      document?: { fields?: Record<string, FirestoreValue> };
    }>;

    const entries = rows
      .filter((r) => r.document?.fields)
      .map((r) => {
        const d = decodeFirestoreDoc(r.document!);
        return {
          title: String(d.title || ''),
          sourceType: String(d.sourceType || 'ICAR'),
          crop: String(d.crop || ''),
          region: String(d.region || ''),
          treatmentGuidance: String(d.treatmentGuidance || ''),
          referenceUrl: d.referenceUrl ? String(d.referenceUrl) : undefined,
        };
      });

    if (cropHint?.trim()) {
      const lower = cropHint.toLowerCase();
      entries.sort((a, b) => {
        const aMatch = lower.includes(a.crop.toLowerCase()) ? 1 : 0;
        const bMatch = lower.includes(b.crop.toLowerCase()) ? 1 : 0;
        return bMatch - aMatch;
      });
    }
    return entries.slice(0, 8);
  } catch {
    return [];
  }
}

export async function fetchResearchInsightsForExport(
  idToken: string,
  filters: { state?: string; district?: string; crop?: string; category?: string }
) {
  const cfg = getFirebaseConfig();
  const dbId = cfg.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents:runQuery`;

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'research_insights' }],
        where: {
          compositeFilter: {
            op: 'AND',
            filters: [
              {
                fieldFilter: {
                  field: { fieldPath: 'isAnonymised' },
                  op: 'EQUAL',
                  value: { booleanValue: true },
                },
              },
              {
                fieldFilter: {
                  field: { fieldPath: 'containsPii' },
                  op: 'EQUAL',
                  value: { booleanValue: false },
                },
              },
              {
                fieldFilter: {
                  field: { fieldPath: 'consentWithdrawn' },
                  op: 'EQUAL',
                  value: { booleanValue: false },
                },
              },
            ],
          },
        },
        limit: 500,
      },
    }),
    signal: AbortSignal.timeout(7000),
  });

  if (!resp.ok) {
    throw new Error(`Unable to query anonymised research insights (${resp.status}).`);
  }

  const rows = (await resp.json()) as Array<{
    document?: { fields?: Record<string, FirestoreValue> };
  }>;

  const parsed = rows
    .filter((r) => r.document?.fields)
    .map((r) => decodeFirestoreDoc(r.document!))
    .filter(
      (d) => d.isAnonymised === true && d.containsPii === false && d.consentWithdrawn === false
    );

  return parsed.filter((row) => {
    if (filters.state && String(row.state || '').toLowerCase() !== filters.state.toLowerCase()) return false;
    if (filters.district && !String(row.district || '').toLowerCase().includes(filters.district.toLowerCase())) {
      return false;
    }
    if (filters.crop && !String(row.crop || '').toLowerCase().includes(filters.crop.toLowerCase())) return false;
    if (filters.category && String(row.category || '') !== filters.category) return false;
    return true;
  });
}

export async function writeServerAuditLog(params: {
  idToken: string;
  action: string;
  actorEmail: string;
  actorRole: string;
  targetId: string;
  details: string;
}) {
  const cfg = getFirebaseConfig();
  const dbId = cfg.firestoreDatabaseId || '(default)';
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(dbId)}/documents:commit`;

  await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.idToken}`,
    },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: `projects/${cfg.projectId}/databases/${dbId}/documents/audit_logs/${logId}`,
            fields: {
              logId: { stringValue: logId },
              action: { stringValue: params.action },
              actorEmail: { stringValue: params.actorEmail.slice(0, 160) },
              actorRole: { stringValue: params.actorRole.slice(0, 40) },
              targetId: { stringValue: params.targetId.slice(0, 128) },
              details: { stringValue: params.details.slice(0, 500) },
            },
          },
          updateTransforms: [
            { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(5000),
  });
}
