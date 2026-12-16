import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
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
  AuditLogDoc,
  FarmerRecordDoc,
  RdAccessRequestDoc,
  ResearchInsightDoc,
  SavedConsultationReceipt,
  SupportedLanguage,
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
  if (params.pinCode?.trim() && /^[0-9]{6}$/.test(params.pinCode.trim())) {
    farmerPayload.pinCode = params.pinCode.trim();
  }
  if (insightId) farmerPayload.researchInsightId = insightId;

  batch.set(farmerRef, farmerPayload);

  // Layer B: strictly PII-free anonymised research record, created ONLY with explicit consent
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
      if (snap.exists() && snap.data()?.outcomeStatus === 'pending') {
        batch.update(insightRef, {
          outcomeStatus: params.feedbackStatus,
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Proceed with private record feedback update even if insight already updated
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

export async function withdrawConsentAndErasePii(recordId: string): Promise<void> {
  const path = `farmer_records/${recordId}`;
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  batch.update(doc(db, 'farmer_records', recordId), {
    consentWithdrawn: true,
    consentResearchSharing: false,
    farmerName: '',
    village: '',
    pinCode: '',
    problemDescription: '[Erased by farmer consent withdrawal]',
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: 'consent_withdrawn',
    actorEmail: 'farmer_self_service',
    targetId: recordId,
    details: 'Farmer withdrew research consent and cleared optional personal fields.',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAnonymisedInsights(maxCount = 80): Promise<ResearchInsightDoc[]> {
  const path = 'research_insights';
  try {
    const q = query(
      collection(db, path),
      where('isAnonymised', '==', true),
      where('containsPii', '==', false),
      orderBy('createdAt', 'desc'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ResearchInsightDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitRdAccessRequest(params: {
  organisationName: string;
  organisationType: string;
  contactName: string;
  contactEmail: string;
  researchPurpose: string;
  targetRegions: string;
}): Promise<string> {
  const requestId = generateSecureId('rdreq', 18);
  const path = `rd_access_requests/${requestId}`;
  try {
    await setDoc(doc(db, 'rd_access_requests', requestId), {
      requestId,
      organisationName: params.organisationName.trim().slice(0, 200),
      organisationType: params.organisationType,
      contactName: params.contactName.trim().slice(0, 120),
      contactEmail: params.contactEmail.trim().slice(0, 160),
      researchPurpose: params.researchPurpose.trim().slice(0, 1500),
      targetRegions: params.targetRegions.trim().slice(0, 300),
      agreedToEthicsCharter: true,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function signInWithGoogleForAdmin(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function fetchAdminDashboardData(): Promise<{
  farmerRecords: FarmerRecordDoc[];
  researchInsights: ResearchInsightDoc[];
  rdRequests: RdAccessRequestDoc[];
  auditLogs: AuditLogDoc[];
}> {
  try {
    const [farmerSnap, insightSnap, rdSnap, logSnap] = await Promise.all([
      getDocs(query(collection(db, 'farmer_records'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(
        query(
          collection(db, 'research_insights'),
          where('isAnonymised', '==', true),
          where('containsPii', '==', false),
          orderBy('createdAt', 'desc'),
          limit(100)
        )
      ),
      getDocs(query(collection(db, 'rd_access_requests'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(50))),
    ]);

    return {
      farmerRecords: farmerSnap.docs.map((d) => d.data() as FarmerRecordDoc),
      researchInsights: insightSnap.docs.map((d) => d.data() as ResearchInsightDoc),
      rdRequests: rdSnap.docs.map((d) => d.data() as RdAccessRequestDoc),
      auditLogs: logSnap.docs.map((d) => d.data() as AuditLogDoc),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
  }
}

export async function reviewRdAccessRequest(params: {
  requestId: string;
  decision: 'approved' | 'rejected';
  reviewerEmail: string;
}): Promise<void> {
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  batch.update(doc(db, 'rd_access_requests', params.requestId), {
    status: params.decision,
    reviewedBy: params.reviewerEmail.slice(0, 160),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: params.decision === 'approved' ? 'rd_request_approved' : 'rd_request_rejected',
    actorEmail: params.reviewerEmail.slice(0, 160),
    targetId: params.requestId,
    details: `R&D dataset request ${params.decision} by administrator.`,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rd_access_requests/${params.requestId}`);
  }
}

export async function logDatasetExportAudit(actorEmail: string, recordCount: number): Promise<void> {
  const logId = generateSecureId('log', 18);
  try {
    await setDoc(doc(db, 'audit_logs', logId), {
      logId,
      action: 'dataset_export',
      actorEmail: actorEmail.slice(0, 160),
      targetId: 'research_insights',
      details: `Exported ${recordCount} PII-free anonymised research records as CSV.`,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `audit_logs/${logId}`);
  }
}

export async function removeResearchInsightByAdmin(insightId: string, actorEmail: string): Promise<void> {
  const logId = generateSecureId('log', 18);
  const batch = writeBatch(db);
  batch.delete(doc(db, 'research_insights', insightId));
  batch.set(doc(db, 'audit_logs', logId), {
    logId,
    action: 'record_deleted',
    actorEmail: actorEmail.slice(0, 160),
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

export async function syncAdminUserRecord(user: User): Promise<void> {
  if (!user.email) return;
  try {
    await updateDoc(doc(db, 'admins', user.uid), {
      email: user.email,
      role: 'admin',
    });
  } catch {
    // Only pre-authorized or bootstrapped email creates/updates when rules permit
    try {
      await setDoc(doc(db, 'admins', user.uid), {
        uid: user.uid,
        email: user.email,
        role: 'admin',
        createdAt: serverTimestamp(),
      });
    } catch {
      // Non-admin sign-in silently handled by UI authorization check
    }
  }
}
