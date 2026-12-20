import crypto from 'crypto';
import type { DeepResearchResult, SupportedLanguage } from '../ai/types.ts';

export type ResearchRequestStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ServerResearchRequestRecord {
  requestId: string;
  referenceCode: string;
  farmerName?: string;
  contactInfo?: string;
  topic: string;
  subject: string;
  state: string;
  district: string;
  question: string;
  language: SupportedLanguage;
  consentGiven: boolean;
  hasAttachment: boolean;
  status: ResearchRequestStatus;
  result?: DeepResearchResult;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

const MAX_REQUESTS = 500;
const requestStore = new Map<string, ServerResearchRequestRecord>();

function generateReferenceCode(): string {
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FSR-${new Date().getFullYear()}-${random}`;
}

export function createResearchRequestRecord(params: {
  farmerName?: string;
  contactInfo?: string;
  topic: string;
  subject: string;
  state: string;
  district: string;
  question: string;
  language: SupportedLanguage;
  consentGiven: boolean;
  hasAttachment: boolean;
}): ServerResearchRequestRecord {
  const now = new Date().toISOString();
  const requestId = `res_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
  const referenceCode = generateReferenceCode();

  const record: ServerResearchRequestRecord = {
    requestId,
    referenceCode,
    farmerName: params.farmerName,
    contactInfo: params.contactInfo,
    topic: params.topic,
    subject: params.subject,
    state: params.state,
    district: params.district,
    question: params.question,
    language: params.language,
    consentGiven: params.consentGiven,
    hasAttachment: params.hasAttachment,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  if (requestStore.size >= MAX_REQUESTS) {
    const oldestKey = requestStore.keys().next().value;
    if (oldestKey) requestStore.delete(oldestKey);
  }
  requestStore.set(referenceCode, record);
  return record;
}

export function updateResearchRequestStatus(
  referenceCode: string,
  patch: Partial<Pick<ServerResearchRequestRecord, 'status' | 'result' | 'errorMessage'>>
): ServerResearchRequestRecord | null {
  const existing = requestStore.get(referenceCode);
  if (!existing) return null;
  const updated: ServerResearchRequestRecord = {
    ...existing,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  requestStore.set(referenceCode, updated);
  return updated;
}

export function getResearchRequestByRef(referenceCode: string): ServerResearchRequestRecord | null {
  const norm = referenceCode.trim().toUpperCase();
  return requestStore.get(norm) || null;
}

export function listResearchRequests(limit = 50): ServerResearchRequestRecord[] {
  return Array.from(requestStore.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, Math.max(1, Math.min(200, limit)));
}

export function getResearchRequestStats() {
  const all = Array.from(requestStore.values());
  return {
    total: all.length,
    pending: all.filter((r) => r.status === 'pending').length,
    processing: all.filter((r) => r.status === 'processing').length,
    completed: all.filter((r) => r.status === 'completed').length,
    failed: all.filter((r) => r.status === 'failed').length,
  };
}
