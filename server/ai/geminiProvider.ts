import { GoogleGenAI } from '@google/genai';
import {
  ICAR_SOIL_STANDARDS,
  ICAR_WATER_STANDARDS,
} from '../knowledge/agriculturalStandards.ts';
import type {
  AIProvider,
  CropDiagnosisResult,
  CropDiscoveryRequest,
  CropDiscoveryResult,
  FarmerDiagnosisRequest,
  ReportAnalysisRequest,
  ReportAnalysisResult,
  SupportedLanguage,
} from './types.ts';

const LANG_LABEL: Record<SupportedLanguage, string> = {
  en: 'Simple, farmer-friendly English',
  hi: 'Simple, everyday Hindi (Devanagari script) avoiding heavy academic jargon',
  mr: 'Simple, everyday Marathi (Devanagari script) avoiding heavy academic jargon',
};

function createGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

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

const CROP_DIAGNOSIS_SCHEMA = {
  type: 'object',
  properties: {
    identifiedCrop: { type: 'string' },
    cropIdentificationConfidence: {
      type: 'string',
      enum: ['high', 'moderate', 'low', 'unknown'],
    },
    visibleSymptoms: { type: 'array', items: { type: 'string' } },
    possibleCauses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          cause: { type: 'string' },
          likelihood: { type: 'string', enum: ['likely', 'possible', 'uncertain'] },
          evidenceStatus: {
            type: 'string',
            enum: ['established_agronomy', 'field_hypothesis'],
          },
        },
        required: ['cause', 'likelihood', 'evidenceStatus'],
      },
    },
    confidenceLevel: {
      type: 'string',
      enum: ['high', 'moderate', 'low', 'insufficient_evidence'],
    },
    uncertaintyExplanation: { type: 'string' },
    missingInformation: { type: 'array', items: { type: 'string' } },
    recommendedTestsOrObservations: { type: 'array', items: { type: 'string' } },
    solutionA: SOLUTION_SCHEMA,
    solutionB: SOLUTION_SCHEMA,
    recommendedOption: {
      type: 'string',
      enum: ['solution_a', 'solution_b', 'expert_consult'],
    },
    recommendationReason: { type: 'string' },
    safetyNotice: { type: 'string' },
    kvkConsultationRequired: { type: 'boolean' },
    kvkGuidance: { type: 'string' },
    soilReportFindings: { type: 'string' },
    waterReportFindings: { type: 'string' },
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
    primaryIssueShort: { type: 'string' },
  },
  required: [
    'identifiedCrop',
    'cropIdentificationConfidence',
    'visibleSymptoms',
    'possibleCauses',
    'confidenceLevel',
    'uncertaintyExplanation',
    'missingInformation',
    'recommendedTestsOrObservations',
    'solutionA',
    'solutionB',
    'recommendedOption',
    'recommendationReason',
    'safetyNotice',
    'kvkConsultationRequired',
    'kvkGuidance',
    'category',
    'primaryIssueShort',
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
          cropDuration: { type: 'string' },
          estimatedCultivationCostInr: { type: 'string' },
          waterRequirement: { type: 'string' },
          soilSuitability: { type: 'string' },
          potentialBuyers: { type: 'string' },
          processingOpportunities: { type: 'string' },
          marketRisks: { type: 'string' },
          agronomicNotes: { type: 'string' },
        },
        required: [
          'name',
          'category',
          'cropDuration',
          'estimatedCultivationCostInr',
          'waterRequirement',
          'soilSuitability',
          'potentialBuyers',
          'processingOpportunities',
          'marketRisks',
          'agronomicNotes',
        ],
      },
    },
    riskDisclaimer: { type: 'string' },
  },
  required: ['regionalContext', 'opportunities', 'riskDisclaimer'],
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

export class GeminiAgriculturalProvider implements AIProvider {
  id = 'gemini-4-hydrogen';
  name = 'Google Gemini 4 (Multimodal Agronomic Engine)';

  isConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY;
    return Boolean(key && key.trim().length > 0 && key !== 'MY_GEMINI_API_KEY');
  }

  async diagnoseCrop(req: FarmerDiagnosisRequest): Promise<CropDiagnosisResult> {
    if (!this.isConfigured()) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }
    const ai = createGeminiClient();
    const contentBlocks: Array<Record<string, unknown>> = [];

    for (const img of req.cropImages) {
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

    const promptText = `
Analyze this Indian farmer's agricultural case and return structured JSON.

Farmer Context:
- Location: ${req.village ? `${req.village}, ` : ''}${req.district}, ${req.state}${req.pinCode ? ` (PIN: ${req.pinCode})` : ''}
- Weather Context: ${req.weatherSummary || 'Not available'}
- Problem Description: ${req.problemDescription || 'No written description provided; inspect attached images/reports.'}
- Images attached: ${req.cropImages.length}
- Soil report attached: ${req.soilReport ? 'Yes' : 'No'}
- Water report attached: ${req.waterReport ? 'Yes' : 'No'}
- Target Output Language: ${LANG_LABEL[req.language]}

Reference Standards for Soil & Water (ICAR):
Soil: ${JSON.stringify(ICAR_SOIL_STANDARDS)}
Water: ${JSON.stringify(ICAR_WATER_STANDARDS)}

CRITICAL SAFETY & SCIENTIFIC RULES:
1. Write all descriptive explanations, symptoms, steps, and guidance in ${LANG_LABEL[req.language]}. (Keep enum fields in exact English schema enum values).
2. NEVER present an uncertain AI visual assessment as a confirmed diagnosis. Explicitly state uncertainty and what lab/field observations are missing.
3. NEVER invent pesticide chemical doses, brand spray concentrations, or unverified chemical combinations. Refer to CIBRC-approved label guidance and KVK/SAU officer confirmation for chemical applications.
4. Provide TWO distinct practical solutions:
   - Solution A (label: "Solution A"): Immediate, affordable, smallholder-accessible cultural/organic/hygiene intervention with INR cost estimate.
   - Solution B (label: "Solution B"): Alternative scientific, soil-test-guided, or precision technology-based intervention with INR cost estimate.
5. If images are blurry, unrelated to agriculture, or evidence is insufficient, set confidenceLevel to "insufficient_evidence" and clearly state what is missing instead of guessing.
6. Ground references in ICAR, State Agricultural Universities (SAU), KVK bulletins, PlantVillage/FAO/CIBRC where applicable.
`;

    contentBlocks.push({ type: 'text', text: promptText });

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'You are a senior Indian Agricultural Scientist, Plant Pathologist, and Soil Scientist advising smallholder farmers via FarmSetu. Prioritize farmer safety, zero hallucinated pesticide dosages, honest scientific uncertainty, and plain local language.',
      input: contentBlocks as unknown as string,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CROP_DIAGNOSIS_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_AI_RESPONSE');
    }
    const parsed = JSON.parse(rawText) as Omit<CropDiagnosisResult, 'analysisMode' | 'modelUsed'>;
    return {
      ...parsed,
      analysisMode: 'live_ai',
      modelUsed: 'gemini-4-hydrogen',
    };
  }

  async analyzeReport(req: ReportAnalysisRequest): Promise<ReportAnalysisResult> {
    if (!this.isConfigured()) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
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

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'You are an ICAR-trained Indian Soil & Water Agronomist. Extract lab values faithfully without fabricating missing numbers, compare against ICAR ranges, and explain clearly to farmers.',
      input: contentBlocks as unknown as string,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: REPORT_ANALYSIS_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_AI_RESPONSE');
    }
    const parsed = JSON.parse(rawText) as Omit<ReportAnalysisResult, 'analysisMode' | 'modelUsed' | 'reportType'>;
    return {
      ...parsed,
      reportType: req.reportType,
      analysisMode: 'live_ai',
      modelUsed: 'gemini-4-hydrogen',
    };
  }

  async discoverCrops(req: CropDiscoveryRequest): Promise<CropDiscoveryResult> {
    if (!this.isConfigured()) {
      throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
    }
    const ai = createGeminiClient();

    const promptText = `
Recommend 4 to 5 realistic, region-appropriate new crop or farm diversification opportunities for an Indian farmer.

Farmer Profile:
- District & State: ${req.district}, ${req.state}
- Soil Type / Notes: ${req.soilType}
- Water Availability: ${req.waterAvailability}
- Landholding Size: ${req.landSizeAcres} acres
- Budget Comfort: ${req.budgetLevel}
- Target Language: ${LANG_LABEL[req.language]}

Requirements:
1. Cover a diverse mix across Alternative Crops, Medicinal & Aromatic Plants (CIMAP/NMPB), Processing-oriented Crops, High-Value Horticulture, Agroforestry, Intercropping, and Agri-Waste Businesses suited to ${req.district}, ${req.state}.
2. Provide realistic cultivation cost ranges in INR, crop duration, water needs, soil suitability, potential buyers/mandis, processing/value-addition options, and honest market/agronomic risks.
3. NEVER guarantee profits or crop prices. Include a clear risk disclaimer.
4. Write descriptions in ${LANG_LABEL[req.language]} (keep enum category values in exact English schema strings).
`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction:
        'You are an Indian Agricultural Economist and Crop Diversification Specialist (ICAR/KVK/NMPB). Recommend realistic opportunities for smallholders without promising guaranteed profits.',
      input: promptText,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CROP_DISCOVERY_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('EMPTY_AI_RESPONSE');
    }
    const parsed = JSON.parse(rawText) as Omit<CropDiscoveryResult, 'analysisMode' | 'modelUsed'>;
    return {
      ...parsed,
      analysisMode: 'live_ai',
      modelUsed: 'gemini-4-hydrogen',
    };
  }
}
