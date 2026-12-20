export type SupportedLanguage = 'en' | 'hi' | 'mr';

export interface UploadedFilePayload {
  name: string;
  mimeType: string;
  base64Data: string;
  sizeBytes: number;
}

export interface VerifiedKnowledgeContext {
  title: string;
  sourceType: string;
  crop: string;
  region: string;
  treatmentGuidance: string;
  referenceUrl?: string;
}

export interface FarmerDiagnosisRequest {
  farmerName?: string;
  village?: string;
  taluka?: string;
  district: string;
  state: string;
  pinCode?: string;
  language: SupportedLanguage;
  problemDescription: string;
  cropImages: UploadedFilePayload[];
  soilReport?: UploadedFilePayload;
  waterReport?: UploadedFilePayload;
  weatherSummary?: string;
  verifiedKnowledge?: VerifiedKnowledgeContext[];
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
  success: boolean;
  analysisMode: 'live_ai' | 'demo_sample';
  modelUsed: string;
  latencyMs?: number;
  // Section 5 canonical JSON fields
  crop_name: string;
  image_observations: string[];
  possible_problems: StructuredProblemItem[];
  additional_information_needed: string[];
  solutions: StructuredSolutionItem[];
  expert_verification_required: boolean;
  references: string[];
  summary: string;
  // Existing UI-compatible fields mapped from the same verified response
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
}

export interface ReportParameterResult {
  parameter: string;
  measuredValue: string;
  unit: string;
  icarReferenceRange: string;
  status: 'optimal' | 'low' | 'high' | 'critical' | 'not_tested';
  simpleExplanation: string;
}

export interface ReportAnalysisRequest {
  reportType: 'soil' | 'water';
  district: string;
  state: string;
  language: SupportedLanguage;
  file?: UploadedFilePayload;
  manualParameters?: Record<string, string>;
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

export interface CropDiscoveryRequest {
  district: string;
  state: string;
  soilType: string;
  waterAvailability: 'rainfed' | 'limited_irrigation' | 'assured_irrigation' | 'drip_available';
  landSizeAcres: string;
  budgetLevel: 'low' | 'moderate' | 'flexible';
  language: SupportedLanguage;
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

export interface AskAssistantRequest {
  question: string;
  topic: 'crop_disease' | 'pest' | 'nutrient' | 'soil_water' | 'organic' | 'general';
  crop?: string;
  district: string;
  state: string;
  language: SupportedLanguage;
  weatherSummary?: string;
  verifiedKnowledge?: VerifiedKnowledgeContext[];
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
}

export interface DeepResearchRequest {
  topic: string;
  subject: string;
  question: string;
  state: string;
  district: string;
  language: SupportedLanguage;
  attachment?: UploadedFilePayload;
  verifiedKnowledge?: VerifiedKnowledgeContext[];
}

export interface DeepResearchResult {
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

export interface AIProviderInfo {
  id: string;
  name: string;
  role: string;
  status: 'connected' | 'not_configured' | 'active_reference';
  details: string;
}

export interface AIProvider {
  id: string;
  name: string;
  isConfigured(): boolean;
  diagnoseCrop(req: FarmerDiagnosisRequest): Promise<CropDiagnosisResult>;
  analyzeReport(req: ReportAnalysisRequest): Promise<ReportAnalysisResult>;
  discoverCrops(req: CropDiscoveryRequest): Promise<CropDiscoveryResult>;
  askAssistant(req: AskAssistantRequest): Promise<AskAssistantResult>;
}
