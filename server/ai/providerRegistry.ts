import { GeminiAgriculturalProvider } from './geminiProvider.ts';
import type { AIProviderInfo } from './types.ts';

export const geminiProvider = new GeminiAgriculturalProvider();

export interface UsageMetrics {
  totalAiRequests: number;
  diagnoseCalls: number;
  reportCalls: number;
  cropDiscoveryCalls: number;
  weatherLookups: number;
  demoFallbackCalls: number;
  lastError?: string;
}

export const runtimeUsageMetrics: UsageMetrics = {
  totalAiRequests: 0,
  diagnoseCalls: 0,
  reportCalls: 0,
  cropDiscoveryCalls: 0,
  weatherLookups: 0,
  demoFallbackCalls: 0,
};

export function getRegisteredProviders(): AIProviderInfo[] {
  const geminiReady = geminiProvider.isConfigured();
  return [
    {
      id: 'gemini-4-hydrogen',
      name: 'Google Gemini 4 Hydrogen',
      role: 'Primary Multimodal Crop Image, PDF Lab Report & Multilingual Agronomic Reasoning',
      status: geminiReady ? 'connected' : 'not_configured',
      details: geminiReady
        ? 'Connected via server-side @google/genai Interactions API (stateless store: false).'
        : 'GEMINI_API_KEY not configured in server environment; live AI disabled until secret is added.',
    },
    {
      id: 'icar-knowledge-standards',
      name: 'ICAR Soil, Water & District Agro-Zone Standards',
      role: 'Verified Soil Health Card & CSSRI Irrigation Water Threshold Grounding',
      status: 'active_reference',
      details: 'Active deterministic threshold validation for 10 soil and 8 water parameters across Indian agro-climatic zones.',
    },
    {
      id: 'open-meteo-weather',
      name: 'Open-Meteo Free Agro-Weather Feed',
      role: 'Live district temperature, humidity, and 3-day rainfall forecast',
      status: 'connected',
      details: 'Active no-key public weather API feeding humidity & rain risk context into crop diagnostics.',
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
