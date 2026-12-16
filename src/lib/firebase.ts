import { initializeApp } from 'firebase/app';
import {
  getAuth,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AdminRole,
  AdminUserDoc,
  AuditLogDoc,
  BlogArticleDoc,
  BlogCategory,
  FarmerRecordDoc,
  KnowledgeEntryDoc,
  RdAccessRequestDoc,
  ResearchInsightDoc,
  SavedConsultationReceipt,
  SupportedLanguage,
  SystemSettingsDoc,
} from '../types/farmsetu';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

function generateSecureId(prefix: string, length = 26): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = `${prefix}_`;
  for (let i = 0; i < bytes.length; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function generateReceiptCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `FS-${suffix}`;
}

export async function saveConsultationDualLayer(params: {
  farmerName?: string;
  village?: string;
  taluka?: string;
  district: string;
  state: string;
  pinCode?: string;
  language: SupportedLanguage;
  consultationType: 'crop_diagnosis' | 'soil_report' | 'water_report' | 'combined';
  crop: string;
  category:
    | 'crop_disease'
    | 'nutrient_deficiency'
    | 'pest'
    | 'soil_health'
    | 'water_quality'
    | 'climate_stress'
    | 'other';
  primaryIssue: string;
  problemDescription: string;
  diagnosisSummary: string;
  confidenceLevel: 'high' | 'moderate' | 'low' | 'insufficient_evidence';
  recommendedOption: 'solution_a' | 'solution_b' | 'expert_consult';
  soilStatus?: string;
  waterStatus?: string;
  consentResearchSharing: boolean;
}): Promise<SavedConsultationReceipt> {
  const recordId = generateSecureId('rec', 26);
  const receiptCode = generateReceiptCode();
  const receiptToken = generateSecureId('tok', 24);
  const insightId = params.consentResearchSharing ? generateSecureId('ins', 18) : undefined;

  const batch = writeBatch(db);
  const farmerRef = doc(db, 'farmer_records', recordId);

  const farmerPayload: Record<string, unknown> = {
    recordId,
    receiptCode,
    receiptToken,
    district: params.district.trim().slice(0, 120),
    state: params.state.trim().slice(0, 120),
    language: params.language,
    consultationType: params.consultationType,
    crop: params.crop.trim().slice(0, 120) || 'Unspecified crop',
    problemDescription: params.problemDescription.trim().slice(0, 2000),
    diagnosisSummary: params.diagnosisSummary.trim().slice(0, 3000),
    confidenceLevel: params.confidenceLevel,
    recommendedOption: params.recommendedOption,
    consentResearchSharing: params.consentResearchSharing,
    consentWithdrawn: false,
    feedbackStatus: 'none',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.farmerName?.trim()) farmerPayload.farmerName = params.farmerName.trim().slice(0, 120);
  if (params.village?.trim()) farmerPayload.village = params.village.trim().slice(0, 120);
  if (params.taluka?.trim()) farmerPayload.taluka = params.taluka.trim().slice(0, 120);
  if (params.pinCode?.trim() && /^[0-9]{6}$/.test(params.pinCode.trim())) {
    farmerPayload.pinCode = params.pinCode.trim();
  }
  if (insightId) farmerPayload.researchInsightId = insightId;

  batch.set(farmerRef, farmerPayload);

  if (params.consentResearchSharing && insightId) {
    const insightRef = doc(db, 'research_insights', insightId);
    const insightPayload: Record<string, unknown> = {
      insightId,
      district: params.district.trim().slice(0, 120),
      state: params.state.trim().slice(0, 120),
      crop: params.crop.trim().slice(0, 120) || 'Unspecified crop',
      category: params.category,
      primaryIssue: params.primaryIssue.trim().slice(0, 240) || 'General field issue',
      confidenceLevel: params.confidenceLevel,
      recommendedSolution: params.recommendedOption,
      outcomeStatus: 'pending',
      isAnonymised: true,
      containsPii: false,
      consentWithdrawn: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.soilStatus) insightPayload.soilStatus = params.soilStatus.slice(0, 120);
    if (params.waterStatus) insightPayload.waterStatus = params.waterStatus.slice(0, 120);
    batch.set(insightRef, insightPayload);
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `farmer_records/${recordId}`);
  }

  return {
    recordId,
    receiptCode,
    receiptToken,
    researchInsightId: insightId,
    district: params.district,
    state: params.state,
    crop: params.crop,
    consentResearchSharing: params.consentResearchSharing,
    savedAtIso: new Date().toISOString(),
  };
}

export async function submitFarmerFeedback(params: {
  receipt: SavedConsultationReceipt;
  feedbackStatus: 'implemented' | 'partially_implemented' | 'unsuccessful' | 'resolved' | 'persists';
  feedbackNotes: string;
  yieldObservation: string;
}): Promise<void> {
  const { receipt } = params;
  const batch = writeBatch(db);
  const farmerRef = doc(db, 'farmer_records', receipt.recordId);

  batch.update(farmerRef, {
    feedbackStatus: params.feedbackStatus,
    feedbackNotes: params.feedbackNotes.trim().slice(0, 1000),
    yieldObservation: params.yieldObservation.trim().slice(0, 500),
    updatedAt: serverTimestamp(),
  });

  if (receipt.consentResearchSharing && receipt.researchInsightId) {
    const insightRef = doc(db, 'research_insights', receipt.researchInsightId);
    try {
      const snap = await getDoc(insightRef);
      if (
        snap.exists() &&
        snap.data()?.outcomeStatus === 'pending' &&
        snap.data()?.consentWithdrawn !== true
      ) {
        batch.update(insightRef, {
          outcomeStatus: params.feedbackStatus,
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Non-blocking insight update
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `farmer_records/${receipt.recordId}`);
  }
}

export async function loadFarmerRecordById(recordId: string): Promise<FarmerRecordDoc | null> {
  const path = `farmer_records/${recordId}`;
  try {
    const snap = await getDoc(doc(db, 'farmer_records', recordId));
    if (!snap.exists()) return null;
    return snap.data() as FarmerRecordDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function withdrawConsentAndErasePii(
  recordId: string,
  options?: { researchInsightId?: string }
): Promise<void> {
  const path = `farmer_records/${recordId}`;
  const logId = generateSecureId('log', 18);
  const farmerRef = doc(db, 'farmer_records', recordId);

  let insightId = options?.researchInsightId;
  try {
    const farmerSnap = await getDoc(farmerRef);
    if (farmerSnap.exists()) {
      const existingData = farmerSnap.data() as FarmerRecordDoc;
      if (existingData.consentWithdrawn) {
        return;
      }
      if (!insightId && existingData.researchInsightId) {
        insightId = existingData.researchInsightId;
      }
    }
  } catch {
    // Proceed with direct write attempt so Firestore Rules adjudicate cleanly
  }

  const batch = writeBatch(db);
  batch.update(farmerRef, {
    consentWithdrawn: true,
    consentResearchSharing: false,
    farmerName: '',
    village: '',
    taluka: '',
    pinCode: '',
    problemDescription: '[Erased by farmer consent withdrawal]',
    updatedAt: serverTimestamp(),
  });

  if (insightId) {
    try {
      const insightRef = doc(db, 'research_insights', insightId);
      const insightSnap = await getDoc(insightRef);
      if (insightSnap.exists() && insightSnap.data()?.consentWithdrawn !== true) {
        batch.update(insightRef, {
          consentWithdrawn: true,
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Non-blocking check if insight was already deleted
    }
  }

  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: 'consent_withdrawn',
    actorEmail: 'farmer_self_service',
    targetId: recordId,
    details: 'Farmer withdrew research consent, cleared optional personal fields, and deactivated linked trend sharing.',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublishedBlogs(maxCount = 50): Promise<BlogArticleDoc[]> {
  const path = 'blog_articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as BlogArticleDoc);
  } catch {
    return [];
  }
}

// --- Administrator Email/Password Auth & Server-Verified Governance ---

export async function signInAdminWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export interface VerifiedAdminProfile {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
}

export async function verifyAdminSessionOnServer(user: User): Promise<VerifiedAdminProfile> {
  const idToken = await user.getIdToken(true);
  const resp = await fetch('/api/admin/session', {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  const data = await resp.json();
  if (!resp.ok || !data?.authenticated) {
    throw new Error(data?.error || 'Administrator authorization rejected by server.');
  }
  return data.admin as VerifiedAdminProfile;
}

export async function fetchAdminTelemetryOnServer(user: User) {
  const idToken = await user.getIdToken();
  const resp = await fetch('/api/admin/telemetry', {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    throw new Error(data?.error || 'Unable to load server telemetry.');
  }
  return resp.json();
}

export async function exportResearchCsvOnServer(
  user: User,
  filters: { state?: string; district?: string; crop?: string; category?: string }
): Promise<{
  recordCount: number;
  cohortCount?: number;
  suppressedSmallCohorts?: boolean;
  minCohortThreshold?: number;
  csvContent: string;
  exportedAt: string;
}> {
  const idToken = await user.getIdToken();
  const resp = await fetch('/api/admin/export-research-csv', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(filters),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.error || 'Export failed.');
  return data;
}

export async function generateKnowledgeDraftOnServer(
  user: User,
  params: { topic: string; crop: string; region: string }
): Promise<{ title: string; summary: string; treatmentGuidance: string; referenceHint: string }> {
  const idToken = await user.getIdToken();
  const resp = await fetch('/api/admin/knowledge-ai-draft', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(params),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.error || 'Knowledge AI draft failed.');
  return data;
}

function timestampToMs(ts: unknown): number {
  if (!ts || typeof ts !== 'object') return 0;
  const obj = ts as { seconds?: number; toMillis?: () => number };
  if (typeof obj.toMillis === 'function') return obj.toMillis();
  if (typeof obj.seconds === 'number') return obj.seconds * 1000;
  return 0;
}

export async function fetchAdminPortalCollections(role: AdminRole): Promise<{
  farmerRecords: FarmerRecordDoc[];
  researchInsights: ResearchInsightDoc[];
  rdRequests: RdAccessRequestDoc[];
  knowledgeEntries: KnowledgeEntryDoc[];
  blogArticles: BlogArticleDoc[];
  adminUsers: AdminUserDoc[];
  systemSettings: SystemSettingsDoc | null;
  auditLogs: AuditLogDoc[];
}> {
  try {
    const isSuper = role === 'super_admin';
    if (!isSuper) {
      throw new Error('Administrative datasets are restricted to active Super Admins at launch.');
    }

    const [farmerSnap, insightSnap, rdSnap, kbSnap, blogSnap, adminsSnap, settingsSnap, logSnap] = await Promise.all([
      getDocs(query(collection(db, 'farmer_records'), orderBy('createdAt', 'desc'), limit(200))),
      getDocs(
        query(
          collection(db, 'research_insights'),
          where('isAnonymised', '==', true),
          where('containsPii', '==', false),
          where('consentWithdrawn', '==', false),
          limit(250)
        )
      ),
      getDocs(query(collection(db, 'rd_access_requests'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(db, 'knowledge_base'), orderBy('updatedAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'blog_articles'), orderBy('updatedAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'admins'), limit(50))),
      getDoc(doc(db, 'system_settings', 'global_config')),
      getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(100))),
    ]);

    const sortedInsights = insightSnap.docs
      .map((d) => d.data() as ResearchInsightDoc)
      .sort((a, b) => timestampToMs(b.createdAt) - timestampToMs(a.createdAt));

    return {
      farmerRecords: farmerSnap.docs.map((d) => d.data() as FarmerRecordDoc),
      researchInsights: sortedInsights,
      rdRequests: rdSnap.docs.map((d) => d.data() as RdAccessRequestDoc),
      knowledgeEntries: kbSnap.docs.map((d) => d.data() as KnowledgeEntryDoc),
      blogArticles: blogSnap.docs.map((d) => d.data() as BlogArticleDoc),
      adminUsers: adminsSnap.docs.map((d) => d.data() as AdminUserDoc),
      systemSettings: settingsSnap.exists() ? (settingsSnap.data() as SystemSettingsDoc) : null,
      auditLogs: logSnap.docs.map((d) => d.data() as AuditLogDoc),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_portal_collections');
  }
}

export async function upsertBlogArticle(params: {
  articleId?: string;
  title: string;
  titleHi?: string;
  titleMr?: string;
  summary: string;
  summaryHi?: string;
  summaryMr?: string;
  content: string;
  contentHi?: string;
  contentMr?: string;
  category: BlogCategory;
  sourceAttribution: string;
  sourceUrl?: string;
  readTimeMinutes: number;
  isPopular: boolean;
  status: 'published' | 'draft' | 'archived';
  publishedDate?: string;
  actorEmail: string;
  actorRole: AdminRole;
}): Promise<string> {
  const isNew = !params.articleId;
  const articleId = params.articleId || generateSecureId('blog', 14);
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);

  const payload: Record<string, unknown> = {
    articleId,
    title: params.title.trim().slice(0, 240),
    summary: params.summary.trim().slice(0, 1500),
    content: params.content.trim().slice(0, 12000),
    category: params.category,
    sourceAttribution: params.sourceAttribution.trim().slice(0, 200),
    readTimeMinutes: Math.max(1, Math.min(60, Math.round(params.readTimeMinutes || 4))),
    isPopular: Boolean(params.isPopular),
    status: params.status,
    authorEmail: params.actorEmail.trim().slice(0, 160),
    publishedDate: (params.publishedDate || new Date().toISOString().slice(0, 10)).slice(0, 40),
    updatedAt: serverTimestamp(),
  };

  if (params.titleHi?.trim()) payload.titleHi = params.titleHi.trim().slice(0, 240);
  if (params.titleMr?.trim()) payload.titleMr = params.titleMr.trim().slice(0, 240);
  if (params.summaryHi?.trim()) payload.summaryHi = params.summaryHi.trim().slice(0, 1500);
  if (params.summaryMr?.trim()) payload.summaryMr = params.summaryMr.trim().slice(0, 1500);
  if (params.contentHi?.trim()) payload.contentHi = params.contentHi.trim().slice(0, 12000);
  if (params.contentMr?.trim()) payload.contentMr = params.contentMr.trim().slice(0, 12000);
  if (params.sourceUrl?.trim()) payload.sourceUrl = params.sourceUrl.trim().slice(0, 400);

  if (isNew) {
    payload.createdAt = serverTimestamp();
    batch.set(doc(db, 'blog_articles', articleId), payload);
  } else {
    batch.update(doc(db, 'blog_articles', articleId), payload);
  }

  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: isNew ? 'blog_created' : 'blog_updated',
    actorEmail: params.actorEmail.slice(0, 160),
    actorRole: params.actorRole,
    targetId: articleId,
    details: `Blog "${params.title.slice(0, 70)}" (${params.category}) saved as ${params.status}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return articleId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `blog_articles/${articleId}`);
  }
}

export async function removeBlogArticle(articleId: string, actorEmail: string, actorRole: AdminRole): Promise<void> {
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  batch.delete(doc(db, 'blog_articles', articleId));
  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: 'blog_deleted',
    actorEmail: actorEmail.slice(0, 160),
    actorRole,
    targetId: articleId,
    details: 'Super Admin deleted blog article.',
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blog_articles/${articleId}`);
  }
}

export async function reviewRdAccessRequest(params: {
  requestId: string;
  decision: 'under_review' | 'approved' | 'rejected';
  actorEmail: string;
  actorRole: AdminRole;
}): Promise<void> {
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  const updates: Record<string, unknown> = {
    status: params.decision,
    reviewedBy: params.actorEmail.slice(0, 160),
    updatedAt: serverTimestamp(),
  };
  if (params.decision === 'approved' || params.decision === 'rejected') {
    updates.approvedBySuperAdmin = params.actorEmail.slice(0, 160);
  }
  batch.update(doc(db, 'rd_access_requests', params.requestId), updates);

  const action =
    params.decision === 'approved'
      ? 'rd_request_approved'
      : params.decision === 'rejected'
      ? 'rd_request_rejected'
      : 'rd_request_under_review';

  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action,
    actorEmail: params.actorEmail.slice(0, 160),
    actorRole: params.actorRole,
    targetId: params.requestId,
    details: `R&D partner request marked ${params.decision}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rd_access_requests/${params.requestId}`);
  }
}

export async function upsertKnowledgeEntry(params: {
  entryId?: string;
  title: string;
  sourceType: 'ICAR' | 'KVK' | 'Agricultural University' | 'CIBRC' | 'AI Draft';
  crop: string;
  region: string;
  summary: string;
  treatmentGuidance: string;
  referenceUrl?: string;
  status: 'verified' | 'under_review' | 'outdated';
  aiGenerated: boolean;
  actorEmail: string;
  actorRole: AdminRole;
}): Promise<string> {
  const isNew = !params.entryId;
  const entryId = params.entryId || generateSecureId('kb', 14);
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);

  const payload: Record<string, unknown> = {
    entryId,
    title: params.title.trim().slice(0, 240),
    sourceType: params.sourceType,
    crop: params.crop.trim().slice(0, 120),
    region: params.region.trim().slice(0, 160),
    summary: params.summary.trim().slice(0, 2000),
    treatmentGuidance: params.treatmentGuidance.trim().slice(0, 3000),
    status: params.status,
    aiGenerated: params.aiGenerated,
    updatedAt: serverTimestamp(),
  };
  if (params.referenceUrl?.trim()) payload.referenceUrl = params.referenceUrl.trim().slice(0, 400);
  if (params.status === 'verified') payload.approvedBy = params.actorEmail.slice(0, 160);

  if (isNew) {
    payload.createdAt = serverTimestamp();
    batch.set(doc(db, 'knowledge_base', entryId), payload);
  } else {
    batch.update(doc(db, 'knowledge_base', entryId), payload);
  }

  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: params.status === 'verified' ? 'knowledge_verified' : isNew ? 'knowledge_created' : 'knowledge_updated',
    actorEmail: params.actorEmail.slice(0, 160),
    actorRole: params.actorRole,
    targetId: entryId,
    details: `${params.sourceType} entry "${params.title.slice(0, 80)}" saved as ${params.status}.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `knowledge_base/${entryId}`);
  }
}

export async function removeKnowledgeEntry(entryId: string, actorEmail: string, actorRole: AdminRole) {
  const logId = generateSecureId('log', 18);
  try {
    await deleteDoc(doc(db, 'knowledge_base', entryId));
    await setDoc(doc(db, 'audit_logs', logId), {
      logId,
      action: 'record_deleted',
      actorEmail: actorEmail.slice(0, 160),
      actorRole,
      targetId: entryId,
      details: 'Super Admin deleted knowledge base entry.',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `knowledge_base/${entryId}`);
  }
}

export async function removeResearchInsightByAdmin(
  insightId: string,
  actorEmail: string,
  actorRole: AdminRole
): Promise<void> {
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  batch.delete(doc(db, 'research_insights', insightId));
  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: 'record_deleted',
    actorEmail: actorEmail.slice(0, 160),
    actorRole,
    targetId: insightId,
    details: 'Administrator removed research insight document during dataset curation.',
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `research_insights/${insightId}`);
  }
}

export async function saveAdminUserBySuperAdmin(params: {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  isNew: boolean;
  actorEmail: string;
}): Promise<void> {
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  const ref = doc(db, 'admins', params.uid.trim());

  if (params.isNew) {
    batch.set(ref, {
      uid: params.uid.trim(),
      email: params.email.trim().slice(0, 160),
      displayName: params.displayName.trim().slice(0, 120),
      role: params.role,
      active: params.active,
      createdBy: params.actorEmail.slice(0, 160),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(ref, {
      email: params.email.trim().slice(0, 160),
      displayName: params.displayName.trim().slice(0, 120),
      role: params.role,
      active: params.active,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: params.isNew ? 'admin_added' : params.active ? 'admin_updated' : 'admin_deactivated',
    actorEmail: params.actorEmail.slice(0, 160),
    actorRole: 'super_admin',
    targetId: params.uid.trim(),
    details: `${params.email} role=${params.role}, active=${params.active}`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${params.uid}`);
  }
}

export async function saveSystemSettingsBySuperAdmin(params: {
  rateLimitPerMinute: number;
  maxUploadMb: number;
  allowDemoFallback: boolean;
  retentionDays: number;
  maintenanceBanner: string;
  actorEmail: string;
}): Promise<void> {
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  batch.set(doc(db, 'system_settings', 'global_config'), {
    settingId: 'global_config',
    rateLimitPerMinute: params.rateLimitPerMinute,
    maxUploadMb: params.maxUploadMb,
    allowDemoFallback: params.allowDemoFallback,
    retentionDays: params.retentionDays,
    maintenanceBanner: params.maintenanceBanner.trim().slice(0, 400),
    updatedBy: params.actorEmail.slice(0, 160),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: 'settings_updated',
    actorEmail: params.actorEmail.slice(0, 160),
    actorRole: 'super_admin',
    targetId: 'global_config',
    details: `RateLimit=${params.rateLimitPerMinute}/min, MaxUpload=${params.maxUploadMb}MB, Retention=${params.retentionDays}d`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'system_settings/global_config');
  }
}
