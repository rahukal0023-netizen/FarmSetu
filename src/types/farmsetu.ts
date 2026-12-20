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

export interface WeatherForecastDay {
  date: string;
  tempMaxC: number | null;
  tempMinC: number | null;
  rainMm: number | null;
  windMaxKmh: number | null;
}

export interface AgriAlert {
  id: string;
  severity: 'info' | 'advisory' | 'warning';
  category: 'rainfall' | 'heat' | 'wind' | 'humidity' | 'irrigation';
  title: string;
  message: string;
  actionHint: string;
  basedOn: string;
}

export interface WeatherSnapshot {
  district: string;
  state: string;
  lat: number;
  lon: number;
  agroZone: string;
  live: boolean;
  source: string;
  updatedAt: string;
  currentTempC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  rainNext3DaysMm: number | null;
  rainNext7DaysMm?: number | null;
  forecast7d?: WeatherForecastDay[];
  alerts?: AgriAlert[];
  irrigationAdvisory?: string;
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
  suitabilityScore: number;
  cropDuration: string;
  soilSuitability: string;
  climateCompatibility: string;
  waterRequirement: string;
  waterLevelTag: 'Low' | 'Moderate' | 'High';
  seedAndInputNeeds: string;
  investmentPerAcreInr: number;
  expectedYield: string;
  expectedPriceRangeInr: string;
  grossRevenuePerAcreInr: number;
  estimatedExpensesPerAcreInr: number;
  expectedNetProfitPerAcreInr: number;
  estimatedCultivationCostInr: string;
  harvestingAndStorage: string;
  potentialBuyers: string;
  processingOpportunities: string;
  marketRisks: string;
  riskLevel: 'Low' | 'Moderate' | 'High';
  agronomicNotes: string;
  assumptionsNote: string;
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

// --- FarmSetu 2.0 Navigation ---
export type AppViewId = 'home' | 'crop-advisor' | 'market' | 'knowledge' | 'more';

export type MoreToolId =
  | 'diagnose'
  | 'ask-ai'
  | 'soil-water'
  | 'profit-calc'
  | 'weather'
  | 'buyers'
  | 'research'
  | 'crop-guidance'
  | 'about';

// --- Crop Price Trends & Market Outlook (Historical & Verified Records) ---
export type MarketRangeKey = '1m' | '3m' | '6m' | '1y' | '3y';
export type MarketTrendDirection = 'upward' | 'downward' | 'sideways' | 'insufficient';

export interface MarketSourceHealth {
  id: 'agmarknet_data_gov' | 'ceda_ashoka' | 'enam_portal' | 'admin_verified';
  name: string;
  docsUrl: string;
  accessMode: 'api_key_full' | 'public_sample' | 'auth_required' | 'manual_import';
  status: 'available' | 'public_sample' | 'not_configured' | 'auth_required' | 'error';
  configured: boolean;
  requiresKey: boolean;
  envVarName: string | null;
  message: string;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  latestSourcePublicationDate: string | null;
  lastHttpStatus: number | null;
  lastError: string | null;
  recordCount: number;
  resourceId?: string;
}

export interface MarketPriceRecord {
  id: string;
  commodity: string;
  variety?: string;
  grade?: string;
  state: string;
  district: string;
  mandi: string;
  minPriceInr: number;
  maxPriceInr: number;
  modalPriceInr: number;
  arrivalQuantityTonnes?: number | null;
  unit: string;
  standardizedUnit?: 'INR/quintal';
  arrivalDate: string;
  observationDate?: string;
  granularity?: 'daily' | 'monthly';
  source: string;
  sourceId?: string;
  sourcePublicationDate?: string | null;
  dataStatus: 'live' | 'cached' | 'historical';
  fetchedAt: string;
}

export interface MarketHistoryPoint {
  date: string;
  granularity?: 'daily' | 'monthly';
  openPriceInr: number;
  closePriceInr: number;
  avgModalPriceInr: number;
  minPriceInr: number;
  maxPriceInr: number;
  arrivalQuantityTonnes?: number | null;
  sampleCount: number;
}

export interface MarketSeasonalityPoint {
  monthIndex: number;
  month: string;
  avgModalInr: number;
  sampleCount: number;
}

export interface MarketCoveragePeriod {
  from: string | null;
  to: string | null;
  distinctDates: number;
  distinctMonths: number;
  recordCount: number;
  granularity: 'daily' | 'monthly';
}

export interface MarketHistoryStats {
  avgInr: number | null;
  minInr: number | null;
  maxInr: number | null;
  earliestInr: number | null;
  latestInr: number | null;
  movementInr: number | null;
  movementPct: number | null;
  momChangePct?: number | null;
  yoyChangePct?: number | null;
  volatilityPct: number | null;
  trendDirection?: MarketTrendDirection;
  tradingDates: number;
  hasOhlcSpread: boolean;
}

export interface MarketOutlookSummary {
  available: boolean;
  message?: string;
  confidence: 'high' | 'moderate' | 'low' | 'unavailable';
  confidenceLevel?: 'high' | 'moderate' | 'low' | 'unavailable';
  forecastPeriod?: string;
  historicalCoverage?: MarketCoveragePeriod;
  methodUsed?: string;
  assumptions?: string[];
  marketRisks?: string[];
  historicalMinInr: number | null;
  historicalMaxInr: number | null;
  historicalAvgInr: number | null;
  indicativeLowInr: number | null;
  indicativeHighInr: number | null;
  recentTrend: 'upward' | 'downward' | 'sideways' | 'unavailable';
  tradingDates: number;
  volatilityPct: number | null;
  methodologyKey: 'iqr_historical' | 'insufficient_history';
  arrivalContext?: string | null;
}

export type SellingSignal =
  | 'consider_selling'
  | 'monitor_market'
  | 'compare_nearby_markets'
  | 'insufficient_history';

export interface MarketComparisonRow {
  commodity: string;
  state: string;
  district: string;
  mandi: string;
  minPriceInr: number;
  maxPriceInr: number;
  avgModalInr: number;
  latestModalInr: number;
  movementPct: number | null;
  recordCount: number;
  latestDate: string;
  sourceName?: string;
}

export interface SellingIntelligenceProfile {
  commodity: string;
  typicalSeason: Record<SupportedLanguage, string>;
  peakPeriod: Record<SupportedLanguage, string>;
  leanPeriod: Record<SupportedLanguage, string>;
  storageAdvice: Record<SupportedLanguage, string>;
  demandSupplyFactors: Record<SupportedLanguage, string>;
  marketChannels: Record<SupportedLanguage, string>;
  transportNote: Record<SupportedLanguage, string>;
  signal: SellingSignal;
  signalBasis: Record<SupportedLanguage, string>;
  verifiedRecordsCount: number;
  latestModalInr: number | null;
}

export interface MarketSyncStatus {
  configured: boolean;
  provider: string;
  resourceId: string;
  status: 'live' | 'public_sample' | 'not_configured' | 'cached' | 'error';
  message: string;
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  lastSyncAt?: string | null;
  latestSourcePublicationDate?: string | null;
  latestMarketObservationDate?: string | null;
  freshnessMinutes: number;
  recordCount: number;
  dailyCount?: number;
  monthlyCount?: number;
  correctionsApplied?: number;
  lastError: string | null;
  sources?: MarketSourceHealth[];
}

export interface MarketSyncLogEntry {
  logId: string;
  source: string;
  status: 'success' | 'not_configured' | 'auth_required' | 'failed';
  recordsFetched: number;
  recordsStored: number;
  recordsUpdated?: number;
  duplicatesSkipped: number;
  sourcePublicationDate?: string | null;
  message: string;
  timestamp: string;
}

// --- 17-Category Practical Agricultural Knowledge Hub ---
export type KnowledgeHubCategory =
  | 'Crop cultivation'
  | 'Soil management'
  | 'Water and irrigation'
  | 'Organic and natural farming'
  | 'Pest and disease management'
  | 'Greenhouse and protected cultivation'
  | 'Hydroponics and aquaponics'
  | 'Agroforestry'
  | 'Regenerative agriculture'
  | 'Medicinal and aromatic crops'
  | 'Horticulture'
  | 'Agricultural waste utilization'
  | 'Post-harvest management'
  | 'Food processing and value addition'
  | 'Export-oriented agriculture'
  | 'Farm economics and business planning'
  | 'Modern agricultural technologies';

export interface KnowledgeHubArticle {
  id: string;
  category: KnowledgeHubCategory;
  title: string;
  simpleExplanation: string;
  stepByStepProcess: string[];
  requiredMaterials: string[];
  investmentEstimateInr: string;
  soilAndClimate: string;
  waterRequirements: string;
  advantages: string[];
  disadvantages: string[];
  commonMistakes: string[];
  risks: string[];
  indianSuitability: string;
  references: Array<{
    name: string;
    organization: string;
    url: string;
  }>;
  lastVerifiedDate: string;
}

// --- Buyer Discovery ---
export interface BuyerProfile {
  buyerId: string;
  companyName: string;
  buyerType: 'Processor' | 'Food Manufacturer' | 'Exporter' | 'Wholesaler' | 'Bulk Buyer' | 'FPO Federation';
  state: string;
  district: string;
  cropsBought: string[];
  procurementRequirements: string;
  minQuantityNote?: string;
  officialWebsite?: string;
  enquiryContact?: string;
  verificationStatus: 'verified' | 'pending_review' | 'official_directory';
  lastVerifiedDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

// --- Deep Research Request System ---
export type ResearchRequestStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ResearchResultStructured {
  analysisMode: 'live_ai' | 'demo_sample';
  modelUsed: string;
  executiveSummary: string;
  keyFindings: string[];
  practicalOptions: Array<{
    title: string;
    approach: string;
    estimatedCostInr: string;
    suitability: string;
    risks: string;
  }>;
  implementationRoadmap: string[];
  economicsAndAssumptions: string;
  dataGapsAndUncertainties: string;
  recommendedNextSteps: string[];
  references: Array<{
    title: string;
    source: string;
    url?: string;
  }>;
}

export interface ResearchRequestDoc {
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
  hasAttachment?: boolean;
  status: ResearchRequestStatus;
  result?: ResearchResultStructured;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyncErrorLogItem {
  id: string;
  module: string;
  message: string;
  timestamp: string;
}
