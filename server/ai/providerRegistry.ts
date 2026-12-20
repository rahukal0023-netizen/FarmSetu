import { GoogleGenAI } from '@google/genai';
import { isDataGovConfigured } from '../services/marketSyncService.ts';
import { GeminiAgriculturalProvider } from './geminiProvider.ts';
import type { AIProviderInfo } from './types.ts';

export const geminiProvider = new GeminiAgriculturalProvider();

export interface UsageMetrics {
  totalAiRequests: number;
  diagnoseCalls: number;
  askAssistantCalls: number;
  reportCalls: number;
  cropDiscoveryCalls: number;
  translateCalls: number;
  translateCacheHits: number;
  knowledgeDraftCalls: number;
  weatherLookups: number;
  demoFallbackCalls: number;
  estimatedTokensUsed: number;
  estimatedCostInr: number;
  lastError?: string;
}

export const runtimeUsageMetrics: UsageMetrics = {
  totalAiRequests: 0,
  diagnoseCalls: 0,
  askAssistantCalls: 0,
  reportCalls: 0,
  cropDiscoveryCalls: 0,
  translateCalls: 0,
  translateCacheHits: 0,
  knowledgeDraftCalls: 0,
  weatherLookups: 0,
  demoFallbackCalls: 0,
  estimatedTokensUsed: 0,
  estimatedCostInr: 0,
};

export function recordEstimatedAiCost(estimatedTokens: number) {
  runtimeUsageMetrics.estimatedTokensUsed += estimatedTokens;
  // Conservative blended cost estimate in INR (~₹0.000018 per token for flash/hydrogen tier)
  runtimeUsageMetrics.estimatedCostInr = Number(
    (runtimeUsageMetrics.estimatedCostInr + estimatedTokens * 0.000018).toFixed(4)
  );
}

export async function generateKnowledgeBaseDraft(params: {
  topic: string;
  crop: string;
  region: string;
}) {
  if (!geminiProvider.isConfigured()) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    system_instruction:
      'You are an Indian ICAR Agronomist drafting a structured knowledge base summary for administrator review. Never invent unapproved chemical pesticide dosages.',
    input: `Draft an evidence-based agricultural guidance note for Indian farmers.
Topic: ${params.topic}
Crop: ${params.crop}
Region: ${params.region}
Return strict JSON with fields: title, summary, treatmentGuidance, referenceHint.`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          treatmentGuidance: { type: 'string' },
          referenceHint: { type: 'string' },
        },
        required: ['title', 'summary', 'treatmentGuidance', 'referenceHint'],
      },
    },
  });

  runtimeUsageMetrics.totalAiRequests += 1;
  runtimeUsageMetrics.knowledgeDraftCalls += 1;
  recordEstimatedAiCost(1400);

  return JSON.parse(interaction.output_text?.trim() || '{}') as {
    title: string;
    summary: string;
    treatmentGuidance: string;
    referenceHint: string;
  };
}

export function getRegisteredProviders(): AIProviderInfo[] {
  const geminiReady = geminiProvider.isConfigured();
  return [
    {
      id: 'gemini-3.5-flash-lite',
      name: 'Google Gemini 3.5 Flash Lite',
      role: 'Primary Multimodal Crop Image, PDF Lab Report & Multilingual Agronomic Reasoning',
      status: geminiReady ? 'connected' : 'not_configured',
      details: geminiReady
        ? 'Connected via server-side @google/genai Interactions API (stateless store: false).'
        : 'GEMINI_API_KEY not configured in server environment; live AI disabled until secret is added.',
    },
    {
      id: 'icar-knowledge-standards',
      name: 'ICAR Soil, Water & Verified Knowledge Base',
      role: 'Verified Soil Health Card, CSSRI Water Thresholds & Admin-Approved Research Priorities',
      status: 'active_reference',
      details: 'Active deterministic threshold validation plus admin-verified ICAR/KVK knowledge injection.',
    },
    {
      id: 'open-meteo-weather',
      name: 'Open-Meteo Free Agro-Weather Feed',
      role: 'Live 7-day district forecast & threshold-based rainfall/heat/wind alerts across all 36 States & UTs',
      status: 'connected',
      details: 'Active no-key public weather API feeding humidity, wind, rain risk & irrigation advisories.',
    },
    {
      id: 'agmarknet-data-gov',
      name: 'AGMARKNET Mandi Prices (data.gov.in)',
      role: 'Official Indian wholesale mandi min/max/modal prices (resource 9ef84268-d588-465a-a308-a864a43d0070)',
      status: 'connected',
      details: isDataGovConfigured()
        ? 'DATA_GOV_IN_API_KEY configured; full daily non-destructive sync active.'
        : 'Active via official data.gov.in public sample access (10 rows/page). Set DATA_GOV_IN_API_KEY for full 500-row pages.',
    },
    {
      id: 'ceda-ashoka-agri-market',
      name: 'CEDA Agri-Market API (Ashoka University)',
      role: 'Optional multi-year historical mandi prices & arrival quantities',
      status: process.env.CEDA_API_KEY && !process.env.CEDA_API_KEY.startsWith('MY_') ? 'connected' : 'not_configured',
      details: process.env.CEDA_API_KEY && !process.env.CEDA_API_KEY.startsWith('MY_')
        ? 'CEDA_API_KEY configured; daily historical & arrival volume sync enabled.'
        : 'Optional free email-OTP API key required (verified HTTP 401 without Bearer token). Set CEDA_API_KEY in Secrets to enable.',
    },
    {
      id: 'plantvillage-vision-onnx',
      name: 'Open-Source PlantVillage Vision Classifier (Modular Slot)',
      role: 'Optional secondary leaf-lesion pre-classifier',
      status: 'not_configured',
      details: 'Modular provider interface ready for future ONNX/HuggingFace open-source model endpoint. Currently unattached (not simulated).',
    },
  ];
}
