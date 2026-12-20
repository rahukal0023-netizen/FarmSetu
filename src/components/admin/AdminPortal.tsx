import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Globe2,
  KeyRound,
  Lock,
  LogOut,
  Menu,
  Newspaper,
  Plus,
  RefreshCw,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { BLOG_CATEGORIES, BLOG_CATEGORY_LABELS } from '../../data/farmingBlogs';
import { INDIA_STATES_AND_UTS } from '../../data/indiaLocations';
import {
  auth,
  exportResearchCsvOnServer,
  fetchAdminPortalCollections,
  fetchAdminTelemetryOnServer,
  generateKnowledgeDraftOnServer,
  removeBlogArticle,
  removeKnowledgeEntry,
  removeResearchInsightByAdmin,
  saveAdminUserBySuperAdmin,
  saveSystemSettingsBySuperAdmin,
  sendAdminPasswordReset,
  signInAdminWithEmail,
  signOutAdmin,
  upsertBlogArticle,
  upsertKnowledgeEntry,
  verifyAdminSessionOnServer,
  type VerifiedAdminProfile,
} from '../../lib/firebase';
import {
  AVAILABLE_LANGUAGES,
  getUiStrings,
  readStoredLanguage,
  saveStoredLanguage,
} from '../../i18n';
import type {
  AIProviderInfo,
  AdminRole,
  AdminUserDoc,
  AuditLogDoc,
  BlogArticleDoc,
  BlogCategory,
  FarmerRecordDoc,
  KnowledgeEntryDoc,
  ResearchInsightDoc,
  SupportedLanguage,
  SystemSettingsDoc,
} from '../../types/farmsetu';
import { DailyTrendChart, HorizontalMetricBars, ProportionDonut } from './AdminCharts';
import { AdminOpsPanel } from './AdminOpsPanel';

type AdminTab =
  | 'overview'
  | 'ops'
  | 'blogs'
  | 'consultations'
  | 'insights'
  | 'knowledge'
  | 'ai'
  | 'admins'
  | 'settings'
  | 'audit';

interface ServerTelemetryPayload {
  providers: AIProviderInfo[];
  usage: {
    totalAiRequests: number;
    diagnoseCalls: number;
    reportCalls: number;
    cropDiscoveryCalls: number;
    askAssistantCalls?: number;
    translateCalls?: number;
    translateCacheHits?: number;
    weatherLookups: number;
    demoFallbackCalls: number;
    estimatedInputTokens: number;
    estimatedOutputTokens: number;
    estimatedCostInr: number;
    lastError: string | null;
  };
  rateLimit: { windowMs: number; maxRequestsPerIp: number };
  maxUploadBytes: number;
}

const MIN_COHORT_THRESHOLD = 10;

const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  research_admin: 'Research Administrator',
  data_analyst: 'Data Analyst',
  support_admin: 'Support Administrator',
};

function toDateSafe(ts: unknown): Date | null {
  if (!ts) return null;
  if (ts instanceof Date) return ts;
  if (typeof ts === 'string' || typeof ts === 'number') {
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof ts === 'object') {
    const rec = ts as { toDate?: () => Date; seconds?: number };
    if (typeof rec.toDate === 'function') return rec.toDate();
    if (typeof rec.seconds === 'number') return new Date(rec.seconds * 1000);
  }
  return null;
}

function formatDateTime(ts: unknown): string {
  const d = toDateSafe(ts);
  if (!d) return '--';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function estimateCollectionBytes(docs: unknown[]): number {
  try {
    return new Blob([JSON.stringify(docs)]).size;
  } catch {
    return JSON.stringify(docs).length;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface AdminPortalProps {
  language?: SupportedLanguage;
  onLanguageChange?: (lang: SupportedLanguage) => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  language: languageProp,
  onLanguageChange,
}) => {
  const [localLanguage, setLocalLanguage] = useState<SupportedLanguage>(() => readStoredLanguage());
  const activeLanguage: SupportedLanguage = languageProp ?? localLanguage;
  const handleLangSwitch = (next: SupportedLanguage) => {
    setLocalLanguage(next);
    saveStoredLanguage(next);
    onLanguageChange?.(next);
  };
  const s = getUiStrings(activeLanguage);
  const adm = s.admin;

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [verifiedAdmin, setVerifiedAdmin] = useState<VerifiedAdminProfile | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Login / Reset UI state (zero hardcoded credentials)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  // Portal Navigation & Data
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [actionNotice, setActionNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [farmerRecords, setFarmerRecords] = useState<FarmerRecordDoc[]>([]);
  const [researchInsights, setResearchInsights] = useState<ResearchInsightDoc[]>([]);
  const [blogArticles, setBlogArticles] = useState<BlogArticleDoc[]>([]);
  const [knowledgeEntries, setKnowledgeEntries] = useState<KnowledgeEntryDoc[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserDoc[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettingsDoc | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogDoc[]>([]);
  const [telemetry, setTelemetry] = useState<ServerTelemetryPayload | null>(null);

  // Consultation Analytics Filters
  const [consultSearch, setConsultSearch] = useState('');
  const [consultStateFilter, setConsultStateFilter] = useState('');
  const [consultTypeFilter, setConsultTypeFilter] = useState('');
  const [consultConsentFilter, setConsultConsentFilter] = useState<'all' | 'consented' | 'withdrawn' | 'private'>('all');

  // Super Admin Consent & Insights Filters
  const [resStateFilter, setResStateFilter] = useState('');
  const [resDistrictFilter, setResDistrictFilter] = useState('');
  const [resCropFilter, setResCropFilter] = useState('');
  const [resCategoryFilter, setResCategoryFilter] = useState('');
  const [exportingCsv, setExportingCsv] = useState(false);

  // Blog CMS State
  const [blogEditingId, setBlogEditingId] = useState<string | undefined>(undefined);
  const [blogCategory, setBlogCategory] = useState<BlogCategory>('Organic farming');
  const [blogStatus, setBlogStatus] = useState<'draft' | 'published' | 'archived'>('published');
  const [blogPopular, setBlogPopular] = useState(false);
  const [blogReadTime, setBlogReadTime] = useState(4);
  const [blogSourceAttribution, setBlogSourceAttribution] = useState('ICAR / Krishi Vigyan Kendra');
  const [blogSourceUrl, setBlogSourceUrl] = useState('');
  const [blogTitleEn, setBlogTitleEn] = useState('');
  const [blogSummaryEn, setBlogSummaryEn] = useState('');
  const [blogBodyEn, setBlogBodyEn] = useState('');
  const [blogTitleHi, setBlogTitleHi] = useState('');
  const [blogSummaryHi, setBlogSummaryHi] = useState('');
  const [blogBodyHi, setBlogBodyHi] = useState('');
  const [blogTitleMr, setBlogTitleMr] = useState('');
  const [blogSummaryMr, setBlogSummaryMr] = useState('');
  const [blogBodyMr, setBlogBodyMr] = useState('');
  const [blogSaving, setBlogSaving] = useState(false);
  const [blogTranslating, setBlogTranslating] = useState(false);
  const [blogStatusFilter, setBlogStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');

  // Knowledge Management Form
  const [kbStatusFilter, setKbStatusFilter] = useState<'all' | 'verified' | 'under_review' | 'outdated'>('all');
  const [kbEditingId, setKbEditingId] = useState<string | undefined>(undefined);
  const [kbTitle, setKbTitle] = useState('');
  const [kbSourceType, setKbSourceType] = useState<'ICAR' | 'KVK' | 'Agricultural University' | 'CIBRC' | 'AI Draft'>('ICAR');
  const [kbCrop, setKbCrop] = useState('');
  const [kbRegion, setKbRegion] = useState('Pan-India');
  const [kbSummary, setKbSummary] = useState('');
  const [kbGuidance, setKbGuidance] = useState('');
  const [kbRefUrl, setKbRefUrl] = useState('');
  const [kbStatus, setKbStatus] = useState<'verified' | 'under_review' | 'outdated'>('under_review');
  const [kbAiGenerated, setKbAiGenerated] = useState(false);
  const [kbSaving, setKbSaving] = useState(false);
  const [aiDraftTopic, setAiDraftTopic] = useState('');
  const [aiDraftBusy, setAiDraftBusy] = useState(false);

  // Admin Management Form (Single-Super-Admin Launch Policy)
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>('super_admin');
  const [savingAdminUser, setSavingAdminUser] = useState(false);

  // System Settings Form (Super Admin)
  const [rateLimitVal, setRateLimitVal] = useState(25);
  const [maxUploadMbVal, setMaxUploadMbVal] = useState(5);
  const [allowDemoVal, setAllowDemoVal] = useState(true);
  const [retentionDaysVal, setRetentionDaysVal] = useState(365);
  const [maintenanceBannerVal, setMaintenanceBannerVal] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  // Audit Log Filter
  const [auditSearch, setAuditSearch] = useState('');

  const loadAllAdminData = useCallback(async (user: User, profile: VerifiedAdminProfile) => {
    setLoadingData(true);
    try {
      const [collections, serverTel] = await Promise.all([
        fetchAdminPortalCollections(profile.role),
        fetchAdminTelemetryOnServer(user),
      ]);
      setFarmerRecords(collections.farmerRecords);
      setResearchInsights(collections.researchInsights);
      setBlogArticles(collections.blogArticles || []);
      setKnowledgeEntries(collections.knowledgeEntries);
      setAdminUsers(collections.adminUsers);
      setSystemSettings(collections.systemSettings);
      setAuditLogs(collections.auditLogs);
      setTelemetry(serverTel as ServerTelemetryPayload);

      if (collections.systemSettings) {
        setRateLimitVal(collections.systemSettings.rateLimitPerMinute);
        setMaxUploadMbVal(collections.systemSettings.maxUploadMb);
        setAllowDemoVal(collections.systemSettings.allowDemoFallback);
        setRetentionDaysVal(collections.systemSettings.retentionDays);
        setMaintenanceBannerVal(collections.systemSettings.maintenanceBanner || '');
      }
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to fetch administrator datasets.',
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setVerifiedAdmin(null);
        setAuthChecking(false);
        return;
      }
      try {
        const profile = await verifyAdminSessionOnServer(user);
        setVerifiedAdmin(profile);
        setAuthError(null);
        await loadAllAdminData(user, profile);
      } catch (err) {
        await signOutAdmin().catch(() => undefined);
        setVerifiedAdmin(null);
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Administrator session could not be verified on server.'
        );
      } finally {
        setAuthChecking(false);
      }
    });
    return () => unsub();
  }, [loadAllAdminData]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    if (!email.trim() || (!resetMode && !password)) {
      setAuthError('Please enter your administrator email and password.');
      return;
    }
    setAuthBusy(true);
    try {
      if (resetMode) {
        await sendAdminPasswordReset(email);
        setAuthSuccess(
          'If an administrator account matches that email, Firebase has sent a password reset link.'
        );
        setResetMode(false);
      } else {
        const user = await signInAdminWithEmail(email, password);
        const profile = await verifyAdminSessionOnServer(user);
        setVerifiedAdmin(profile);
        setPassword('');
        await loadAllAdminData(user, profile);
      }
    } catch (err) {
      await signOutAdmin().catch(() => undefined);
      setVerifiedAdmin(null);
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Confirm Email/Password credentials and active /admins/{uid} role.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    setVerifiedAdmin(null);
    setFirebaseUser(null);
  };

  // --- Computed Analytics Metrics ---
  const analytics = useMemo(() => {
    // Use farmerRecords if available (all roles except data_analyst), otherwise researchInsights as base series
    const sourceRecords =
      verifiedAdmin?.role === 'data_analyst' ? researchInsights : farmerRecords;

    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const sevenDaysMs = 7 * oneDayMs;
    const thirtyDaysMs = 30 * oneDayMs;

    let dailyCount = 0;
    let weeklyCount = 0;
    let monthlyCount = 0;

    // 14-day timeline
    const dayBuckets: Array<{ key: string; dateLabel: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now - i * oneDayMs);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      dayBuckets.push({ key, dateLabel: label, count: 0 });
    }

    const stateCounts = new Map<string, number>();
    const districtCounts = new Map<string, number>();
    const cropCounts = new Map<string, number>();
    const issueCounts = new Map<string, number>();
    const solutionCounts = new Map<string, number>();
    const confidenceCounts = new Map<string, number>();

    let soilConsultations = 0;
    let waterConsultations = 0;
    let cropConsultations = 0;
    let consentedCount = 0;
    let withdrawnCount = 0;
    let privateOnlyCount = 0;

    let feedbackProvided = 0;
    let positiveOutcomes = 0;

    for (const rec of sourceRecords) {
      const created = toDateSafe(rec.createdAt);
      if (created) {
        const age = now - created.getTime();
        if (age <= oneDayMs) dailyCount += 1;
        if (age <= sevenDaysMs) weeklyCount += 1;
        if (age <= thirtyDaysMs) monthlyCount += 1;
        const iso = created.toISOString().slice(0, 10);
        const bucket = dayBuckets.find((b) => b.key === iso);
        if (bucket) bucket.count += 1;
      }

      const st = String(rec.state || 'Unknown');
      const dist = `${rec.district || 'Unknown'} (${st})`;
      const crop = String(rec.crop || 'Unspecified');
      stateCounts.set(st, (stateCounts.get(st) || 0) + 1);
      districtCounts.set(dist, (districtCounts.get(dist) || 0) + 1);
      cropCounts.set(crop, (cropCounts.get(crop) || 0) + 1);

      const conf = String(rec.confidenceLevel || 'moderate');
      confidenceCounts.set(conf, (confidenceCounts.get(conf) || 0) + 1);
    }

    // Farmer-layer specific stats
    for (const f of farmerRecords) {
      if (f.consultationType === 'soil_report') soilConsultations += 1;
      else if (f.consultationType === 'water_report') waterConsultations += 1;
      else cropConsultations += 1;

      if (f.consentWithdrawn) withdrawnCount += 1;
      else if (f.consentResearchSharing) consentedCount += 1;
      else privateOnlyCount += 1;

      if (f.feedbackStatus && f.feedbackStatus !== 'none') {
        feedbackProvided += 1;
        if (f.feedbackStatus === 'implemented' || f.feedbackStatus === 'resolved') {
          positiveOutcomes += 1;
        }
      }

      const sol = f.recommendedOption || 'solution_a';
      solutionCounts.set(sol, (solutionCounts.get(sol) || 0) + 1);
    }

    // Research-layer issue & soil/water stats (always available to all roles)
    for (const r of researchInsights) {
      if (r.primaryIssue) {
        issueCounts.set(r.primaryIssue, (issueCounts.get(r.primaryIssue) || 0) + 1);
      }
      if (verifiedAdmin?.role === 'data_analyst') {
        if (r.category === 'soil_health') soilConsultations += 1;
        else if (r.category === 'water_quality') waterConsultations += 1;
        else cropConsultations += 1;

        const sol = r.recommendedSolution || 'solution_a';
        solutionCounts.set(sol, (solutionCounts.get(sol) || 0) + 1);

        if (r.outcomeStatus && r.outcomeStatus !== 'pending') {
          feedbackProvided += 1;
          if (r.outcomeStatus === 'implemented' || r.outcomeStatus === 'resolved') {
            positiveOutcomes += 1;
          }
        }
      }
    }

    const toTopBars = (m: Map<string, number>, max = 7) =>
      Array.from(m.entries())
        .filter(([, value]) => value >= MIN_COHORT_THRESHOLD)
        .sort((a, b) => b[1] - a[1])
        .slice(0, max)
        .map(([label, value]) => ({ label, value }));

    const totalDocsCount =
      farmerRecords.length +
      researchInsights.length +
      blogArticles.length +
      knowledgeEntries.length +
      adminUsers.length +
      auditLogs.length +
      (systemSettings ? 1 : 0);

    const storageFootprintBytes =
      estimateCollectionBytes(farmerRecords) +
      estimateCollectionBytes(researchInsights) +
      estimateCollectionBytes(blogArticles) +
      estimateCollectionBytes(knowledgeEntries) +
      estimateCollectionBytes(adminUsers) +
      estimateCollectionBytes(auditLogs);

    const feedbackSuccessRate =
      feedbackProvided > 0 ? Math.round((positiveOutcomes / feedbackProvided) * 100) : 0;

    return {
      totalConsultations: sourceRecords.length,
      dailyCount,
      weeklyCount,
      monthlyCount,
      dayBuckets,
      stateBars: toTopBars(stateCounts, 8),
      districtBars: toTopBars(districtCounts, 8),
      cropBars: toTopBars(cropCounts, 8),
      issueBars: toTopBars(issueCounts, 8),
      solutionBars: Array.from(solutionCounts.entries()).map(([k, v]) => ({
        label:
          k === 'solution_a'
            ? 'Solution A (Low-Cost Immediate)'
            : k === 'solution_b'
            ? 'Solution B (Scientific / Lab-Guided)'
            : 'KVK Expert Escalation',
        value: v,
      })),
      confidenceBars: Array.from(confidenceCounts.entries()).map(([k, v]) => ({
        label: k.replace(/_/g, ' ').toUpperCase(),
        value: v,
      })),
      soilConsultations,
      waterConsultations,
      cropConsultations,
      consentedCount,
      withdrawnCount,
      privateOnlyCount,
      feedbackProvided,
      positiveOutcomes,
      feedbackSuccessRate,
      totalDocsCount,
      storageFootprintBytes,
    };
  }, [
    verifiedAdmin?.role,
    farmerRecords,
    researchInsights,
    blogArticles,
    knowledgeEntries,
    adminUsers,
    auditLogs,
    systemSettings,
  ]);

  // --- Filtered Datasets ---
  const filteredConsultations = useMemo(() => {
    const q = consultSearch.trim().toLowerCase();
    return farmerRecords.filter((r) => {
      if (consultStateFilter && r.state !== consultStateFilter) return false;
      if (consultTypeFilter && r.consultationType !== consultTypeFilter) return false;
      if (consultConsentFilter === 'consented' && (!r.consentResearchSharing || r.consentWithdrawn)) return false;
      if (consultConsentFilter === 'withdrawn' && !r.consentWithdrawn) return false;
      if (consultConsentFilter === 'private' && (r.consentResearchSharing || r.consentWithdrawn)) return false;
      if (q) {
        const hay = `${r.receiptCode} ${r.crop || ''} ${r.district} ${r.state} ${r.problemDescription || ''} ${r.diagnosisSummary || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [farmerRecords, consultSearch, consultStateFilter, consultTypeFilter, consultConsentFilter]);

  const filteredResearchInsights = useMemo(() => {
    return researchInsights.filter((r) => {
      if (resStateFilter && r.state !== resStateFilter) return false;
      if (resDistrictFilter && !r.district.toLowerCase().includes(resDistrictFilter.toLowerCase())) return false;
      if (resCropFilter && !r.crop.toLowerCase().includes(resCropFilter.toLowerCase())) return false;
      if (resCategoryFilter && r.category !== resCategoryFilter) return false;
      return true;
    });
  }, [researchInsights, resStateFilter, resDistrictFilter, resCropFilter, resCategoryFilter]);

  // K-anonymity cohort aggregator (k >= 10 privacy guard with small-count anti-differencing)
  const cohortPrivacySummary = useMemo(() => {
    const groups = new Map<
      string,
      {
        state: string;
        district: string;
        crop: string;
        category: string;
        count: number;
        resolvedCount: number;
      }
    >();

    for (const r of filteredResearchInsights) {
      const key = `${r.state}|${r.district}|${r.crop}|${r.category}`;
      const existing = groups.get(key) || {
        state: r.state,
        district: r.district,
        crop: r.crop,
        category: r.category,
        count: 0,
        resolvedCount: 0,
      };
      existing.count += 1;
      if (r.outcomeStatus === 'resolved' || r.outcomeStatus === 'implemented') {
        existing.resolvedCount += 1;
      }
      groups.set(key, existing);
    }

    const visibleCohorts: Array<{
      state: string;
      district: string;
      crop: string;
      category: string;
      count: number;
      resolvedCount: number;
    }> = [];
    let hasSuppressedCohorts = false;

    for (const g of groups.values()) {
      if (g.count >= MIN_COHORT_THRESHOLD) {
        visibleCohorts.push(g);
      } else {
        hasSuppressedCohorts = true;
      }
    }

    visibleCohorts.sort((a, b) => b.count - a.count);
    const belowThresholdFiltered =
      filteredResearchInsights.length > 0 && filteredResearchInsights.length < MIN_COHORT_THRESHOLD;

    return { visibleCohorts, hasSuppressedCohorts, belowThresholdFiltered };
  }, [filteredResearchInsights]);

  const filteredBlogs = useMemo(() => {
    if (blogStatusFilter === 'all') return blogArticles;
    return blogArticles.filter((b) => b.status === blogStatusFilter);
  }, [blogArticles, blogStatusFilter]);

  const filteredKnowledge = useMemo(() => {
    if (kbStatusFilter === 'all') return knowledgeEntries;
    return knowledgeEntries.filter((k) => k.status === kbStatusFilter);
  }, [knowledgeEntries, kbStatusFilter]);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter((l) =>
      `${l.action} ${l.actorEmail} ${l.actorRole || ''} ${l.targetId} ${l.details || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [auditLogs, auditSearch]);

  // --- Action Handlers ---
  const handleServerCsvExport = async () => {
    if (!firebaseUser) return;
    setExportingCsv(true);
    setActionNotice(null);
    try {
      const res = await exportResearchCsvOnServer(firebaseUser, {
        state: resStateFilter || undefined,
        district: resDistrictFilter || undefined,
        crop: resCropFilter || undefined,
        category: resCategoryFilter || undefined,
      });
      const blob = new Blob([res.csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farmsetu-anonymised-research-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setActionNotice({
        type: 'ok',
        text: `Exported ${res.cohortCount ?? 0} privacy-safe cohorts (${res.recordCount} records, n >= ${res.minCohortThreshold ?? MIN_COHORT_THRESHOLD}${res.suppressedSmallCohorts ? '; cohorts < 10 suppressed' : ''}). Audit log recorded on server.`,
      });
      if (verifiedAdmin) await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Server CSV export failed.',
      });
    } finally {
      setExportingCsv(false);
    }
  };

  const handleDeleteInsight = async (insightId: string) => {
    if (!firebaseUser || !verifiedAdmin) return;
    try {
      await removeResearchInsightByAdmin(insightId, verifiedAdmin.email, verifiedAdmin.role);
      setActionNotice({ type: 'ok', text: `Insight ${insightId} deleted and audit logged.` });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const handleSaveKnowledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !verifiedAdmin) return;
    setKbSaving(true);
    setActionNotice(null);
    try {
      const enforcedStatus =
        verifiedAdmin.role === 'support_admin' ? 'under_review' : kbStatus;
      await upsertKnowledgeEntry({
        entryId: kbEditingId,
        title: kbTitle,
        sourceType: kbSourceType,
        crop: kbCrop,
        region: kbRegion,
        summary: kbSummary,
        treatmentGuidance: kbGuidance,
        referenceUrl: kbRefUrl,
        status: enforcedStatus,
        aiGenerated: kbAiGenerated,
        actorEmail: verifiedAdmin.email,
        actorRole: verifiedAdmin.role,
      });
      setKbEditingId(undefined);
      setKbTitle('');
      setKbCrop('');
      setKbRegion('Pan-India');
      setKbSummary('');
      setKbGuidance('');
      setKbRefUrl('');
      setKbStatus('under_review');
      setKbAiGenerated(false);
      setActionNotice({ type: 'ok', text: 'Knowledge base publication saved and audit logged.' });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save knowledge entry.',
      });
    } finally {
      setKbSaving(false);
    }
  };

  const handleGenerateAiDraft = async () => {
    if (!firebaseUser || !aiDraftTopic.trim() || !kbCrop.trim()) {
      setActionNotice({
        type: 'err',
        text: 'Enter both a Target Crop and a Topic/Disease to generate an AI knowledge draft.',
      });
      return;
    }
    setAiDraftBusy(true);
    setActionNotice(null);
    try {
      const draft = await generateKnowledgeDraftOnServer(firebaseUser, {
        topic: aiDraftTopic.trim(),
        crop: kbCrop.trim(),
        region: kbRegion.trim() || 'Pan-India',
      });
      setKbTitle(draft.title);
      setKbSummary(draft.summary);
      setKbGuidance(draft.treatmentGuidance);
      setKbSourceType('AI Draft');
      setKbStatus('under_review');
      setKbAiGenerated(true);
      setActionNotice({
        type: 'ok',
        text: `AI draft generated (${draft.referenceHint}). Review carefully before marking Verified.`,
      });
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'AI draft generation failed.',
      });
    } finally {
      setAiDraftBusy(false);
    }
  };

  const handleQuickKnowledgeStatus = async (
    entry: KnowledgeEntryDoc,
    nextStatus: 'verified' | 'under_review' | 'outdated'
  ) => {
    if (!firebaseUser || !verifiedAdmin) return;
    try {
      await upsertKnowledgeEntry({
        entryId: entry.entryId,
        title: entry.title,
        sourceType: entry.sourceType,
        crop: entry.crop,
        region: entry.region,
        summary: entry.summary,
        treatmentGuidance: entry.treatmentGuidance,
        referenceUrl: entry.referenceUrl,
        status: nextStatus,
        aiGenerated: entry.aiGenerated,
        actorEmail: verifiedAdmin.email,
        actorRole: verifiedAdmin.role,
      });
      setActionNotice({ type: 'ok', text: `Knowledge entry marked ${nextStatus}.` });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({ type: 'err', text: err instanceof Error ? err.message : 'Update failed.' });
    }
  };

  const handleDeleteKnowledge = async (entryId: string) => {
    if (!firebaseUser || !verifiedAdmin) return;
    try {
      await removeKnowledgeEntry(entryId, verifiedAdmin.email, verifiedAdmin.role);
      setActionNotice({ type: 'ok', text: 'Knowledge entry deleted.' });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const resetBlogForm = () => {
    setBlogEditingId(undefined);
    setBlogCategory('Organic farming');
    setBlogStatus('published');
    setBlogPopular(false);
    setBlogReadTime(4);
    setBlogSourceAttribution('ICAR / Krishi Vigyan Kendra');
    setBlogSourceUrl('');
    setBlogTitleEn('');
    setBlogSummaryEn('');
    setBlogBodyEn('');
    setBlogTitleHi('');
    setBlogSummaryHi('');
    setBlogBodyHi('');
    setBlogTitleMr('');
    setBlogSummaryMr('');
    setBlogBodyMr('');
  };

  const handleAutoTranslateBlog = async () => {
    if (!blogTitleEn.trim() || !blogSummaryEn.trim() || !blogBodyEn.trim()) {
      setActionNotice({
        type: 'err',
        text: 'Enter the English Title, Summary, and Article Body first before auto-drafting Hindi & Marathi.',
      });
      return;
    }
    setBlogTranslating(true);
    setActionNotice(null);
    try {
      const texts = [blogTitleEn.trim(), blogSummaryEn.trim(), blogBodyEn.trim()];
      const [hiResp, mrResp] = await Promise.all([
        fetch('/api/translate-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetLanguage: 'hi', texts }),
        }).then((r) => r.json()),
        fetch('/api/translate-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetLanguage: 'mr', texts }),
        }).then((r) => r.json()),
      ]);

      const hiMap = hiResp?.translations;
      if (hiMap && typeof hiMap === 'object' && !Array.isArray(hiMap) && !hiResp.fallback) {
        if (hiMap[texts[0]]) setBlogTitleHi(String(hiMap[texts[0]]));
        if (hiMap[texts[1]]) setBlogSummaryHi(String(hiMap[texts[1]]));
        if (hiMap[texts[2]]) setBlogBodyHi(String(hiMap[texts[2]]));
      }

      const mrMap = mrResp?.translations;
      if (mrMap && typeof mrMap === 'object' && !Array.isArray(mrMap) && !mrResp.fallback) {
        if (mrMap[texts[0]]) setBlogTitleMr(String(mrMap[texts[0]]));
        if (mrMap[texts[1]]) setBlogSummaryMr(String(mrMap[texts[1]]));
        if (mrMap[texts[2]]) setBlogBodyMr(String(mrMap[texts[2]]));
      }

      setActionNotice({
        type: hiResp?.fallback || mrResp?.fallback ? 'err' : 'ok',
        text:
          hiResp?.fallback || mrResp?.fallback
            ? 'Server AI translation fallback triggered—check GEMINI_API_KEY or enter translations manually.'
            : 'Hindi & Marathi drafts generated via cached AI translator. Review accuracy before publishing.',
      });
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to auto-translate article.',
      });
    } finally {
      setBlogTranslating(false);
    }
  };

  const handleSaveBlogArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !verifiedAdmin) return;
    setBlogSaving(true);
    setActionNotice(null);
    try {
      await upsertBlogArticle({
        articleId: blogEditingId,
        category: blogCategory,
        status: blogStatus,
        isPopular: blogPopular,
        readTimeMinutes: Math.max(1, Math.min(30, Number(blogReadTime) || 4)),
        sourceAttribution: blogSourceAttribution.trim() || 'ICAR / KVK',
        sourceUrl: blogSourceUrl.trim() || undefined,
        title: blogTitleEn.trim(),
        summary: blogSummaryEn.trim(),
        content: blogBodyEn.trim(),
        titleHi: blogTitleHi.trim() || undefined,
        summaryHi: blogSummaryHi.trim() || undefined,
        contentHi: blogBodyHi.trim() || undefined,
        titleMr: blogTitleMr.trim() || undefined,
        summaryMr: blogSummaryMr.trim() || undefined,
        contentMr: blogBodyMr.trim() || undefined,
        actorEmail: verifiedAdmin.email,
        actorRole: verifiedAdmin.role,
      });
      resetBlogForm();
      setActionNotice({ type: 'ok', text: 'Farmer knowledge article saved and audit logged.' });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save blog article.',
      });
    } finally {
      setBlogSaving(false);
    }
  };

  const handleDeleteBlogArticle = async (articleId: string) => {
    if (!firebaseUser || !verifiedAdmin) return;
    try {
      await removeBlogArticle(articleId, verifiedAdmin.email, verifiedAdmin.role);
      setActionNotice({ type: 'ok', text: 'Article deleted and audit logged.' });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !verifiedAdmin) return;
    if (!newAdminUid.trim() || !newAdminEmail.trim()) {
      setActionNotice({ type: 'err', text: 'Firebase Auth UID and Email are required.' });
      return;
    }
    setSavingAdminUser(true);
    setActionNotice(null);
    try {
      await saveAdminUserBySuperAdmin({
        uid: newAdminUid.trim(),
        email: newAdminEmail.trim(),
        displayName: newAdminName.trim() || newAdminEmail.trim().split('@')[0],
        role: newAdminRole,
        active: true,
        isNew: true,
        actorEmail: verifiedAdmin.email,
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      setActionNotice({ type: 'ok', text: 'Administrator role assigned and audit logged.' });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to register administrator.',
      });
    } finally {
      setSavingAdminUser(false);
    }
  };

  const handleUpdateExistingAdmin = async (
    target: AdminUserDoc,
    updates: { role?: AdminRole; active?: boolean }
  ) => {
    if (!firebaseUser || !verifiedAdmin) return;
    try {
      await saveAdminUserBySuperAdmin({
        uid: target.uid,
        email: target.email,
        displayName: target.displayName || target.email.split('@')[0],
        role: updates.role ?? target.role,
        active: updates.active ?? target.active,
        isNew: false,
        actorEmail: verifiedAdmin.email,
      });
      setActionNotice({
        type: 'ok',
        text: `Updated ${target.email} (${updates.role ?? target.role}, active=${String(
          updates.active ?? target.active
        )}).`,
      });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update administrator.',
      });
    }
  };

  const handleSaveSystemSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !verifiedAdmin) return;
    setSavingSettings(true);
    setActionNotice(null);
    try {
      await saveSystemSettingsBySuperAdmin({
        rateLimitPerMinute: Number(rateLimitVal),
        maxUploadMb: Number(maxUploadMbVal),
        allowDemoFallback: allowDemoVal,
        retentionDays: Number(retentionDaysVal),
        maintenanceBanner: maintenanceBannerVal,
        actorEmail: verifiedAdmin.email,
      });
      setActionNotice({ type: 'ok', text: 'System settings updated and audit logged.' });
      await loadAllAdminData(firebaseUser, verifiedAdmin);
    } catch (err) {
      setActionNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save system settings.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  // --- Loading Splash ---
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center p-6">
        <div className="bg-white border border-[#DCE2D7] rounded-2xl p-6 max-w-sm w-full text-center space-y-3">
          <ShieldCheck className="w-8 h-8 text-[#166534] mx-auto animate-pulse" />
          <p className="text-sm font-semibold text-[#18291E]">Verifying FarmSetu Admin Session</p>
          <p className="text-xs text-[#4E5D52]">Checking Firebase Authentication &amp; server RBAC registry...</p>
        </div>
      </div>
    );
  }

  // --- Separate Admin Login Screen (Email + Password only, NO self-registration) ---
  if (!verifiedAdmin || !firebaseUser) {
    return (
      <div className="min-h-screen bg-[#F3F5EE] text-[#18291E] flex flex-col justify-center py-10 px-4 sm:px-6">
        <div className="max-w-md w-full mx-auto space-y-5">
          <div className="flex items-center justify-between gap-2">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B4C40] hover:text-[#166534]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {adm.returnToSite}
            </a>
            <div className="inline-flex rounded-lg border border-[#CED6C8] bg-white p-0.5 text-[11px]">
              {AVAILABLE_LANGUAGES.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleLangSwitch(opt.code)}
                  className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                    activeLanguage === opt.code
                      ? 'bg-[#166534] text-white'
                      : 'text-[#3B4C40] hover:bg-[#F2F4EF]'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#DCE2D7] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#166534]">
                <Lock className="w-4 h-4" />
                <span>{adm.restrictedBadge}</span>
              </div>
              <h1 className="text-2xl font-bold text-[#18291E]">{adm.portalTitle}</h1>
              <p className="text-xs text-[#4E5D52] leading-relaxed">{adm.loginSubtitle}</p>
            </div>

            {authError && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3 text-xs text-[#166534] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  {adm.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@organisation.org"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm focus:outline-2 focus:outline-[#166534]"
                />
              </div>

              {!resetMode && (
                <div>
                  <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                    {adm.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm focus:outline-2 focus:outline-[#166534]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#4E5D52] hover:text-[#18291E] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authBusy ? adm.signingIn : resetMode ? adm.resetBtn : adm.signInBtn}
              </button>
            </form>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#ECEFE8]">
              <button
                type="button"
                onClick={() => {
                  setResetMode((m) => !m);
                  setAuthError(null);
                  setAuthSuccess(null);
                }}
                className="text-[#166534] font-medium hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {resetMode ? adm.backToLogin : adm.forgotPassword}
              </button>

              <button
                type="button"
                onClick={() => setShowSetupGuide((sg) => !sg)}
                className="text-[#4E5D52] hover:text-[#18291E] hover:underline cursor-pointer"
              >
                {adm.setupGuideBtn}
              </button>
            </div>

            {showSetupGuide && (
              <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-4 space-y-2 text-xs text-[#3B4C40]">
                <p className="font-semibold text-[#18291E]">Owner First-Admin Provisioning Steps:</p>
                <ol className="list-decimal pl-4 space-y-1 leading-relaxed">
                  <li>
                    In <strong>Firebase Console &gt; Authentication &gt; Sign-in method</strong>, enable <strong>Email/Password</strong>.
                  </li>
                  <li>
                    Under <strong>Authentication &gt; Users</strong>, click <strong>Add user</strong>, enter the owner email/password, and copy the generated <strong>User UID</strong>.
                  </li>
                  <li>
                    In <strong>Firestore Database</strong> (<code>ai-studio-57df8f57-cbf3-41de-bb03-4ce769634d22</code>), create document <code>admins/&lt;UID&gt;</code> with fields:
                    <code className="block mt-1 p-2 rounded bg-white border border-[#DCE2D7] text-[11px]">
                      uid, email, displayName, role: &quot;super_admin&quot;, active: true, createdAt, updatedAt
                    </code>
                  </li>
                  <li>Return here and sign in with that email and password.</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Authenticated Admin Workspace (Single-Super-Admin Launch Lock) ---
  const role = verifiedAdmin.role;
  const isSuperAdmin = role === 'super_admin';
  const canEditBlogs = isSuperAdmin;
  const canVerifyKnowledge = isSuperAdmin;
  const canEditKnowledge = isSuperAdmin;
  const canViewConsultations = isSuperAdmin;

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: adm.tabs.overview, icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'ops', label: adm.tabs.ops, icon: <RefreshCw className="w-4 h-4" /> },
    { id: 'blogs', label: adm.tabs.blogs, icon: <Newspaper className="w-4 h-4" /> },
    { id: 'consultations', label: adm.tabs.consultations, icon: <Activity className="w-4 h-4" /> },
    ...(isSuperAdmin
      ? [
          {
            id: 'insights' as const,
            label: adm.tabs.insights,
            icon: <Database className="w-4 h-4" />,
          },
        ]
      : []),
    { id: 'knowledge', label: adm.tabs.knowledge, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'ai', label: adm.tabs.ai, icon: <Cpu className="w-4 h-4" /> },
    { id: 'admins', label: adm.tabs.admins, icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: adm.tabs.settings, icon: <Settings className="w-4 h-4" /> },
    { id: 'audit', label: adm.tabs.audit, icon: <ScrollText className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F3F5EE] text-[#18291E] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-[#DCE2D7] shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-[#ECEFE8] space-y-1">
          <div className="flex items-center gap-2 text-[#166534] font-bold text-lg">
            <ShieldCheck className="w-5 h-5" />
            <span>FarmSetu Admin</span>
          </div>
          <p className="text-xs text-[#4E5D52] truncate">{verifiedAdmin.email}</p>
          <p className="text-[11px] font-semibold text-[#166534]">{ROLE_LABELS[role]}</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#166534] text-white'
                  : 'text-[#3B4C40] hover:bg-[#F2F4EF]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-[#ECEFE8] space-y-2">
          <a
            href="/"
            className="w-full min-h-[38px] px-3 rounded-xl border border-[#DCE2D7] text-xs font-medium text-[#3B4C40] hover:bg-[#F2F4EF] flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {adm.returnToSite}
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full min-h-[38px] px-3 rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {adm.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DCE2D7] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-[#DCE2D7] text-[#18291E] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#18291E] truncate">
                {navItems.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="text-[11px] text-[#4E5D52] truncate lg:hidden">
                {verifiedAdmin.email} · {ROLE_LABELS[role]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex rounded-lg border border-[#CED6C8] bg-[#FAF9F5] p-0.5 text-[11px]">
              {AVAILABLE_LANGUAGES.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleLangSwitch(opt.code)}
                  className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                    activeLanguage === opt.code
                      ? 'bg-[#166534] text-white'
                      : 'text-[#3B4C40] hover:bg-[#ECEFE8]'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => loadAllAdminData(firebaseUser, verifiedAdmin)}
              disabled={loadingData}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#DCE2D7] bg-[#FAF9F5] text-xs font-medium text-[#18291E] hover:bg-[#ECEFE8] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{s.common.refresh}</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="lg:hidden min-h-[38px] px-3 py-1.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-xs font-semibold text-[#991B1B] cursor-pointer"
            >
              {adm.signOut}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative w-72 max-w-[85vw] bg-white h-full p-4 flex flex-col justify-between z-10 shadow-xl">
              <div className="space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-[#ECEFE8]">
                  <span className="font-bold text-[#166534]">FarmSetu Admin</span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg border border-[#DCE2D7]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 ${
                        activeTab === item.id
                          ? 'bg-[#166534] text-white'
                          : 'text-[#3B4C40] hover:bg-[#F2F4EF]'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>
              <div className="space-y-2">
                <div className="flex rounded-lg border border-[#CED6C8] bg-[#FAF9F5] p-0.5 text-[11px]">
                  {AVAILABLE_LANGUAGES.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => handleLangSwitch(opt.code)}
                      className={`flex-1 px-2 py-1.5 rounded font-semibold cursor-pointer ${
                        activeLanguage === opt.code
                          ? 'bg-[#166534] text-white'
                          : 'text-[#3B4C40]'
                      }`}
                    >
                      {opt.nativeLabel}
                    </button>
                  ))}
                </div>
                <a
                  href="/"
                  className="min-h-[40px] px-3 rounded-xl border border-[#DCE2D7] text-xs font-medium text-center flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {adm.returnToSite}
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Notice Banner */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {actionNotice && (
            <div
              className={`rounded-xl p-3.5 border text-xs sm:text-sm flex items-center justify-between gap-3 ${
                actionNotice.type === 'ok'
                  ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              }`}
            >
              <span>{actionNotice.text}</span>
              <button
                type="button"
                onClick={() => setActionNotice(null)}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 1. OVERVIEW DASHBOARD */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top KPI Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Total Consultations</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {analytics.totalConsultations}
                  </p>
                  <p className="text-[11px] text-[#166534] font-mono-tabular">
                    24h: {analytics.dailyCount} · 7d: {analytics.weeklyCount} · 30d: {analytics.monthlyCount}
                  </p>
                </div>

                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Soil &amp; Water Reports</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {analytics.soilConsultations + analytics.waterConsultations}
                  </p>
                  <p className="text-[11px] text-[#4E5D52] font-mono-tabular">
                    Soil: {analytics.soilConsultations} · Water: {analytics.waterConsultations} · Crop: {analytics.cropConsultations}
                  </p>
                </div>

                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Farmer Outcome Rate</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#166534]">
                    {analytics.feedbackSuccessRate}%
                  </p>
                  <p className="text-[11px] text-[#4E5D52] font-mono-tabular">
                    {analytics.positiveOutcomes}/{analytics.feedbackProvided} resolved/implemented
                  </p>
                </div>

                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs text-[#4E5D52]">AI API Usage &amp; Est. Cost</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    ₹{telemetry?.usage.estimatedCostInr?.toFixed(2) ?? '0.00'}
                  </p>
                  <p className="text-[11px] text-[#4E5D52] font-mono-tabular">
                    Live calls: {telemetry?.usage.totalAiRequests ?? 0} · Demo: {telemetry?.usage.demoFallbackCalls ?? 0}
                  </p>
                </div>
              </div>

              {/* Charts Row 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <DailyTrendChart data={analytics.dayBuckets} title="Daily Consultation Volume" />
                </div>
                <div className="lg:col-span-5">
                  <ProportionDonut
                    title="Research Consent Breakdown"
                    segments={[
                      {
                        label: 'Consented (Layer B)',
                        value:
                          verifiedAdmin.role === 'data_analyst'
                            ? researchInsights.length
                            : analytics.consentedCount,
                        color: '#166534',
                      },
                      {
                        label: 'Private Only',
                        value: analytics.privateOnlyCount,
                        color: '#9CA3AF',
                      },
                      {
                        label: 'Withdrawn / Erased',
                        value: analytics.withdrawnCount,
                        color: '#DC2626',
                      },
                    ]}
                  />
                </div>
              </div>

              {/* Charts Row 2 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <HorizontalMetricBars
                  title="State-Wise Activity"
                  items={analytics.stateBars}
                  barColor="#166534"
                />
                <HorizontalMetricBars
                  title="District-Wise Hotspots"
                  items={analytics.districtBars}
                  barColor="#15803D"
                />
                <HorizontalMetricBars
                  title="Crop-Wise Problems"
                  items={analytics.cropBars}
                  barColor="#B45309"
                />
              </div>

              {/* Charts Row 3 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <HorizontalMetricBars
                  title="Most Reported Diseases & Issues"
                  items={analytics.issueBars}
                  barColor="#991B1B"
                />
                <HorizontalMetricBars
                  title="Recommended Solutions Mix"
                  items={analytics.solutionBars}
                  barColor="#0F766E"
                />
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#18291E]">
                    Database Storage &amp; Governance Footprint
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-[#ECEFE8]">
                      <span className="text-[#4E5D52]">Total Loaded Documents</span>
                      <span className="font-mono-tabular font-semibold">{analytics.totalDocsCount}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#ECEFE8]">
                      <span className="text-[#4E5D52]">Estimated Active Payload</span>
                      <span className="font-mono-tabular font-semibold">
                        {formatBytes(analytics.storageFootprintBytes)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#ECEFE8]">
                      <span className="text-[#4E5D52]">Verified Knowledge Entries</span>
                      <span className="font-mono-tabular font-semibold">
                        {knowledgeEntries.filter((k) => k.status === 'verified').length} / {knowledgeEntries.length}
                      </span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-[#4E5D52]">Published Knowledge Blogs</span>
                      <span className="font-mono-tabular font-semibold">
                        {blogArticles.filter((b) => b.status === 'published').length} / {blogArticles.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. BLOG & ARTICLE CMS */}
          {activeTab === 'blogs' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {canEditBlogs && (
                <div className="lg:col-span-5 bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#18291E]">
                      {blogEditingId ? 'Edit Knowledge Blog Article' : 'Publish New Knowledge Article'}
                    </h2>
                    {blogEditingId && (
                      <button
                        type="button"
                        onClick={resetBlogForm}
                        className="text-xs text-[#166534] underline cursor-pointer"
                      >
                        New Article
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveBlogArticle} className="space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Category (12 Topics) *</label>
                        <select
                          value={blogCategory}
                          onChange={(e) => setBlogCategory(e.target.value as BlogCategory)}
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        >
                          {BLOG_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {BLOG_CATEGORY_LABELS[cat].en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Publication Status</label>
                        <select
                          value={blogStatus}
                          onChange={(e) => setBlogStatus(e.target.value as 'draft' | 'published' | 'archived')}
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        >
                          <option value="published">Published (Live on Site)</option>
                          <option value="draft">Draft</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Read Time (Mins)</label>
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={blogReadTime}
                          onChange={(e) => setBlogReadTime(Number(e.target.value))}
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular"
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-5">
                        <input
                          id="blog-popular"
                          type="checkbox"
                          checked={blogPopular}
                          onChange={(e) => setBlogPopular(e.target.checked)}
                          className="w-4 h-4 accent-[#166534]"
                        />
                        <label htmlFor="blog-popular" className="font-medium text-[#18291E] cursor-pointer">
                          Mark as Popular Guide
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Source Attribution *</label>
                        <input
                          type="text"
                          required
                          value={blogSourceAttribution}
                          onChange={(e) => setBlogSourceAttribution(e.target.value)}
                          placeholder="e.g. ICAR-NBSS&LUP / KVK"
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Official Source URL</label>
                        <input
                          type="url"
                          value={blogSourceUrl}
                          onChange={(e) => setBlogSourceUrl(e.target.value)}
                          placeholder="https://icar.org.in/..."
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3 space-y-2.5">
                      <p className="font-semibold text-[#18291E]">English Version (Required)</p>
                      <input
                        type="text"
                        required
                        value={blogTitleEn}
                        onChange={(e) => setBlogTitleEn(e.target.value)}
                        placeholder="English article headline..."
                        className="w-full min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-white"
                      />
                      <textarea
                        rows={2}
                        required
                        value={blogSummaryEn}
                        onChange={(e) => setBlogSummaryEn(e.target.value)}
                        placeholder="Short farmer-friendly summary..."
                        className="w-full p-2.5 rounded-lg border border-[#CED6C8] bg-white"
                      />
                      <textarea
                        rows={4}
                        required
                        value={blogBodyEn}
                        onChange={(e) => setBlogBodyEn(e.target.value)}
                        placeholder="Full practical article steps & ICAR notes (no fabricated yield claims)..."
                        className="w-full p-2.5 rounded-lg border border-[#CED6C8] bg-white"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F2F4EF] border border-[#DCE2D7] p-3">
                      <span className="text-[11px] text-[#3B4C40] flex items-center gap-1.5">
                        <Globe2 className="w-3.5 h-3.5 text-[#166534] shrink-0" />
                        Generate Hindi &amp; Marathi drafts using cached AI translation
                      </span>
                      <button
                        type="button"
                        disabled={blogTranslating}
                        onClick={handleAutoTranslateBlog}
                        className="px-3 py-1.5 rounded-lg bg-[#166534] text-white font-semibold hover:bg-[#14532D] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                      >
                        {blogTranslating ? 'Translating...' : 'Auto-Draft HI & MR'}
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3 space-y-2">
                      <p className="font-semibold text-[#18291E]">Hindi Version (हिंदी - Optional)</p>
                      <input
                        type="text"
                        value={blogTitleHi}
                        onChange={(e) => setBlogTitleHi(e.target.value)}
                        placeholder="हिंदी शीर्षक..."
                        className="w-full min-h-[36px] px-3 rounded-lg border border-[#CED6C8] bg-white"
                      />
                      <textarea
                        rows={2}
                        value={blogSummaryHi}
                        onChange={(e) => setBlogSummaryHi(e.target.value)}
                        placeholder="हिंदी सारांश..."
                        className="w-full p-2 rounded-lg border border-[#CED6C8] bg-white"
                      />
                      <textarea
                        rows={3}
                        value={blogBodyHi}
                        onChange={(e) => setBlogBodyHi(e.target.value)}
                        placeholder="पूरा लेख हिंदी में..."
                        className="w-full p-2 rounded-lg border border-[#CED6C8] bg-white"
                      />
                    </div>

                    <div className="rounded-xl bg-[#FAF9F5] border border-[#ECEFE8] p-3 space-y-2">
                      <p className="font-semibold text-[#18291E]">Marathi Version (मराठी - Optional)</p>
                      <input
                        type="text"
                        value={blogTitleMr}
                        onChange={(e) => setBlogTitleMr(e.target.value)}
                        placeholder="मराठी शीर्षक..."
                        className="w-full min-h-[36px] px-3 rounded-lg border border-[#CED6C8] bg-white"
                      />
                      <textarea
                        rows={2}
                        value={blogSummaryMr}
                        onChange={(e) => setBlogSummaryMr(e.target.value)}
                        placeholder="मराठी सारांश..."
                        className="w-full p-2 rounded-lg border border-[#CED6C8] bg-white"
                      />
                      <textarea
                        rows={3}
                        value={blogBodyMr}
                        onChange={(e) => setBlogBodyMr(e.target.value)}
                        placeholder="संपूर्ण लेख मराठीत..."
                        className="w-full p-2 rounded-lg border border-[#CED6C8] bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={blogSaving}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#166534] text-white font-semibold hover:bg-[#14532D] disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{blogSaving ? 'Saving Article...' : blogEditingId ? 'Update Article' : 'Save & Publish Article'}</span>
                    </button>
                  </form>
                </div>
              )}

              <div className={`${canEditBlogs ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#18291E]">
                      Published &amp; Draft Farming Blogs ({filteredBlogs.length})
                    </h2>
                    <p className="text-xs text-[#4E5D52]">
                      Articles marked <strong>Published</strong> appear live alongside the 12 curated ICAR/KVK farmer guides.
                    </p>
                  </div>
                  <select
                    value={blogStatusFilter}
                    onChange={(e) => setBlogStatusFilter(e.target.value as 'all' | 'published' | 'draft' | 'archived')}
                    className="min-h-[38px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                  >
                    <option value="all">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                {filteredBlogs.length === 0 ? (
                  <div className="bg-white border border-[#DCE2D7] rounded-2xl p-8 text-center text-xs text-[#4E5D52]">
                    No custom CMS articles saved yet. Use the editor to publish multilingual farming guides.
                  </div>
                ) : (
                  filteredBlogs.map((art) => (
                    <article key={art.articleId} className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-semibold text-[#166534]">
                            {art.category} · {art.readTimeMinutes} min read · {art.sourceAttribution}
                            {art.isPopular ? ' · Popular' : ''}
                          </p>
                          <h3 className="text-sm font-bold text-[#18291E]">{art.title}</h3>
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                            art.status === 'published'
                              ? 'bg-[#DCFCE7] text-[#166534]'
                              : art.status === 'archived'
                              ? 'bg-[#FEE2E2] text-[#991B1B]'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                          }`}
                        >
                          {art.status.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-xs text-[#3B4C40] leading-relaxed">{art.summary}</p>
                      <p className="text-[11px] text-[#4E5D52]">
                        Languages: EN{art.titleHi ? ' · HI' : ''}{art.titleMr ? ' · MR' : ''} · Updated {formatDateTime(art.updatedAt)}
                      </p>

                      {canEditBlogs && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ECEFE8]">
                          <button
                            type="button"
                            onClick={() => {
                              setBlogEditingId(art.articleId);
                              setBlogCategory(art.category);
                              setBlogStatus(art.status);
                              setBlogPopular(art.isPopular);
                              setBlogReadTime(art.readTimeMinutes);
                              setBlogSourceAttribution(art.sourceAttribution);
                              setBlogSourceUrl(art.sourceUrl || '');
                              setBlogTitleEn(art.title);
                              setBlogSummaryEn(art.summary);
                              setBlogBodyEn(art.content);
                              setBlogTitleHi(art.titleHi || '');
                              setBlogSummaryHi(art.summaryHi || '');
                              setBlogBodyHi(art.contentHi || '');
                              setBlogTitleMr(art.titleMr || '');
                              setBlogSummaryMr(art.summaryMr || '');
                              setBlogBodyMr(art.contentMr || '');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#CED6C8] text-xs font-medium text-[#18291E] hover:bg-[#F2F4EF] cursor-pointer"
                          >
                            Edit Article
                          </button>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteBlogArticle(art.articleId)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer ml-auto"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 2. FARMER CONSULTATION ANALYTICS (LAYER A) */}
          {activeTab === 'consultations' && (
            <div className="space-y-5">
              {!canViewConsultations ? (
                <div className="bg-white border border-[#FCD34D] rounded-2xl p-6 space-y-2">
                  <h2 className="text-base font-bold text-[#92400E]">
                    Layer A Privacy Separation Enforced
                  </h2>
                  <p className="text-sm text-[#4E5D52]">
                    Your role (<strong>Data Analyst</strong>) is strictly scoped to Layer B anonymised research datasets. Direct access to farmer private records (Layer A) is blocked at both Firestore Rules and UI layers.
                  </p>
                </div>
              ) : (
                <>
                  <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#4E5D52] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={consultSearch}
                        onChange={(e) => setConsultSearch(e.target.value)}
                        placeholder="Search code, crop, district..."
                        className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                      />
                    </div>
                    <select
                      value={consultStateFilter}
                      onChange={(e) => setConsultStateFilter(e.target.value)}
                      className="min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                    >
                      <option value="">All States &amp; UTs</option>
                      {INDIA_STATES_AND_UTS.map((s) => (
                        <option key={s.name} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={consultTypeFilter}
                      onChange={(e) => setConsultTypeFilter(e.target.value)}
                      className="min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                    >
                      <option value="">All Consultation Types</option>
                      <option value="crop_diagnosis">Crop Diagnosis</option>
                      <option value="soil_report">Soil Report</option>
                      <option value="water_report">Water Report</option>
                      <option value="combined">Combined</option>
                    </select>
                    <select
                      value={consultConsentFilter}
                      onChange={(e) =>
                        setConsultConsentFilter(
                          e.target.value as 'all' | 'consented' | 'withdrawn' | 'private'
                        )
                      }
                      className="min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                    >
                      <option value="all">All Consent States</option>
                      <option value="consented">Research Consented</option>
                      <option value="private">Private Only</option>
                      <option value="withdrawn">Consent Withdrawn</option>
                    </select>
                  </div>

                  <div className="bg-white border border-[#DCE2D7] rounded-2xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-[#ECEFE8] flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-[#18291E]">
                        Private Farmer Consultation Ledger ({filteredConsultations.length})
                      </h2>
                      <span className="text-xs text-[#4E5D52]">Never exported in R&amp;D datasets</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#FAF9F5] border-b border-[#ECEFE8] text-[#4E5D52]">
                            <th className="py-2.5 px-4 font-semibold">Receipt</th>
                            <th className="py-2.5 px-4 font-semibold">Location</th>
                            <th className="py-2.5 px-4 font-semibold">Type &amp; Crop</th>
                            <th className="py-2.5 px-4 font-semibold">Diagnosis &amp; Confidence</th>
                            <th className="py-2.5 px-4 font-semibold">Consent &amp; Outcome</th>
                            <th className="py-2.5 px-4 font-semibold">Recorded</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEFE8]">
                          {filteredConsultations.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-[#4E5D52]">
                                No matching consultations found.
                              </td>
                            </tr>
                          ) : (
                            filteredConsultations.map((rec) => (
                              <tr key={rec.recordId} className="hover:bg-[#FAF9F5]">
                                <td className="py-3 px-4 font-mono-tabular font-semibold text-[#18291E] whitespace-nowrap">
                                  {rec.receiptCode}
                                  {rec.farmerName ? (
                                    <span className="block text-[11px] font-normal text-[#4E5D52]">
                                      {rec.farmerName}
                                    </span>
                                  ) : null}
                                </td>
                                <td className="py-3 px-4 text-[#3B4C40]">
                                  <span className="font-medium text-[#18291E]">{rec.district}</span>, {rec.state}
                                  {(rec.taluka || rec.village) && (
                                    <span className="block text-[11px] text-[#4E5D52]">
                                      {[rec.village, rec.taluka].filter(Boolean).join(', ')}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-medium text-[#18291E]">{rec.crop || '--'}</span>
                                  <span className="block text-[11px] text-[#4E5D52]">{rec.consultationType}</span>
                                </td>
                                <td className="py-3 px-4 max-w-xs">
                                  <p className="text-[#18291E] line-clamp-2">{rec.diagnosisSummary || '--'}</p>
                                  <span className="text-[11px] text-[#4E5D52]">
                                    Confidence: {rec.confidenceLevel || '--'} · Lang: {rec.language.toUpperCase()}
                                  </span>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <span
                                    className={`font-semibold ${
                                      rec.consentWithdrawn
                                        ? 'text-[#B91C1C]'
                                        : rec.consentResearchSharing
                                        ? 'text-[#166534]'
                                        : 'text-[#4E5D52]'
                                    }`}
                                  >
                                    {rec.consentWithdrawn
                                      ? 'Withdrawn'
                                      : rec.consentResearchSharing
                                      ? 'Consented'
                                      : 'Private Only'}
                                  </span>
                                  <span className="block text-[11px] text-[#4E5D52]">
                                    Feedback: {rec.feedbackStatus}
                                  </span>
                                </td>
                                <td className="py-3 px-4 font-mono-tabular text-[#4E5D52] whitespace-nowrap">
                                  {formatDateTime(rec.createdAt)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 3. SUPER-ADMIN-ONLY CONSENT & AGGREGATED INSIGHTS */}
          {activeTab === 'insights' && isSuperAdmin && (
            <div className="space-y-5">
              <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#18291E]">
                    Super-Admin Consent &amp; Aggregated Insights Governance
                  </h2>
                  <p className="text-xs text-[#4E5D52]">
                    Strictly restricted to <strong>Super Admin</strong>. Cohorts with fewer than <strong>{MIN_COHORT_THRESHOLD} records</strong> are suppressed from aggregate breakdowns to prevent small-area re-identification. Zero PII is exposed.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={exportingCsv}
                  onClick={handleServerCsvExport}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] disabled:opacity-60 inline-flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{exportingCsv ? 'Exporting CSV...' : 'Export Approved CSV (Super Admin)'}</span>
                </button>
              </div>

              {/* Consent Status Summary Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Explicit Consent Opt-Ins</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#166534]">
                    {analytics.consentedCount}
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Private / Non-Consented Consultations</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {analytics.privateOnlyCount}
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Consent Withdrawn / Erased</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#B91C1C]">
                    {analytics.withdrawnCount}
                  </p>
                </div>
              </div>

              {/* Filters */}
              <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  value={resStateFilter}
                  onChange={(e) => setResStateFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                >
                  <option value="">All States &amp; UTs</option>
                  {INDIA_STATES_AND_UTS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={resDistrictFilter}
                  onChange={(e) => setResDistrictFilter(e.target.value)}
                  placeholder="Filter by district..."
                  className="min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                />
                <input
                  type="text"
                  value={resCropFilter}
                  onChange={(e) => setResCropFilter(e.target.value)}
                  placeholder="Filter by crop..."
                  className="min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                />
                <select
                  value={resCategoryFilter}
                  onChange={(e) => setResCategoryFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                >
                  <option value="">All Problem Categories</option>
                  <option value="crop_disease">Crop Disease</option>
                  <option value="nutrient_deficiency">Nutrient Deficiency</option>
                  <option value="pest">Pest</option>
                  <option value="soil_health">Soil Health</option>
                  <option value="water_quality">Water Quality</option>
                  <option value="climate_stress">Climate Stress</option>
                </select>
              </div>

              {/* K >= 10 Thresholded Cohort Breakdown */}
              <div className="bg-white border border-[#DCE2D7] rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#ECEFE8] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#166534]" />
                    Privacy-Preserving Aggregate Cohorts (n &ge; {MIN_COHORT_THRESHOLD})
                  </span>
                  {cohortPrivacySummary.hasSuppressedCohorts && (
                    <span className="text-xs text-[#92400E]">
                      Small cohorts (&lt; {MIN_COHORT_THRESHOLD} records) suppressed to prevent small-area re-identification and differencing
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#FAF9F5] border-b border-[#ECEFE8] text-[#4E5D52]">
                        <th className="py-2.5 px-4 font-semibold">State / District</th>
                        <th className="py-2.5 px-4 font-semibold">Crop &amp; Category</th>
                        <th className="py-2.5 px-4 font-semibold">Consented Cohort Size</th>
                        <th className="py-2.5 px-4 font-semibold">Positive / Resolved Outcomes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFE8]">
                      {cohortPrivacySummary.visibleCohorts.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-[#4E5D52]">
                            No cohort currently meets the minimum n &ge; {MIN_COHORT_THRESHOLD} privacy threshold under active filters.
                          </td>
                        </tr>
                      ) : (
                        cohortPrivacySummary.visibleCohorts.map((coh, idx) => (
                          <tr key={idx} className="hover:bg-[#FAF9F5]">
                            <td className="py-3 px-4">
                              <span className="font-medium text-[#18291E]">{coh.district}</span>, {coh.state}
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-medium text-[#18291E]">{coh.crop}</span> · {coh.category}
                            </td>
                            <td className="py-3 px-4 font-mono-tabular font-semibold text-[#166534]">
                              {coh.count}
                            </td>
                            <td className="py-3 px-4 font-mono-tabular text-[#3B4C40]">
                              {coh.resolvedCount} / {coh.count}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Underlying Anonymised Record Curation */}
              <div className="bg-white border border-[#DCE2D7] rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#ECEFE8] flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#18291E] flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-[#166534]" />
                    Consent-Verified Anonymised Ledger (
                    {cohortPrivacySummary.belowThresholdFiltered
                      ? `< ${MIN_COHORT_THRESHOLD} suppressed`
                      : filteredResearchInsights.length}
                    )
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#FAF9F5] border-b border-[#ECEFE8] text-[#4E5D52]">
                        <th className="py-2.5 px-4 font-semibold">State / District</th>
                        <th className="py-2.5 px-4 font-semibold">Crop &amp; Category</th>
                        <th className="py-2.5 px-4 font-semibold">Primary Issue</th>
                        <th className="py-2.5 px-4 font-semibold">Solution &amp; Outcome</th>
                        <th className="py-2.5 px-4 font-semibold">Date</th>
                        <th className="py-2.5 px-4 font-semibold">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFE8]">
                      {cohortPrivacySummary.belowThresholdFiltered ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-[#92400E] bg-[#FFFBEB]">
                            Filtered selection matches fewer than {MIN_COHORT_THRESHOLD} records and is suppressed to prevent differencing attacks. Broaden filters to inspect records.
                          </td>
                        </tr>
                      ) : filteredResearchInsights.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-[#4E5D52]">
                            No anonymised records match the current filters.
                          </td>
                        </tr>
                      ) : (
                        filteredResearchInsights.map((ins) => (
                          <tr key={ins.insightId} className="hover:bg-[#FAF9F5]">
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-medium text-[#18291E]">{ins.district}</span>
                              <span className="block text-[11px] text-[#4E5D52]">{ins.state}</span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-medium text-[#18291E]">{ins.crop}</span>
                              <span className="block text-[11px] text-[#4E5D52]">{ins.category}</span>
                            </td>
                            <td className="py-3 px-4 max-w-xs text-[#3B4C40]">{ins.primaryIssue}</td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="text-[#18291E]">{ins.recommendedSolution}</span>
                              <span className="block text-[11px] text-[#166534]">
                                Outcome: {ins.outcomeStatus} · Conf: {ins.confidenceLevel}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono-tabular text-[#4E5D52] whitespace-nowrap">
                              {formatDateTime(ins.createdAt)}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => handleDeleteInsight(ins.insightId)}
                                title="Delete insight during governance review"
                                className="p-1.5 rounded-lg text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. AGRICULTURAL KNOWLEDGE MANAGEMENT */}
          {activeTab === 'knowledge' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {canEditKnowledge && (
                <div className="lg:col-span-5 bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#18291E]">
                      {kbEditingId ? 'Edit Knowledge Publication' : 'Add ICAR / KVK Research Entry'}
                    </h2>
                    {kbEditingId && (
                      <button
                        type="button"
                        onClick={() => {
                          setKbEditingId(undefined);
                          setKbTitle('');
                          setKbSummary('');
                          setKbGuidance('');
                        }}
                        className="text-xs text-[#166534] underline cursor-pointer"
                      >
                        New Entry
                      </button>
                    )}
                  </div>

                  {/* AI Draft Helper (Research / Super Admin) */}
                  {canVerifyKnowledge && (
                    <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-3.5 space-y-2.5">
                      <p className="text-xs font-semibold text-[#166534] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        AI-Assisted Research Draft (Requires Human Verification)
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={aiDraftTopic}
                          onChange={(e) => setAiDraftTopic(e.target.value)}
                          placeholder="e.g. Pink Bollworm ETL management"
                          className="flex-1 min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-white text-xs"
                        />
                        <button
                          type="button"
                          disabled={aiDraftBusy}
                          onClick={handleGenerateAiDraft}
                          className="min-h-[38px] px-3 rounded-lg bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                        >
                          {aiDraftBusy ? 'Drafting...' : 'Draft with AI'}
                        </button>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSaveKnowledge} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">Publication / Advisory Title *</label>
                      <input
                        type="text"
                        required
                        value={kbTitle}
                        onChange={(e) => setKbTitle(e.target.value)}
                        placeholder="e.g. ICAR-CICR Integrated Pink Bollworm Protocol"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Source Type *</label>
                        <select
                          value={kbSourceType}
                          onChange={(e) =>
                            setKbSourceType(
                              e.target.value as
                                | 'ICAR'
                                | 'KVK'
                                | 'Agricultural University'
                                | 'CIBRC'
                                | 'AI Draft'
                            )
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        >
                          <option value="ICAR">ICAR</option>
                          <option value="KVK">KVK</option>
                          <option value="Agricultural University">Agricultural University</option>
                          <option value="CIBRC">CIBRC</option>
                          <option value="AI Draft">AI Draft</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Target Crop *</label>
                        <input
                          type="text"
                          required
                          value={kbCrop}
                          onChange={(e) => setKbCrop(e.target.value)}
                          placeholder="e.g. Cotton"
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Applicable Region *</label>
                        <input
                          type="text"
                          required
                          value={kbRegion}
                          onChange={(e) => setKbRegion(e.target.value)}
                          placeholder="e.g. Vidarbha / Pan-India"
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-[#3B4C40] mb-1">Verification Status</label>
                        <select
                          value={canVerifyKnowledge ? kbStatus : 'under_review'}
                          disabled={!canVerifyKnowledge}
                          onChange={(e) =>
                            setKbStatus(e.target.value as 'verified' | 'under_review' | 'outdated')
                          }
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                        >
                          <option value="under_review">Under Review</option>
                          {canVerifyKnowledge && <option value="verified">Verified (Live AI Grounding)</option>}
                          {canVerifyKnowledge && <option value="outdated">Outdated</option>}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">Official Reference URL (Optional)</label>
                      <input
                        type="url"
                        value={kbRefUrl}
                        onChange={(e) => setKbRefUrl(e.target.value)}
                        placeholder="https://icar.org.in/..."
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">Scientific Summary *</label>
                      <textarea
                        rows={2}
                        required
                        value={kbSummary}
                        onChange={(e) => setKbSummary(e.target.value)}
                        placeholder="Key symptoms, soil/climate threshold, or advisory scope..."
                        className="w-full p-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">
                        Approved Treatment &amp; Extension Guidance *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={kbGuidance}
                        onChange={(e) => setKbGuidance(e.target.value)}
                        placeholder="Actionable low-cost and scientific steps approved for AI grounding..."
                        className="w-full p-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={kbSaving}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#166534] text-white font-semibold hover:bg-[#14532D] disabled:opacity-60 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{kbSaving ? 'Saving...' : kbEditingId ? 'Update Publication' : 'Save Publication'}</span>
                    </button>
                  </form>
                </div>
              )}

              <div className={`${canEditKnowledge ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#18291E]">
                      Agricultural Knowledge Repository ({filteredKnowledge.length})
                    </h2>
                    <p className="text-xs text-[#4E5D52]">
                      Entries marked <strong>Verified</strong> are prioritised by FarmSetu AI during live farmer consultations.
                    </p>
                  </div>
                  <select
                    value={kbStatusFilter}
                    onChange={(e) =>
                      setKbStatusFilter(e.target.value as 'all' | 'verified' | 'under_review' | 'outdated')
                    }
                    className="min-h-[38px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                  >
                    <option value="all">All Statuses</option>
                    <option value="verified">Verified</option>
                    <option value="under_review">Under Review</option>
                    <option value="outdated">Outdated</option>
                  </select>
                </div>

                {filteredKnowledge.length === 0 ? (
                  <div className="bg-white border border-[#DCE2D7] rounded-2xl p-8 text-center text-xs text-[#4E5D52]">
                    No knowledge entries yet. Add validated ICAR/KVK publications or generate an AI draft to review.
                  </div>
                ) : (
                  filteredKnowledge.map((entry) => (
                    <article
                      key={entry.entryId}
                      className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-semibold text-[#166534]">
                            {entry.sourceType} · {entry.crop} · {entry.region}
                            {entry.aiGenerated ? ' · AI Drafted' : ''}
                          </p>
                          <h3 className="text-sm font-bold text-[#18291E]">{entry.title}</h3>
                        </div>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                            entry.status === 'verified'
                              ? 'bg-[#DCFCE7] text-[#166534]'
                              : entry.status === 'outdated'
                              ? 'bg-[#FEE2E2] text-[#991B1B]'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                          }`}
                        >
                          {entry.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>

                      <p className="text-xs text-[#3B4C40] leading-relaxed">{entry.summary}</p>
                      <p className="text-xs text-[#18291E] bg-[#FAF9F5] border border-[#ECEFE8] rounded-xl p-3 leading-relaxed">
                        <strong>Guidance:</strong> {entry.treatmentGuidance}
                      </p>

                      {entry.referenceUrl && (
                        <a
                          href={entry.referenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[#166534] underline inline-block"
                        >
                          {entry.referenceUrl}
                        </a>
                      )}

                      {canVerifyKnowledge && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#ECEFE8]">
                          {entry.status !== 'verified' && (
                            <button
                              type="button"
                              onClick={() => handleQuickKnowledgeStatus(entry, 'verified')}
                              className="px-3 py-1.5 rounded-lg bg-[#166534] text-white text-xs font-semibold hover:bg-[#14532D] cursor-pointer"
                            >
                              Approve &amp; Mark Verified
                            </button>
                          )}
                          {entry.status !== 'outdated' && (
                            <button
                              type="button"
                              onClick={() => handleQuickKnowledgeStatus(entry, 'outdated')}
                              className="px-3 py-1.5 rounded-lg border border-[#CED6C8] text-xs font-medium text-[#3B4C40] hover:bg-[#F2F4EF] cursor-pointer"
                            >
                              Mark Outdated
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setKbEditingId(entry.entryId);
                              setKbTitle(entry.title);
                              setKbSourceType(entry.sourceType);
                              setKbCrop(entry.crop);
                              setKbRegion(entry.region);
                              setKbSummary(entry.summary);
                              setKbGuidance(entry.treatmentGuidance);
                              setKbRefUrl(entry.referenceUrl || '');
                              setKbStatus(entry.status);
                              setKbAiGenerated(entry.aiGenerated);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#CED6C8] text-xs font-medium text-[#18291E] hover:bg-[#F2F4EF] cursor-pointer"
                          >
                            Edit
                          </button>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteKnowledge(entry.entryId)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer ml-auto"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 5. AI PERFORMANCE & EVALUATION */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Live Multimodal &amp; Q&amp;A AI Calls</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {telemetry?.usage.totalAiRequests ?? 0}
                  </p>
                  <p className="text-xs text-[#4E5D52] font-mono-tabular">
                    Diagnose: {telemetry?.usage.diagnoseCalls ?? 0} · Ask AI: {telemetry?.usage.askAssistantCalls ?? 0} · Reports: {telemetry?.usage.reportCalls ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Cached Translation Calls</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {telemetry?.usage.translateCalls ?? 0}
                  </p>
                  <p className="text-xs text-[#166534] font-mono-tabular">
                    Cache Hits Saved: {telemetry?.usage.translateCacheHits ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Estimated Token Volume</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E]">
                    {((telemetry?.usage.estimatedInputTokens ?? 0) + (telemetry?.usage.estimatedOutputTokens ?? 0)).toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-[#4E5D52] font-mono-tabular">
                    Est. API Spend: ₹{telemetry?.usage.estimatedCostInr?.toFixed(2) ?? '0.00'} INR
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4E5D52]">Farmer Verified Outcome Rate</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#166534]">
                    {analytics.feedbackSuccessRate}%
                  </p>
                  <p className="text-xs text-[#4E5D52]">
                    Based on {analytics.feedbackProvided} post-treatment follow-ups
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <HorizontalMetricBars
                  title="AI Diagnostic Confidence Distribution"
                  items={analytics.confidenceBars}
                  barColor="#166534"
                />

                <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#18291E]">Connected AI Provider Registry</h3>
                  <div className="space-y-2.5">
                    {(telemetry?.providers || []).map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-[#ECEFE8] bg-[#FAF9F5] p-3 flex items-start justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#18291E]">{p.name}</p>
                          <p className="text-[#4E5D52]">{p.role}</p>
                          <p className="text-[11px] text-[#4E5D52] mt-1">{p.details}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded font-semibold shrink-0 ${
                            p.status === 'connected' || p.status === 'active_reference'
                              ? 'bg-[#DCFCE7] text-[#166534]'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {telemetry?.usage.lastError && (
                <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-4 text-xs text-[#991B1B]">
                  <strong>Last Server AI Warning:</strong> {telemetry.usage.lastError}
                </div>
              )}
            </div>
          )}



          {/* 7. ADMINISTRATOR MANAGEMENT */}
          {activeTab === 'admins' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {isSuperAdmin && (
                <div className="lg:col-span-5 bg-white border border-[#DCE2D7] rounded-2xl p-5 space-y-4">
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-[#18291E]">Provision New Administrator</h2>
                    <p className="text-xs text-[#4E5D52] leading-relaxed">
                      First create the user&apos;s Email/Password account inside <strong>Firebase Console &gt; Authentication &gt; Users</strong>, copy their <strong>UID</strong>, and assign their role below.
                    </p>
                  </div>

                  <form onSubmit={handleCreateAdminUser} className="space-y-3 text-xs">
                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">Firebase Auth User UID *</label>
                      <input
                        type="text"
                        required
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        placeholder="Paste 28-char Firebase Auth UID"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">Official Email *</label>
                      <input
                        type="email"
                        required
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="researcher@icar.org.in"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">Display Name</label>
                      <input
                        type="text"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        placeholder="Dr. A. Deshmukh"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#3B4C40] mb-1">RBAC Role *</label>
                      <select
                        value={newAdminRole}
                        onChange={(e) => setNewAdminRole(e.target.value as AdminRole)}
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                      >
                        <option value="super_admin">Super Admin (Active at Launch)</option>
                        <option value="research_admin" disabled>
                          Research Administrator (Disabled at Launch)
                        </option>
                        <option value="data_analyst" disabled>
                          Data Analyst (Disabled at Launch)
                        </option>
                        <option value="support_admin" disabled>
                          Support Administrator (Disabled at Launch)
                        </option>
                      </select>
                      <p className="text-[11px] text-[#4E5D52] mt-1">
                        Single-Super-Admin launch policy is active; secondary roles remain locked until explicitly enabled.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={savingAdminUser}
                      className="w-full min-h-[42px] px-4 rounded-xl bg-[#166534] text-white font-semibold hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
                    >
                      {savingAdminUser ? 'Assigning Role...' : 'Assign Administrator Role'}
                    </button>
                  </form>
                </div>
              )}

              <div className={`${isSuperAdmin ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white border border-[#DCE2D7] rounded-2xl overflow-hidden`}>
                <div className="px-5 py-3.5 border-b border-[#ECEFE8] flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#18291E]">
                    Authorised Administrators ({adminUsers.length})
                  </h2>
                  {!isSuperAdmin && (
                    <span className="text-xs text-[#4E5D52]">Read-only (Super Admin required to modify)</span>
                  )}
                </div>
                <div className="divide-y divide-[#ECEFE8]">
                  {adminUsers.map((adm) => {
                    const isSelf = adm.uid === verifiedAdmin.uid;
                    return (
                      <div key={adm.uid} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-[#18291E]">
                            {adm.displayName || adm.email} {isSelf ? '(You)' : ''}
                          </p>
                          <p className="text-[#4E5D52]">
                            {adm.email} · UID: <span className="font-mono-tabular">{adm.uid}</span>
                          </p>
                          <p className="text-[11px] text-[#4E5D52]">
                            Role: <strong>{ROLE_LABELS[adm.role]}</strong> · Status:{' '}
                            <strong className={adm.active ? 'text-[#166534]' : 'text-[#991B1B]'}>
                              {adm.active ? 'Active' : 'Deactivated'}
                            </strong>
                          </p>
                        </div>

                        {isSuperAdmin && !isSelf && (
                          <div className="flex items-center gap-2">
                            <select
                              value={adm.role}
                              onChange={(e) =>
                                handleUpdateExistingAdmin(adm, { role: e.target.value as AdminRole })
                              }
                              className="min-h-[34px] px-2.5 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-xs"
                            >
                              <option value="super_admin">Super Admin</option>
                              <option value="research_admin" disabled>
                                Research Admin (Disabled)
                              </option>
                              <option value="data_analyst" disabled>
                                Data Analyst (Disabled)
                              </option>
                              <option value="support_admin" disabled>
                                Support Admin (Disabled)
                              </option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleUpdateExistingAdmin(adm, { active: !adm.active })}
                              className={`min-h-[34px] px-3 rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                adm.active
                                  ? 'border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                                  : 'bg-[#166534] text-white'
                              }`}
                            >
                              {adm.active ? (
                                <>
                                  <UserX className="w-3.5 h-3.5" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <UserCheck className="w-3.5 h-3.5" />
                                  Reactivate
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 8. SYSTEM SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-6 max-w-2xl space-y-5">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#18291E]">Platform Governance &amp; Safety Settings</h2>
                <p className="text-xs text-[#4E5D52]">
                  Stored in <code>system_settings/global_config</code>. Only <strong>Super Admins</strong> may update platform thresholds.
                </p>
              </div>

              <form onSubmit={handleSaveSystemSettings} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#3B4C40] mb-1">
                      API Rate Limit (requests / min / IP)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={200}
                      disabled={!isSuperAdmin}
                      value={rateLimitVal}
                      onChange={(e) => setRateLimitVal(Number(e.target.value))}
                      className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#3B4C40] mb-1">
                      Max Upload Cap (MB)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      disabled={!isSuperAdmin}
                      value={maxUploadMbVal}
                      onChange={(e) => setMaxUploadMbVal(Number(e.target.value))}
                      className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#3B4C40] mb-1">
                      Layer A Retention Window (Days)
                    </label>
                    <input
                      type="number"
                      min={30}
                      max={3650}
                      disabled={!isSuperAdmin}
                      value={retentionDaysVal}
                      onChange={(e) => setRetentionDaysVal(Number(e.target.value))}
                      className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-5">
                    <input
                      id="allow-demo-toggle"
                      type="checkbox"
                      disabled={!isSuperAdmin}
                      checked={allowDemoVal}
                      onChange={(e) => setAllowDemoVal(e.target.checked)}
                      className="w-4 h-4 accent-[#166534]"
                    />
                    <label htmlFor="allow-demo-toggle" className="font-medium text-[#18291E]">
                      Allow Labelled Sample Demonstration Mode
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#3B4C40] mb-1">
                    Advisory / Maintenance Notice Banner (Optional)
                  </label>
                  <input
                    type="text"
                    disabled={!isSuperAdmin}
                    value={maintenanceBannerVal}
                    onChange={(e) => setMaintenanceBannerVal(e.target.value)}
                    placeholder="Leave empty for normal operations"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5]"
                  />
                </div>

                {isSuperAdmin && (
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#166534] text-white font-semibold hover:bg-[#14532D] disabled:opacity-60 cursor-pointer"
                  >
                    {savingSettings ? 'Saving Settings...' : 'Save Global Configuration'}
                  </button>
                )}
              </form>
            </div>
          )}

          {/* 9. AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#18291E]">
                    Immutable Security &amp; Research Audit Trail ({filteredAuditLogs.length})
                  </h2>
                  <p className="text-xs text-[#4E5D52]">
                    Append-only log covering CSV exports, R&amp;D approvals, knowledge verification, admin changes, and consent withdrawals.
                  </p>
                </div>
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Filter by action or actor..."
                  className="min-h-[38px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs w-full sm:w-64"
                />
              </div>

              <div className="bg-white border border-[#DCE2D7] rounded-2xl divide-y divide-[#ECEFE8]">
                {filteredAuditLogs.length === 0 ? (
                  <p className="p-8 text-center text-xs text-[#4E5D52]">No audit log entries recorded yet.</p>
                ) : (
                  filteredAuditLogs.map((log) => (
                    <div key={log.logId} className="p-4 flex flex-wrap items-start justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-[#18291E]">
                          {log.action} · <span className="text-[#166534]">{log.actorEmail}</span>
                          {log.actorRole ? ` (${log.actorRole})` : ''}
                        </p>
                        <p className="text-[#3B4C40]">{log.details || log.targetId}</p>
                        <p className="text-[11px] font-mono-tabular text-[#4E5D52]">Target: {log.targetId}</p>
                      </div>
                      <span className="font-mono-tabular text-[#4E5D52] whitespace-nowrap">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'ops' && isSuperAdmin && <AdminOpsPanel language={activeLanguage} />}
        </main>
      </div>
    </div>
  );
};
