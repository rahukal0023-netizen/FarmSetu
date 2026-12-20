import { GoogleGenAI } from '@google/genai';
import {
  ICAR_SOIL_STANDARDS,
  ICAR_WATER_STANDARDS,
} from '../knowledge/agriculturalStandards.ts';
import type {
  AIProvider,
  AskAssistantRequest,
  AskAssistantResult,
  CropDiagnosisResult,
  CropDiscoveryRequest,
  CropDiscoveryResult,
  DeepResearchRequest,
  DeepResearchResult,
  FarmerDiagnosisRequest,
  ReportAnalysisRequest,
  ReportAnalysisResult,
  StructuredProblemItem,
  StructuredSolutionItem,
  SupportedLanguage,
} from './types.ts';

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_REQUEST_TIMEOUT_MS = 35_000;

const LANG_LABEL: Record<SupportedLanguage, string> = {
  en: 'Simple, natural, farmer-friendly English',
  hi: 'Simple, natural, everyday Hindi in Devanagari script (हिंदी) avoiding heavy academic jargon; keep scientific names, company names, and API/unit IDs accurate (e.g., ICAR, KVK, NPK, pH, EC, INR)',
  mr: 'Simple, natural, everyday Marathi in Devanagari script (मराठी) avoiding heavy academic jargon; keep scientific names, company names, and API/unit IDs accurate (e.g., ICAR, KVK, NPK, pH, EC, INR)',
};

const LOCALIZED_AI_ERRORS: Record<SupportedLanguage, Record<Exclude<DiagnosisErrorCode, 'SERVER_ERROR'>, string>> = {
  en: {
    API_NOT_CONFIGURED:
      'AI service is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
    INVALID_API_KEY:
      'AI API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    QUOTA_EXCEEDED:
      'AI analysis service is temporarily busy or quota-limited. Please wait briefly and try again.',
    MODEL_UNAVAILABLE:
      `Configured AI model (${PRIMARY_MODEL}) is currently unavailable. Please try again shortly.`,
    REQUEST_TIMEOUT:
      'Analysis timed out before completion. Your inputs are preserved—please try again.',
    NETWORK_ERROR:
      'Network interruption while communicating with the AI service. Please try again.',
    INVALID_AI_RESPONSE:
      'The AI returned an incomplete or unreadable response. Please try again.',
  },
  hi: {
    API_NOT_CONFIGURED:
      'सर्वर पर AI सेवा कॉन्फ़िगर नहीं है। Settings > Secrets में GEMINI_API_KEY जोड़ें।',
    INVALID_API_KEY:
      'AI API कुंजी अमान्य है या अनुमति नहीं है। कृपया Settings > Secrets में GEMINI_API_KEY जांचें।',
    QUOTA_EXCEEDED:
      'AI विश्लेषण सेवा अभी व्यस्त है या सीमा तक पहुँच गई है। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
    MODEL_UNAVAILABLE:
      `चयनित AI मॉडल (${PRIMARY_MODEL}) अभी उपलब्ध नहीं है। कृपया कुछ देर बाद प्रयास करें।`,
    REQUEST_TIMEOUT:
      'विश्लेषण पूरा होने से पहले समय समाप्त हो गया। आपका डेटा सुरक्षित है—कृपया पुनः प्रयास करें।',
    NETWORK_ERROR:
      'AI सेवा से जुड़ते समय नेटवर्क समस्या आई। कृपया पुनः प्रयास करें।',
    INVALID_AI_RESPONSE:
      'AI से अधूरा या अस्पष्ट उत्तर मिला। कृपया पुनः प्रयास करें।',
  },
  mr: {
    API_NOT_CONFIGURED:
      'सर्व्हरवर AI सेवा कॉन्फिगर केलेली नाही. Settings > Secrets मध्ये GEMINI_API_KEY जोडा.',
    INVALID_API_KEY:
      'AI API की अवैध आहे किंवा परवानगी नाही. कृपया Settings > Secrets मध्ये GEMINI_API_KEY तपासा.',
    QUOTA_EXCEEDED:
      'AI विश्लेषण सेवा सध्या व्यस्त आहे किंवा मर्यादेपर्यंत पोहोचली आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
    MODEL_UNAVAILABLE:
      `निवडलेले AI मॉडेल (${PRIMARY_MODEL}) सध्या उपलब्ध नाही. कृपया थोड्या वेळाने प्रयत्न करा.`,
    REQUEST_TIMEOUT:
      'विश्लेषण पूर्ण होण्यापूर्वी वेळ संपली. तुमची माहिती सुरक्षित आहे—कृपया पुन्हा प्रयत्न करा.',
    NETWORK_ERROR:
      'AI सेवेशी संपर्क साधताना नेटवर्क अडचण आली. कृपया पुन्हा प्रयत्न करा.',
    INVALID_AI_RESPONSE:
      'AI कडून अपूर्ण किंवा अस्पष्ट उत्तर मिळाले. कृपया पुन्हा प्रयत्न करा.',
  },
};

export type DiagnosisErrorCode =
  | 'API_NOT_CONFIGURED'
  | 'INVALID_API_KEY'
  | 'QUOTA_EXCEEDED'
  | 'MODEL_UNAVAILABLE'
  | 'REQUEST_TIMEOUT'
  | 'INVALID_AI_RESPONSE'
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR';

export class DiagnosisAiError extends Error {
  code: DiagnosisErrorCode;
  statusCode: number;
  transient: boolean;

  constructor(code: DiagnosisErrorCode, statusCode: number, message: string, transient = false) {
    super(message);
    this.name = 'DiagnosisAiError';
    this.code = code;
    this.statusCode = statusCode;
    this.transient = transient;
  }
}

export function classifyGeminiError(err: unknown, language: SupportedLanguage = 'en'): DiagnosisAiError {
  if (err instanceof DiagnosisAiError) return err;

  const langMsgs = LOCALIZED_AI_ERRORS[language] || LOCALIZED_AI_ERRORS.en;
  const rawMsg = err instanceof Error ? err.message : String(err);
  const lower = rawMsg.toLowerCase();

  if (rawMsg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
    return new DiagnosisAiError('API_NOT_CONFIGURED', 503, langMsgs.API_NOT_CONFIGURED, false);
  }

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated') ||
    (lower.includes('401') && lower.includes('auth')) ||
    (lower.includes('403') && lower.includes('key'))
  ) {
    return new DiagnosisAiError('INVALID_API_KEY', 401, langMsgs.INVALID_API_KEY, false);
  }

  if (
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('429') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('temporarily unavailable') ||
    lower.includes('503')
  ) {
    return new DiagnosisAiError(
      'QUOTA_EXCEEDED',
      lower.includes('429') || lower.includes('quota') ? 429 : 503,
      langMsgs.QUOTA_EXCEEDED,
      true
    );
  }

  if (
    lower.includes('not_found') ||
    lower.includes('model not found') ||
    lower.includes('is not supported') ||
    (lower.includes('404') && lower.includes('model'))
  ) {
    return new DiagnosisAiError('MODEL_UNAVAILABLE', 502, langMsgs.MODEL_UNAVAILABLE, false);
  }

  if (
    err instanceof Error &&
    (err.name === 'AbortError' || err.name === 'TimeoutError' || lower.includes('timeout') || lower.includes('aborted'))
  ) {
    return new DiagnosisAiError('REQUEST_TIMEOUT', 504, langMsgs.REQUEST_TIMEOUT, true);
  }

  if (
    lower.includes('econnreset') ||
    lower.includes('enotfound') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed') ||
    lower.includes('network')
  ) {
    return new DiagnosisAiError('NETWORK_ERROR', 502, langMsgs.NETWORK_ERROR, true);
  }

  if (rawMsg === 'EMPTY_AI_RESPONSE' || rawMsg === 'INVALID_AI_RESPONSE') {
    return new DiagnosisAiError('INVALID_AI_RESPONSE', 502, langMsgs.INVALID_AI_RESPONSE, true);
  }

  const sanitizedMsg = rawMsg
    .replace(/AIza[0-9A-Za-z\-_]{16,}/g, '[REDACTED_KEY]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]');
  const prefix =
    language === 'hi'
      ? 'विश्लेषण के दौरान अप्रत्याशित सर्वर त्रुटि:'
      : language === 'mr'
      ? 'विश्लेषणादरम्यान अनपेक्षित सर्व्हर त्रुटी:'
      : 'Unexpected server error during analysis:';
  return new DiagnosisAiError('SERVER_ERROR', 500, `${prefix} ${sanitizedMsg.slice(0, 180)}`, true);
}

function createGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: GEMINI_REQUEST_TIMEOUT_MS,
    },
  });
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new DiagnosisAiError('INVALID_AI_RESPONSE', 502, 'AI returned an empty response.', true);
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenced?.[1]) {
      try {
        return JSON.parse(fenced[1].trim());
      } catch {
        // continue
      }
    }
    const braced = trimmed.match(/(\{[\s\S]*\})/);
    if (braced?.[1]) {
      try {
        return JSON.parse(braced[1]);
      } catch {
        // continue
      }
    }
    throw new DiagnosisAiError(
      'INVALID_AI_RESPONSE',
      502,
      'AI response was malformed JSON and could not be displayed safely.',
      true
    );
  }
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((v) => String(v ?? '').trim()).filter((v) => v.length > 0);
}

const STREAMLINED_DIAGNOSIS_SCHEMA = {
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    crop_name: { type: 'string' },
    crop_identification_confidence: {
      type: 'string',
      enum: ['high', 'moderate', 'low', 'unknown'],
    },
    image_observations: { type: 'array', items: { type: 'string' } },
    possible_problems: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          confidence: { type: 'string', enum: ['high', 'moderate', 'low'] },
          reason: { type: 'string' },
        },
        required: ['name', 'confidence', 'reason'],
      },
    },
    confidence_level: {
      type: 'string',
      enum: ['high', 'moderate', 'low', 'insufficient_evidence'],
    },
    uncertainty_explanation: { type: 'string' },
    additional_information_needed: { type: 'array', items: { type: 'string' } },
    recommended_observations_or_tests: { type: 'array', items: { type: 'string' } },
    solutions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          category: { type: 'string' },
          steps: { type: 'array', items: { type: 'string' } },
          required_materials: { type: 'array', items: { type: 'string' } },
          estimated_cost_inr: { type: 'string' },
          benefits: { type: 'array', items: { type: 'string' } },
          risks: { type: 'array', items: { type: 'string' } },
          time_required: { type: 'string' },
          why_it_works: { type: 'string' },
        },
        required: [
          'title',
          'category',
          'steps',
          'required_materials',
          'estimated_cost_inr',
          'benefits',
          'risks',
          'time_required',
        ],
      },
    },
    recommended_option: {
      type: 'string',
      enum: ['solution_a', 'solution_b', 'expert_consult'],
    },
    recommendation_reason: { type: 'string' },
    expert_verification_required: { type: 'boolean' },
    kvk_guidance: { type: 'string' },
    safety_notice: { type: 'string' },
    soil_report_findings: { type: 'string' },
    water_report_findings: { type: 'string' },
    category: {
      type: 'string',
      enum: [
        'crop_disease',
        'nutrient_deficiency',
        'pest',
        'soil_health',
        'water_quality',
        'climate_stress',
        'other',
      ],
    },
    references: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
  required: [
    'success',
    'crop_name',
    'crop_identification_confidence',
    'image_observations',
    'possible_problems',
    'confidence_level',
    'uncertainty_explanation',
    'additional_information_needed',
    'recommended_observations_or_tests',
    'solutions',
    'recommended_option',
    'recommendation_reason',
    'expert_verification_required',
    'kvk_guidance',
    'safety_notice',
    'category',
    'references',
    'summary',
  ],
};

const SOLUTION_SCHEMA = {
  type: 'object',
  properties: {
    label: { type: 'string', enum: ['Solution A', 'Solution B'] },
    category: { type: 'string' },
    title: { type: 'string' },
    whatToDo: { type: 'string' },
    whyItWorks: { type: 'string' },
    implementationSteps: { type: 'array', items: { type: 'string' } },
    estimatedCostInr: { type: 'string' },
    requiredMaterials: { type: 'array', items: { type: 'string' } },
    expectedBenefits: { type: 'string' },
    timeRequired: { type: 'string' },
    potentialRisks: { type: 'string' },
    localAvailability: { type: 'string' },
    references: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'label',
    'category',
    'title',
    'whatToDo',
    'whyItWorks',
    'implementationSteps',
    'estimatedCostInr',
    'requiredMaterials',
    'expectedBenefits',
    'timeRequired',
    'potentialRisks',
    'localAvailability',
    'references',
  ],
};

const REPORT_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    extractedParameters: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          parameter: { type: 'string' },
          measuredValue: { type: 'string' },
          unit: { type: 'string' },
          icarReferenceRange: { type: 'string' },
          status: {
            type: 'string',
            enum: ['optimal', 'low', 'high', 'critical', 'not_tested'],
          },
          simpleExplanation: { type: 'string' },
        },
        required: [
          'parameter',
          'measuredValue',
          'unit',
          'icarReferenceRange',
          'status',
          'simpleExplanation',
        ],
      },
    },
    missingParameters: { type: 'array', items: { type: 'string' } },
    overallHealthSummary: { type: 'string' },
    simpleLocalExplanation: { type: 'string' },
    suitableCrops: { type: 'array', items: { type: 'string' } },
    improvementPlan: {
      type: 'object',
      properties: {
        immediateSolutionA: SOLUTION_SCHEMA,
        scientificSolutionB: SOLUTION_SCHEMA,
      },
      required: ['immediateSolutionA', 'scientificSolutionB'],
    },
    longTermPlan: { type: 'array', items: { type: 'string' } },
    safetyAndLabNotice: { type: 'string' },
  },
  required: [
    'extractedParameters',
    'missingParameters',
    'overallHealthSummary',
    'simpleLocalExplanation',
    'suitableCrops',
    'improvementPlan',
    'longTermPlan',
    'safetyAndLabNotice',
  ],
};

const CROP_DISCOVERY_SCHEMA = {
  type: 'object',
  properties: {
    regionalContext: { type: 'string' },
    opportunities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          category: {
            type: 'string',
            enum: [
              'Alternative Crop',
              'Medicinal & Aromatic',
              'Processing Crop',
              'High-Value Horticulture',
              'Agroforestry',
              'Intercropping',
              'Agri-Waste Business',
            ],
          },
          suitabilityScore: { type: 'number' },
          cropDuration: { type: 'string' },
          soilSuitability: { type: 'string' },
          climateCompatibility: { type: 'string' },
          waterRequirement: { type: 'string' },
          waterLevelTag: { type: 'string', enum: ['Low', 'Moderate', 'High'] },
          seedAndInputNeeds: { type: 'string' },
          investmentPerAcreInr: { type: 'number' },
          expectedYield: { type: 'string' },
          expectedPriceRangeInr: { type: 'string' },
          grossRevenuePerAcreInr: { type: 'number' },
          estimatedExpensesPerAcreInr: { type: 'number' },
          expectedNetProfitPerAcreInr: { type: 'number' },
          estimatedCultivationCostInr: { type: 'string' },
          harvestingAndStorage: { type: 'string' },
          potentialBuyers: { type: 'string' },
          processingOpportunities: { type: 'string' },
          marketRisks: { type: 'string' },
          riskLevel: { type: 'string', enum: ['Low', 'Moderate', 'High'] },
          agronomicNotes: { type: 'string' },
          assumptionsNote: { type: 'string' },
        },
        required: [
          'name',
          'category',
          'suitabilityScore',
          'cropDuration',
          'soilSuitability',
          'climateCompatibility',
          'waterRequirement',
          'waterLevelTag',
          'seedAndInputNeeds',
          'investmentPerAcreInr',
          'expectedYield',
          'expectedPriceRangeInr',
          'grossRevenuePerAcreInr',
          'estimatedExpensesPerAcreInr',
          'expectedNetProfitPerAcreInr',
          'estimatedCultivationCostInr',
          'harvestingAndStorage',
          'potentialBuyers',
          'processingOpportunities',
          'marketRisks',
          'riskLevel',
          'agronomicNotes',
          'assumptionsNote',
        ],
      },
    },
    riskDisclaimer: { type: 'string' },
  },
  required: ['regionalContext', 'opportunities', 'riskDisclaimer'],
};

const DEEP_RESEARCH_SCHEMA = {
  type: 'object',
  properties: {
    executiveSummary: { type: 'string' },
    keyFindings: { type: 'array', items: { type: 'string' } },
    practicalOptions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          approach: { type: 'string' },
          estimatedCostInr: { type: 'string' },
          suitability: { type: 'string' },
          risks: { type: 'string' },
        },
        required: ['title', 'approach', 'estimatedCostInr', 'suitability', 'risks'],
      },
    },
    implementationRoadmap: { type: 'array', items: { type: 'string' } },
    economicsAndAssumptions: { type: 'string' },
    dataGapsAndUncertainties: { type: 'string' },
    recommendedNextSteps: { type: 'array', items: { type: 'string' } },
    references: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          source: { type: 'string' },
          url: { type: 'string' },
        },
        required: ['title', 'source'],
      },
    },
  },
  required: [
    'executiveSummary',
    'keyFindings',
    'practicalOptions',
    'implementationRoadmap',
    'economicsAndAssumptions',
    'dataGapsAndUncertainties',
    'recommendedNextSteps',
    'references',
  ],
};

const ASK_ASSISTANT_SCHEMA = {
  type: 'object',
  properties: {
    cropIdentified: { type: 'string' },
    answerSummary: { type: 'string' },
    likelyCauses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          cause: { type: 'string' },
          likelihood: { type: 'string', enum: ['likely', 'possible', 'uncertain'] },
          reason: { type: 'string' },
        },
        required: ['cause', 'likelihood', 'reason'],
      },
    },
    uncertaintyDisclosure: { type: 'string' },
    optionA: SOLUTION_SCHEMA,
    optionB: SOLUTION_SCHEMA,
    preventiveMeasures: { type: 'array', items: { type: 'string' } },
    kvkEscalationReason: { type: 'string' },
    safetyNotice: { type: 'string' },
    references: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'cropIdentified',
    'answerSummary',
    'likelyCauses',
    'uncertaintyDisclosure',
    'optionA',
    'optionB',
    'preventiveMeasures',
    'kvkEscalationReason',
    'safetyNotice',
    'references',
  ],
};

const TRANSLATE_BATCH_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          index: { type: 'number' },
          translatedText: { type: 'string' },
        },
        required: ['index', 'translatedText'],
      },
    },
  },
  required: ['items'],
};

function buildFileContentBlock(file: { mimeType: string; base64Data: string }) {
  if (file.mimeType === 'application/pdf') {
    return {
      type: 'document' as const,
      mime_type: 'application/pdf',
      data: file.base64Data,
    };
  }
  return {
    type: 'image' as const,
    mime_type: file.mimeType,
    data: file.base64Data,
  };
}

function buildDiagnosisContentBlocks(req: FarmerDiagnosisRequest): Array<Record<string, unknown>> {
  const contentBlocks: Array<Record<string, unknown>> = [];

  for (const img of req.cropImages.slice(0, 3)) {
    contentBlocks.push(buildFileContentBlock(img));
  }
  if (req.soilReport) {
    contentBlocks.push({
      type: 'text',
      text: `Attached Soil Testing Report (${req.soilReport.name}):`,
    });
    contentBlocks.push(buildFileContentBlock(req.soilReport));
  }
  if (req.waterReport) {
    contentBlocks.push({
      type: 'text',
      text: `Attached Water Testing Report (${req.waterReport.name}):`,
    });
    contentBlocks.push(buildFileContentBlock(req.waterReport));
  }

  const labStandardsSection =
    req.soilReport || req.waterReport
      ? `\nICAR Soil/Water Thresholds:\n${req.soilReport ? `Soil: ${JSON.stringify(ICAR_SOIL_STANDARDS)}\n` : ''}${req.waterReport ? `Water: ${JSON.stringify(ICAR_WATER_STANDARDS)}\n` : ''}`
      : '';

  const knowledgeSection =
    req.verifiedKnowledge && req.verifiedKnowledge.length > 0
      ? `\nVerified ICAR/KVK Knowledge Sources (prioritise if relevant):\n${JSON.stringify(
          req.verifiedKnowledge.slice(0, 4)
        )}`
      : '';

  const promptText = `You are an agricultural image-analysis assistant supporting Indian farmers.

Carefully inspect the supplied photograph(s) and field details.

Identify:
1. Whether the image contains a plant or crop.
2. Crop species, if identifiable.
3. Visible symptoms.
4. Possible disease, pest, nutrient deficiency or environmental stress.
5. At least two possible explanations when diagnosis is uncertain.
6. Confidence level and reasons for uncertainty.
7. Additional photographs or tests needed for confirmation.

Provide at least TWO practical intervention options:
- solutions[0]: Immediate, low-cost, affordable farm-level intervention (Solution A).
- solutions[1]: Scientific, soil-test/KVK-guided or precision technology option (Solution B).

For each option explain:
- Implementation steps.
- Required materials.
- Approximate Indian rupee cost (INR).
- Expected benefits.
- Risks and limitations.
- Time required.

Use reliable Indian agricultural research (ICAR, KVK, State Agricultural Universities, CIBRC) and approved recommendations.
Never invent pesticide doses, chemical combinations or fertiliser application rates.
If the image is unclear, blurry, or does not contain a plant, say so clearly in crop_name, image_observations, and summary, set confidence_level to "insufficient_evidence", and still provide two practical safe next-step options (e.g., retaking clear daylight photos / visiting nearest KVK).
Never present a visual suspicion as a confirmed diagnosis.
Respond in ${LANG_LABEL[req.language]} for every human-readable field while keeping enum values in exact English schema strings. Keep bullet items concise and practical.

Farmer Context:
- Location: ${req.village ? `Village ${req.village}, ` : ''}${req.taluka ? `Taluka/Block ${req.taluka}, ` : ''}${req.district}, ${req.state}${req.pinCode ? ` (PIN: ${req.pinCode})` : ''}
- Weather Context: ${req.weatherSummary || 'Not available'}
- Farmer Description: ${req.problemDescription || 'No written description provided; inspect attached image(s)/report(s).'}
- Crop Photographs Attached: ${req.cropImages.length}
${labStandardsSection}${knowledgeSection}`;

  contentBlocks.push({ type: 'text', text: promptText });
  return contentBlocks;
}

function validateAndNormalizeDiagnosis(
  rawObj: unknown,
  req: FarmerDiagnosisRequest,
  latencyMs: number
): CropDiagnosisResult {
  if (!rawObj || typeof rawObj !== 'object') {
    throw new DiagnosisAiError('INVALID_AI_RESPONSE', 502, 'AI response was not a valid JSON object.', true);
  }
  const d = rawObj as Record<string, unknown>;

  const cropName = String(d.crop_name ?? '').trim();
  const summary = String(d.summary ?? '').trim();
  const observations = asStringArray(d.image_observations);
  const additionalInfo = asStringArray(d.additional_information_needed);
  const recommendedTests = asStringArray(d.recommended_observations_or_tests);
  const references = asStringArray(d.references);

  const rawProblems = Array.isArray(d.possible_problems) ? d.possible_problems : [];
  const possibleProblems: StructuredProblemItem[] = rawProblems
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
    .map((p) => {
      const conf = String(p.confidence || 'low').toLowerCase();
      return {
        name: String(p.name ?? '').trim(),
        confidence: (conf === 'high' || conf === 'moderate' ? conf : 'low') as 'high' | 'moderate' | 'low',
        reason: String(p.reason ?? '').trim(),
      };
    })
    .filter((p) => p.name.length > 0);

  const rawSolutions = Array.isArray(d.solutions) ? d.solutions : [];
  const solutions: StructuredSolutionItem[] = rawSolutions
    .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
    .map((s) => ({
      title: String(s.title ?? '').trim(),
      steps: asStringArray(s.steps),
      required_materials: asStringArray(s.required_materials),
      estimated_cost_inr: String(s.estimated_cost_inr ?? '').trim(),
      benefits: asStringArray(s.benefits),
      risks: asStringArray(s.risks),
      time_required: String(s.time_required ?? '').trim(),
    }))
    .filter((s) => s.title.length > 0 && s.steps.length > 0);

  // Guard against empty or incomplete outputs
  if (!cropName || !summary || observations.length === 0 || possibleProblems.length === 0 || solutions.length < 2) {
    throw new DiagnosisAiError(
      'INVALID_AI_RESPONSE',
      502,
      'AI returned an incomplete crop diagnosis without two actionable solutions. Please click Retry Analysis.',
      true
    );
  }

  const rawSol0 = rawSolutions[0] as Record<string, unknown>;
  const rawSol1 = rawSolutions[1] as Record<string, unknown>;

  const mapSolution = (
    sol: StructuredSolutionItem,
    raw: Record<string, unknown>,
    label: 'Solution A' | 'Solution B',
    defaultCategory: string
  ) => ({
    label,
    category: String(raw?.category || defaultCategory),
    title: sol.title,
    whatToDo: sol.steps[0] || summary,
    whyItWorks: String(raw?.why_it_works || sol.benefits[0] || summary),
    implementationSteps: sol.steps,
    estimatedCostInr: sol.estimated_cost_inr || 'INR 500 - 1,500 per acre',
    requiredMaterials:
      sol.required_materials && sol.required_materials.length > 0
        ? sol.required_materials
        : ['Consult local KVK / FPO outlet for verified inputs'],
    expectedBenefits: sol.benefits.join(' · ') || 'Supports symptom recovery and crop stability.',
    timeRequired: sol.time_required || '3–10 days',
    potentialRisks: sol.risks.join(' · ') || 'Monitor crop response and verify with KVK if symptoms spread.',
    localAvailability: `Available locally across ${req.district}, ${req.state} via FPOs and KVK centres.`,
    references: references.length > 0 ? references : ['ICAR / State Agricultural University Package of Practices'],
  });

  const confidenceLevel =
    d.confidence_level === 'high' ||
    d.confidence_level === 'moderate' ||
    d.confidence_level === 'low' ||
    d.confidence_level === 'insufficient_evidence'
      ? d.confidence_level
      : 'moderate';

  const cropConf =
    d.crop_identification_confidence === 'high' ||
    d.crop_identification_confidence === 'moderate' ||
    d.crop_identification_confidence === 'low' ||
    d.crop_identification_confidence === 'unknown'
      ? d.crop_identification_confidence
      : 'moderate';

  const recOpt =
    d.recommended_option === 'solution_a' ||
    d.recommended_option === 'solution_b' ||
    d.recommended_option === 'expert_consult'
      ? d.recommended_option
      : 'solution_a';

  const category =
    d.category === 'crop_disease' ||
    d.category === 'nutrient_deficiency' ||
    d.category === 'pest' ||
    d.category === 'soil_health' ||
    d.category === 'water_quality' ||
    d.category === 'climate_stress'
      ? d.category
      : 'other';

  return {
    success: true,
    analysisMode: 'live_ai',
    modelUsed: PRIMARY_MODEL,
    latencyMs,
    crop_name: cropName,
    image_observations: observations,
    possible_problems: possibleProblems,
    additional_information_needed: additionalInfo,
    solutions,
    expert_verification_required: d.expert_verification_required !== false,
    references,
    summary,
    identifiedCrop: cropName,
    cropIdentificationConfidence: cropConf,
    visibleSymptoms: observations,
    possibleCauses: possibleProblems.map((p) => ({
      cause: p.reason ? `${p.name} — ${p.reason}` : p.name,
      likelihood: p.confidence === 'high' ? 'likely' : p.confidence === 'moderate' ? 'possible' : 'uncertain',
      evidenceStatus: p.confidence === 'high' ? 'established_agronomy' : 'field_hypothesis',
    })),
    confidenceLevel,
    uncertaintyExplanation: String(d.uncertainty_explanation || summary),
    missingInformation: additionalInfo,
    recommendedTestsOrObservations:
      recommendedTests.length > 0 ? recommendedTests : additionalInfo,
    solutionA: mapSolution(solutions[0], rawSol0, 'Solution A', 'Immediate Affordable Action'),
    solutionB: mapSolution(solutions[1], rawSol1, 'Solution B', 'Scientific / KVK-Guided Action'),
    recommendedOption: recOpt,
    recommendationReason: String(d.recommendation_reason || summary),
    safetyNotice: String(
      d.safety_notice ||
        'Never apply unverified chemical dosages. Verify threshold levels and CIBRC-approved labels with your local KVK officer.'
    ),
    kvkConsultationRequired: d.expert_verification_required !== false,
    kvkGuidance: String(
      d.kvk_guidance ||
        `Consult ${req.district} Krishi Vigyan Kendra (KVK) if symptoms worsen or affect new leaves.`
    ),
    soilReportFindings: typeof d.soil_report_findings === 'string' && d.soil_report_findings.trim() ? d.soil_report_findings.trim() : undefined,
    waterReportFindings: typeof d.water_report_findings === 'string' && d.water_report_findings.trim() ? d.water_report_findings.trim() : undefined,
    category,
    primaryIssueShort: possibleProblems[0]?.name || summary.slice(0, 120),
  };
}

function runWithTimeout<T>(promise: Promise<T>, timeoutMs: number, abortController: AbortController): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      abortController.abort();
      reject(
        new DiagnosisAiError(
          'REQUEST_TIMEOUT',
          504,
          'Crop analysis timed out before completion. Your uploaded photos are preserved—please click Retry Analysis.',
          true
        )
      );
    }, timeoutMs);

    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export class GeminiAgriculturalProvider implements AIProvider {
  id = PRIMARY_MODEL;
  name = 'Google Gemini 3.5 Flash Lite (Multimodal Agronomic Engine)';

  isConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY;
    return Boolean(key && key.trim().length > 0 && key !== 'MY_GEMINI_API_KEY');
  }

  async diagnoseCropStream(
    req: FarmerDiagnosisRequest,
    onMilestone: (stage: 'examining' | 'preparing_solutions') => void,
    externalSignal?: AbortSignal
  ): Promise<CropDiagnosisResult> {
    if (!this.isConfigured()) {
      throw new DiagnosisAiError(
        'API_NOT_CONFIGURED',
        503,
        'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
        false
      );
    }

    const tStart = Date.now();
    const ai = createGeminiClient();
    const contentBlocks = buildDiagnosisContentBlocks(req);
    const localAbort = new AbortController();

    const onExternalAbort = () => localAbort.abort();
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

    const executeStream = async () => {
      const stream = await ai.interactions.create({
        model: PRIMARY_MODEL,
        system_instruction: `You are a senior Indian Agricultural Scientist and Plant Pathologist advising Indian farmers via FarmSetu. Respond concisely, accurately, and safely strictly in ${LANG_LABEL[req.language]}. Keep JSON schema enum values in exact English.`,
        input: contentBlocks as unknown as string,
        store: false,
        stream: true,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STREAMLINED_DIAGNOSIS_SCHEMA,
        },
      });

      let fullText = '';
      let emittedExamining = false;
      let emittedSolutions = false;

      for await (const event of stream) {
        if (localAbort.signal.aborted || externalSignal?.aborted) {
          throw new DiagnosisAiError('REQUEST_TIMEOUT', 504, 'Analysis request was cancelled or timed out.', true);
        }
        const ev = event as unknown as {
          event_type?: string;
          error?: { message?: string; code?: string };
          delta?: { type?: string; text?: string };
          interaction?: {
            output_text?: string;
            steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
          };
        };

        if (ev.event_type === 'error') {
          throw new Error(ev.error?.message || 'Gemini stream returned an error event.');
        } else if (ev.event_type === 'step.delta' && ev.delta?.type === 'text' && ev.delta.text) {
          if (!emittedExamining) {
            emittedExamining = true;
            onMilestone('examining');
          }
          fullText += ev.delta.text;
          if (!emittedSolutions && (fullText.includes('"solutions"') || fullText.length > 500)) {
            emittedSolutions = true;
            onMilestone('preparing_solutions');
          }
        } else if (ev.event_type === 'interaction.created' || ev.event_type === 'step.start') {
          if (!emittedExamining) {
            emittedExamining = true;
            onMilestone('examining');
          }
        } else if (ev.event_type === 'interaction.completed' && !fullText.trim()) {
          if (ev.interaction?.output_text) {
            fullText = ev.interaction.output_text;
          } else if (Array.isArray(ev.interaction?.steps)) {
            for (const step of ev.interaction.steps) {
              if (step.type === 'model_output' && Array.isArray(step.content)) {
                for (const c of step.content) {
                  if (c.type === 'text' && c.text) fullText += c.text;
                }
              }
            }
          }
        }
      }

      if (!emittedSolutions) {
        onMilestone('preparing_solutions');
      }

      const parsed = extractJsonObject(fullText);
      return validateAndNormalizeDiagnosis(parsed, req, Date.now() - tStart);
    };

    try {
      return await runWithTimeout(executeStream(), GEMINI_REQUEST_TIMEOUT_MS, localAbort);
    } catch (err) {
      throw classifyGeminiError(err, req.language);
    } finally {
      externalSignal?.removeEventListener('abort', onExternalAbort);
    }
  }

  async diagnoseCrop(req: FarmerDiagnosisRequest): Promise<CropDiagnosisResult> {
    return this.diagnoseCropStream(req, () => undefined);
  }

  async analyzeReport(req: ReportAnalysisRequest): Promise<ReportAnalysisResult> {
    if (!this.isConfigured()) {
      throw new DiagnosisAiError('API_NOT_CONFIGURED', 503, 'GEMINI_API_KEY is not configured.', false);
    }
    const ai = createGeminiClient();
    const standards = req.reportType === 'soil' ? ICAR_SOIL_STANDARDS : ICAR_WATER_STANDARDS;
    const contentBlocks: Array<Record<string, unknown>> = [];

    if (req.file) {
      contentBlocks.push(buildFileContentBlock(req.file));
    }

    const promptText = `
Analyze this Indian ${req.reportType.toUpperCase()} testing report and return structured JSON.

Context:
- Location: ${req.district}, ${req.state}
- Report Type: ${req.reportType}
- Uploaded File: ${req.file ? req.file.name : 'None (manual entry)'}
- Manual Parameters Provided: ${req.manualParameters ? JSON.stringify(req.manualParameters) : 'None'}
- Target Language: ${LANG_LABEL[req.language]}

ICAR Reference Thresholds:
${JSON.stringify(standards)}

CRITICAL RULES:
1. Extract ONLY parameters actually visible in the uploaded report or provided manually.
2. NEVER assume, interpolate, or invent missing test values. For any standard parameter not found in the input, list it in missingParameters and set status to "not_tested" with measuredValue "Not tested / Not visible".
3. Write simpleLocalExplanation, simpleExplanation, and improvementPlan text in ${LANG_LABEL[req.language]}.
4. Provide TWO solutions in improvementPlan: immediateSolutionA (label "Solution A") and scientificSolutionB (label "Solution B"), with INR costs and ICAR/KVK references.
5. Never invent unverified chemical dosage rates; instruct farmers to verify exact gypsum/lime/micronutrient doses with their local KVK or Soil Health Card officer.
`;

    contentBlocks.push({ type: 'text', text: promptText });
    const abortCtrl = new AbortController();

    try {
      const interaction = await runWithTimeout(
        ai.interactions.create({
          model: PRIMARY_MODEL,
          system_instruction: `You are an ICAR-trained Indian Soil & Water Agronomist. Extract lab values faithfully without fabricating missing numbers, compare against ICAR ranges, and write all human-readable explanations strictly in ${LANG_LABEL[req.language]}. Keep JSON schema enum values in exact English.`,
          input: contentBlocks as unknown as string,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: REPORT_ANALYSIS_SCHEMA,
          },
        }),
        GEMINI_REQUEST_TIMEOUT_MS,
        abortCtrl
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) throw new Error('EMPTY_AI_RESPONSE');
      const parsed = extractJsonObject(rawText) as Omit<
        ReportAnalysisResult,
        'analysisMode' | 'modelUsed' | 'reportType'
      >;
      return {
        ...parsed,
        reportType: req.reportType,
        analysisMode: 'live_ai',
        modelUsed: PRIMARY_MODEL,
      };
    } catch (err) {
      throw classifyGeminiError(err, req.language);
    }
  }

  async discoverCrops(req: CropDiscoveryRequest): Promise<CropDiscoveryResult> {
    if (!this.isConfigured()) {
      throw new DiagnosisAiError('API_NOT_CONFIGURED', 503, 'GEMINI_API_KEY is not configured.', false);
    }
    const ai = createGeminiClient();

    const promptText = `
Recommend 6 to 8 realistic, region-appropriate crop and diversification opportunities for an Indian farmer (provide at least 5 and up to 10 only where evidence supports local suitability).

Farmer Profile:
- District & State: ${req.district}, ${req.state}
- Soil Type / Notes: ${req.soilType}
- Water Availability: ${req.waterAvailability}
- Landholding Size: ${req.landSizeAcres} acres
- Budget Comfort: ${req.budgetLevel}
- Target Language: ${LANG_LABEL[req.language]}

Requirements:
1. Cover a practical mix across Alternative Crops, Intercropping, Medicinal & Aromatic Plants (CIMAP/NMPB), Processing Crops, High-Value Horticulture, Agroforestry, and Agri-Waste micro-enterprises suited to ${req.district}, ${req.state}.
2. Provide numeric estimates (INR per acre) clearly grounded in typical Indian smallholder budgets:
   - suitabilityScore (integer 40 to 95 reflecting local soil/water/climate match)
   - investmentPerAcreInr, estimatedExpensesPerAcreInr, grossRevenuePerAcreInr, expectedNetProfitPerAcreInr (ensure expectedNetProfitPerAcreInr ≈ grossRevenuePerAcreInr - estimatedExpensesPerAcreInr)
   - expectedYield, expectedPriceRangeInr, seedAndInputNeeds, harvestingAndStorage
   - assumptionsNote explicitly stating price/yield assumptions and noting these are illustrative planning estimates, NOT guaranteed market returns.
3. NEVER fabricate fake company buyer contracts or guarantee future prices. Refer to real market types (APMC mandis, FPO collectives, spice boards, processors, NMPB clusters).
4. Write human-readable fields in ${LANG_LABEL[req.language]} (keep enum strings: category, waterLevelTag, riskLevel in exact English).
`;

    const abortCtrl = new AbortController();
    try {
      const interaction = await runWithTimeout(
        ai.interactions.create({
          model: PRIMARY_MODEL,
          system_instruction: `You are an Indian Agricultural Economist and Crop Diversification Specialist (ICAR/KVK/NMPB). Recommend realistic opportunities for smallholders with honest financial assumptions and never promise guaranteed profits. Write all human-readable text strictly in ${LANG_LABEL[req.language]}.`,
          input: promptText,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: CROP_DISCOVERY_SCHEMA,
          },
        }),
        40_000,
        abortCtrl
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) throw new Error('EMPTY_AI_RESPONSE');
      const parsed = extractJsonObject(rawText) as Omit<
        CropDiscoveryResult,
        'analysisMode' | 'modelUsed'
      >;
      return {
        ...parsed,
        opportunities: (parsed.opportunities || []).slice(0, 10).map((opp) => ({
          ...opp,
          suitabilityScore: Math.max(30, Math.min(98, Math.round(Number(opp.suitabilityScore) || 65))),
          investmentPerAcreInr: Math.max(0, Math.round(Number(opp.investmentPerAcreInr) || 0)),
          estimatedExpensesPerAcreInr: Math.max(0, Math.round(Number(opp.estimatedExpensesPerAcreInr) || 0)),
          grossRevenuePerAcreInr: Math.max(0, Math.round(Number(opp.grossRevenuePerAcreInr) || 0)),
          expectedNetProfitPerAcreInr: Math.round(
            Number(opp.expectedNetProfitPerAcreInr) ||
              (Number(opp.grossRevenuePerAcreInr) || 0) - (Number(opp.estimatedExpensesPerAcreInr) || 0)
          ),
        })),
        analysisMode: 'live_ai',
        modelUsed: PRIMARY_MODEL,
      };
    } catch (err) {
      throw classifyGeminiError(err, req.language);
    }
  }

  async conductDeepResearch(req: DeepResearchRequest): Promise<DeepResearchResult> {
    if (!this.isConfigured()) {
      throw new DiagnosisAiError('API_NOT_CONFIGURED', 503, 'GEMINI_API_KEY is not configured.', false);
    }
    const ai = createGeminiClient();
    const contentBlocks: Array<Record<string, unknown>> = [];
    if (req.attachment) {
      contentBlocks.push(buildFileContentBlock(req.attachment));
    }

    const knowledgeCtx =
      req.verifiedKnowledge && req.verifiedKnowledge.length > 0
        ? `\nVerified Knowledge Context:\n${JSON.stringify(req.verifiedKnowledge.slice(0, 5))}`
        : '';

    contentBlocks.push({
      type: 'text',
      text: `Perform a thorough, practical agricultural research briefing for an Indian farmer using verified agronomic knowledge (ICAR, KVK, FAO, ICRISAT, CGIAR, CABI, State Agricultural Universities, CIBRC).

Research Request:
- Topic: ${req.topic}
- Subject / Crop: ${req.subject}
- Location: ${req.district}, ${req.state}, India
- Detailed Question: ${req.question}
- Target Language: ${LANG_LABEL[req.language]}
${knowledgeCtx}

STRICT INSTRUCTIONS:
1. Respond in ${LANG_LABEL[req.language]} for every readable text field.
2. Provide at least TWO practical, differentiated options in practicalOptions with honest INR cost ranges and risks.
3. Explicitly list assumptions and data gaps (do not fabricate yield guarantees, pesticide doses, or private buyer names).
4. Cite reputable institutions (ICAR, KVK, FAO, ICRISAT, etc.) honestly in references. Only include official URLs you are confident exist (or omit url field if unsure).
5. Do not promise human expert consultation.`,
    });

    const abortCtrl = new AbortController();
    try {
      const interaction = await runWithTimeout(
        ai.interactions.create({
          model: PRIMARY_MODEL,
          system_instruction: `You are a senior Indian Agricultural Research Scientist preparing an evidence-based structured briefing for FarmSetu. Never invent dosages, guaranteed returns, or unverified citations. Write all human-readable text strictly in ${LANG_LABEL[req.language]}.`,
          input: contentBlocks as unknown as string,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: DEEP_RESEARCH_SCHEMA,
          },
        }),
        45_000,
        abortCtrl
      );
      const rawText = interaction.output_text?.trim();
      if (!rawText) throw new Error('EMPTY_AI_RESPONSE');
      const parsed = extractJsonObject(rawText) as Omit<
        DeepResearchResult,
        'analysisMode' | 'modelUsed'
      >;
      return {
        ...parsed,
        analysisMode: 'live_ai',
        modelUsed: PRIMARY_MODEL,
      };
    } catch (err) {
      throw classifyGeminiError(err, req.language);
    }
  }

  async askAssistant(req: AskAssistantRequest): Promise<AskAssistantResult> {
    if (!this.isConfigured()) {
      throw new DiagnosisAiError('API_NOT_CONFIGURED', 503, 'GEMINI_API_KEY is not configured.', false);
    }
    const tStart = Date.now();
    const ai = createGeminiClient();
    const knowledgeContext =
      req.verifiedKnowledge && req.verifiedKnowledge.length > 0
        ? `\nVerified ICAR/KVK Knowledge Context:\n${JSON.stringify(req.verifiedKnowledge.slice(0, 4))}`
        : '';

    const promptText = `You are FarmSetu AI, a practical Indian agricultural research assistant helping farmers with text questions.

Farmer Question Context:
- Topic: ${req.topic}
- Crop (if specified): ${req.crop || 'Infer from question or mark general farming'}
- Location: ${req.district}, ${req.state}
- Weather Context: ${req.weatherSummary || 'Not provided'}
- Target Response Language: ${LANG_LABEL[req.language]}
- Question: "${req.question}"
${knowledgeContext}

STRICT RULES:
1. Respond in ${LANG_LABEL[req.language]} for every human-readable field while preserving exact schema enum strings.
2. Provide at least TWO practical, scientifically grounded options:
   - optionA (label: "Solution A"): Organic / low-cost / cultural farm-level practice.
   - optionB (label: "Solution B"): Conventional / soil-test / KVK-guided IPM or nutrient option.
3. Explicitly state uncertainty and what cannot be confirmed from text alone (uncertaintyDisclosure), plus when to escalate to nearest KVK / SAU officer.
4. NEVER invent chemical pesticide dosages, tank-mix ratios, or fertilizer application quantities without verified lab/KVK testing.
5. Cite reliable Indian agricultural bodies (ICAR, KVK, State Agricultural Universities, CIBRC, IISS).
6. Include realistic estimated costs in INR per acre.`;

    const abortCtrl = new AbortController();
    try {
      const interaction = await runWithTimeout(
        ai.interactions.create({
          model: PRIMARY_MODEL,
          system_instruction: `You are a senior Indian ICAR Agronomist and Plant Health Advisor on FarmSetu. Give honest, practical, safe two-option guidance without fabricating chemical doses or guaranteed yields. Write all human-readable text strictly in ${LANG_LABEL[req.language]}.`,
          input: promptText,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: ASK_ASSISTANT_SCHEMA,
          },
        }),
        GEMINI_REQUEST_TIMEOUT_MS,
        abortCtrl
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) throw new Error('EMPTY_AI_RESPONSE');
      const parsed = extractJsonObject(rawText) as Omit<
        AskAssistantResult,
        'success' | 'analysisMode' | 'modelUsed' | 'latencyMs'
      >;
      if (!parsed?.answerSummary || !parsed?.optionA?.title || !parsed?.optionB?.title) {
        throw new Error('INVALID_AI_RESPONSE');
      }
      return {
        ...parsed,
        success: true,
        analysisMode: 'live_ai',
        modelUsed: PRIMARY_MODEL,
        latencyMs: Date.now() - tStart,
      };
    } catch (err) {
      throw classifyGeminiError(err, req.language);
    }
  }

  async translateBatch(
    texts: string[],
    targetLanguage: SupportedLanguage
  ): Promise<string[]> {
    if (targetLanguage === 'en' || texts.length === 0) {
      return texts;
    }
    if (!this.isConfigured()) {
      throw new DiagnosisAiError('API_NOT_CONFIGURED', 503, 'GEMINI_API_KEY is not configured.', false);
    }
    const ai = createGeminiClient();
    const indexedInput = texts.map((text, index) => ({ index, text }));

    const promptText = `Translate the following Indian agricultural UI/article snippets into ${LANG_LABEL[targetLanguage]}.
Rules:
- Keep technical terms (like ICAR, KVK, NPK, pH, EC, dS/m, ppm, INR) clear and familiar to Indian farmers.
- Preserve meaning accurately without adding claims, pesticide dosages, or extra sentences.
- Return translations matching exact index values.

Input JSON:
${JSON.stringify(indexedInput)}`;

    const abortCtrl = new AbortController();
    try {
      const interaction = await runWithTimeout(
        ai.interactions.create({
          model: PRIMARY_MODEL,
          system_instruction:
            'You are an accurate agricultural translator for English, Hindi, and Marathi. Return exact JSON matching the schema.',
          input: promptText,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: TRANSLATE_BATCH_SCHEMA,
          },
        }),
        20_000,
        abortCtrl
      );
      const rawText = interaction.output_text?.trim();
      if (!rawText) throw new Error('EMPTY_AI_RESPONSE');
      const parsed = extractJsonObject(rawText) as {
        items?: Array<{ index: number; translatedText: string }>;
      };
      const out = [...texts];
      for (const item of parsed.items || []) {
        if (
          typeof item.index === 'number' &&
          item.index >= 0 &&
          item.index < texts.length &&
          typeof item.translatedText === 'string' &&
          item.translatedText.trim()
        ) {
          out[item.index] = item.translatedText.trim();
        }
      }
      return out;
    } catch (err) {
      throw classifyGeminiError(err, targetLanguage);
    }
  }
}
