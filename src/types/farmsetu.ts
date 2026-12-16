export type SupportedLanguage = 'en' | 'hi' | 'mr';

export type AdminRole = 'super_admin' | 'research_admin' | 'data_analyst' | 'support_admin';

export interface UploadedFilePayload {
  name: string;
  mimeType: string;
  base64Data: string;
  sizeBytes: number;
  originalSizeBytes?: number;
  width?: number;
  height?: number;
  previewUrl?: string;
}

export interface SolutionDetail {
  label: 'Solution A' | 'Solution B';
  category: string;
  title: string;
  whatToDo: string;
  whyItWorks: string;
  implementationSteps: string[];
  estimatedCostInr: string;
  requiredMaterials: string[];
  expectedBenefits: string;
  timeRequired: string;
  potentialRisks: string;
  localAvailability: string;
  references: string[];
}

export interface WeatherSnapshot {
  district: string;
  state: string;
  lat: number;
  lon: number;
  agroZone: string;
  live: boolean;
  currentTempC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  rainNext3DaysMm: number | null;
  summary: string;
}

export interface StructuredProblemItem {
  name: string;
  confidence: 'high' | 'moderate' | 'low';
  reason: string;
}

export interface StructuredSolutionItem {
  title: string;
  steps: string[];
  required_materials?: string[];
  estimated_cost_inr: string;
  benefits: string[];
  risks: string[];
  time_required: string;
}

export interface CropDiagnosisResult {
  success?: boolean;
  analysisMode: 'live_ai' | 'demo_sample';
  modelUsed: string;
  latencyMs?: number;
  crop_name?: string;
  image_observations?: string[];
  possible_problems?: StructuredProblemItem[];
  additional_information_needed?: string[];
  solutions?: StructuredSolutionItem[];
  expert_verification_required?: boolean;
  references?: string[];
  summary?: string;
  identifiedCrop: string;
  cropIdentificationConfidence: 'high' | 'moderate' | 'low' | 'unknown';
  visibleSymptoms: string[];
  possibleCauses: Array<{
    cause: string;
    likelihood: 'likely' | 'possible' | 'uncertain';
    evidenceStatus: 'established_agronomy' | 'field_hypothesis';
  }>;
  confidenceLevel: 'high' | 'moderate' | 'low' | 'insufficient_evidence';
  uncertaintyExplanation: string;
  missingInformation: string[];
  recommendedTestsOrObservations: string[];
  solutionA: SolutionDetail;
  solutionB: SolutionDetail;
  recommendedOption: 'solution_a' | 'solution_b' | 'expert_consult';
  recommendationReason: string;
  safetyNotice: string;
  kvkConsultationRequired: boolean;
  kvkGuidance: string;
  soilReportFindings?: string;
  waterReportFindings?: string;
  category:
    | 'crop_disease'
    | 'nutrient_deficiency'
    | 'pest'
    | 'soil_health'
    | 'water_quality'
    | 'climate_stress'
    | 'other';
  primaryIssueShort: string;
  weather?: WeatherSnapshot;
}

export interface ReportParameterResult {
  parameter: string;
  measuredValue: string;
  unit: string;
  icarReferenceRange: string;
  status: 'optimal' | 'low' | 'high' | 'critical' | 'not_tested';
  simpleExplanation: string;
}

export interface ReportAnalysisResult {
  analysisMode: 'live_ai' | 'demo_sample';
  modelUsed: string;
  reportType: 'soil' | 'water';
  extractedParameters: ReportParameterResult[];
  missingParameters: string[];
  overallHealthSummary: string;
  simpleLocalExplanation: string;
  suitableCrops: string[];
  improvementPlan: {
    immediateSolutionA: SolutionDetail;
    scientificSolutionB: SolutionDetail;
  };
  longTermPlan: string[];
  safetyAndLabNotice: string;
}

export interface CropOpportunity {
  name: string;
  category:
    | 'Alternative Crop'
    | 'Medicinal & Aromatic'
    | 'Processing Crop'
    | 'High-Value Horticulture'
    | 'Agroforestry'
    | 'Intercropping'
    | 'Agri-Waste Business';
  cropDuration: string;
  estimatedCultivationCostInr: string;
  waterRequirement: string;
  soilSuitability: string;
  potentialBuyers: string;
  processingOpportunities: string;
  marketRisks: string;
  agronomicNotes: string;
}

export interface CropDiscoveryResult {
  analysisMode: 'live_ai' | 'demo_sample';
  modelUsed: string;
  regionalContext: string;
  opportunities: CropOpportunity[];
  riskDisclaimer: string;
}

export interface AIProviderInfo {
  id: string;
  name: string;
  role: string;
  status: 'connected' | 'not_configured' | 'active_reference';
  details: string;
}

export interface SavedConsultationReceipt {
  recordId: string;
  receiptCode: string;
  receiptToken: string;
  researchInsightId?: string;
  district: string;
  state: string;
  crop: string;
  consentResearchSharing: boolean;
  savedAtIso: string;
}

export interface FarmerRecordDoc {
  recordId: string;
  receiptCode: string;
  receiptToken: string;
  farmerName?: string;
  village?: string;
  taluka?: string;
  district: string;
  state: string;
  pinCode?: string;
  language: SupportedLanguage;
  consultationType: 'crop_diagnosis' | 'soil_report' | 'water_report' | 'combined';
  crop?: string;
  problemDescription?: string;
  diagnosisSummary?: string;
  confidenceLevel?: string;
  recommendedOption?: string;
  consentResearchSharing: boolean;
  consentWithdrawn: boolean;
  researchInsightId?: string;
  feedbackStatus: 'none' | 'implemented' | 'partially_implemented' | 'unsuccessful' | 'resolved' | 'persists';
  feedbackNotes?: string;
  yieldObservation?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ResearchInsightDoc {
  insightId: string;
  district: string;
  state: string;
  crop: string;
  category: string;
  primaryIssue: string;
  confidenceLevel: string;
  recommendedSolution: string;
  soilStatus?: string;
  waterStatus?: string;
  outcomeStatus: 'pending' | 'implemented' | 'partially_implemented' | 'unsuccessful' | 'resolved' | 'persists';
  isAnonymised: boolean;
  containsPii: boolean;
  consentWithdrawn: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RdAccessRequestDoc {
  requestId: string;
  organisationName: string;
  organisationType: string;
  contactName: string;
  contactEmail: string;
  researchPurpose: string;
  requestedDataset?: string;
  intendedUse?: string;
  targetRegions: string;
  agreedToEthicsCharter: boolean;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  reviewedBy?: string;
  approvedBySuperAdmin?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface KnowledgeEntryDoc {
  entryId: string;
  title: string;
  sourceType: 'ICAR' | 'KVK' | 'Agricultural University' | 'CIBRC' | 'AI Draft';
  crop: string;
  region: string;
  summary: string;
  treatmentGuidance: string;
  referenceUrl?: string;
  status: 'verified' | 'under_review' | 'outdated';
  aiGenerated: boolean;
  approvedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUserDoc {
  uid: string;
  email: string;
  displayName?: string;
  role: AdminRole;
  active: boolean;
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SystemSettingsDoc {
  settingId: string;
  rateLimitPerMinute: number;
  maxUploadMb: number;
  allowDemoFallback: boolean;
  retentionDays: number;
  maintenanceBanner: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface AuditLogDoc {
  logId: string;
  action: string;
  actorEmail: string;
  actorRole?: string;
  targetId: string;
  details?: string;
  createdAt?: unknown;
}

export interface AskAssistantResult {
  success: boolean;
  analysisMode: 'live_ai' | 'demo_sample';
  modelUsed: string;
  latencyMs?: number;
  cropIdentified: string;
  answerSummary: string;
  likelyCauses: Array<{
    cause: string;
    likelihood: 'likely' | 'possible' | 'uncertain';
    reason: string;
  }>;
  uncertaintyDisclosure: string;
  optionA: SolutionDetail;
  optionB: SolutionDetail;
  preventiveMeasures: string[];
  kvkEscalationReason: string;
  safetyNotice: string;
  references: string[];
  weather?: WeatherSnapshot;
}

export type BlogCategory =
  | 'Organic farming'
  | 'Crop disease management'
  | 'Cotton farming'
  | 'Soybean farming'
  | 'Vegetable farming'
  | 'Soil health'
  | 'Water management'
  | 'Modern agricultural technology'
  | 'Low-cost farming'
  | 'Government schemes'
  | 'Alternative crops'
  | 'Farm business and value addition';

export interface BlogArticleDoc {
  articleId: string;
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
  authorEmail: string;
  publishedDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

