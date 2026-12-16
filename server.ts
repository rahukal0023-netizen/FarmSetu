import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  geminiProvider,
  getRegisteredProviders,
  runtimeUsageMetrics,
} from './server/ai/providerRegistry.ts';
import type {
  CropDiscoveryRequest,
  FarmerDiagnosisRequest,
  ReportAnalysisRequest,
  SupportedLanguage,
  UploadedFilePayload,
} from './server/ai/types.ts';
import {
  getDemoCropDiscoveryResult,
  getDemoDiagnosisResult,
  getDemoReportResult,
  ICAR_SOIL_STANDARDS,
  ICAR_WATER_STANDARDS,
  INDIAN_DISTRICT_COORDS,
  resolveDistrictCoords,
} from './server/knowledge/agriculturalStandards.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per file
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_REPORT_MIMES = new Set(['image/jpeg', 'image/png', 'application/pdf']);

// In-memory sliding-window rate limiter (IP -> timestamps)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;

function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
  const now = Date.now();
  const history = (rateBuckets.get(clientIp) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (history.length >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many requests. Please wait a minute before submitting another analysis.',
      code: 'RATE_LIMIT_EXCEEDED',
    });
    return;
  }
  history.push(now);
  rateBuckets.set(clientIp, history);
  next();
}

function verifyMagicBytes(base64Data: string, mimeType: string): boolean {
  try {
    const clean = base64Data.replace(/^data:[^;]+;base64,/, '');
    const buf = Buffer.from(clean.slice(0, 64), 'base64');
    if (mimeType === 'image/jpeg') {
      return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (mimeType === 'image/png') {
      return buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (mimeType === 'image/webp') {
      return buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    }
    if (mimeType === 'application/pdf') {
      return buf.length >= 4 && buf.toString('ascii', 0, 4) === '%PDF';
    }
    return false;
  } catch {
    return false;
  }
}

function validateUploadedFile(
  file: unknown,
  allowedMimes: Set<string>,
  label: string
): UploadedFilePayload | undefined {
  if (!file) return undefined;
  if (typeof file !== 'object') {
    throw new Error(`Invalid ${label} upload format.`);
  }
  const f = file as Record<string, unknown>;
  const name = typeof f.name === 'string' ? f.name.slice(0, 120) : 'upload';
  const mimeType = typeof f.mimeType === 'string' ? f.mimeType : '';
  const rawBase64 = typeof f.base64Data === 'string' ? f.base64Data : '';
  const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/, '');

  if (!allowedMimes.has(mimeType)) {
    throw new Error(`Unsupported ${label} file type (${mimeType || 'unknown'}). Allowed: ${Array.from(allowedMimes).join(', ')}.`);
  }
  const byteLength = Buffer.byteLength(cleanBase64, 'base64');
  if (byteLength <= 0 || byteLength > MAX_FILE_BYTES) {
    throw new Error(`${label} file size exceeds the 5 MB limit.`);
  }
  if (!verifyMagicBytes(cleanBase64, mimeType)) {
    throw new Error(`${label} file content does not match declared ${mimeType} signature.`);
  }
  return {
    name,
    mimeType,
    base64Data: cleanBase64,
    sizeBytes: byteLength,
  };
}

function normalizeLanguage(lang: unknown): SupportedLanguage {
  return lang === 'hi' || lang === 'mr' ? lang : 'en';
}

async function fetchDistrictWeather(district: string, state: string) {
  const geo = resolveDistrictCoords(district, state);
  runtimeUsageMetrics.weatherLookups += 1;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKolkata&forecast_days=3`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!resp.ok) {
      throw new Error(`Weather API status ${resp.status}`);
    }
    const data = (await resp.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        precipitation?: number;
        wind_speed_10m?: number;
      };
      daily?: {
        time?: string[];
        precipitation_sum?: number[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
      };
    };
    const temp = data.current?.temperature_2m;
    const humidity = data.current?.relative_humidity_2m;
    const rainNext3d = (data.daily?.precipitation_sum || []).reduce((sum, v) => sum + (v || 0), 0);
    return {
      district: geo.district,
      state: geo.state,
      lat: geo.lat,
      lon: geo.lon,
      agroZone: geo.agroZone,
      live: true,
      currentTempC: temp ?? null,
      humidityPct: humidity ?? null,
      windKmh: data.current?.wind_speed_10m ?? null,
      rainNext3DaysMm: Number(rainNext3d.toFixed(1)),
      summary: `Temp ${temp ?? '--'}°C, Humidity ${humidity ?? '--'}%, 3-day forecast rain ${rainNext3d.toFixed(1)} mm (${geo.agroZone})`,
    };
  } catch {
    return {
      district: geo.district,
      state: geo.state,
      lat: geo.lat,
      lon: geo.lon,
      agroZone: geo.agroZone,
      live: false,
      currentTempC: null,
      humidityPct: null,
      windKmh: null,
      rainNext3DaysMm: null,
      summary: `Live weather temporarily unreachable for ${geo.district}, ${geo.state} (${geo.agroZone}).`,
    };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: geminiProvider.isConfigured(),
      providers: getRegisteredProviders(),
      usage: runtimeUsageMetrics,
    });
  });

  app.get('/api/standards', (_req, res) => {
    res.json({
      soil: ICAR_SOIL_STANDARDS,
      water: ICAR_WATER_STANDARDS,
      districts: INDIAN_DISTRICT_COORDS,
    });
  });

  app.get('/api/weather', async (req, res) => {
    const district = typeof req.query.district === 'string' ? req.query.district.slice(0, 100) : 'Nagpur';
    const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 100) : 'Maharashtra';
    const weather = await fetchDistrictWeather(district, state);
    res.json(weather);
  });

  app.post('/api/diagnose', rateLimitMiddleware, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const district = typeof body.district === 'string' ? body.district.trim().slice(0, 120) : '';
      const state = typeof body.state === 'string' ? body.state.trim().slice(0, 120) : '';
      if (!district || !state) {
        res.status(400).json({ error: 'District and State are required to contextualise agricultural advice.' });
        return;
      }

      const language = normalizeLanguage(body.language);
      const problemDescription =
        typeof body.problemDescription === 'string' ? body.problemDescription.trim().slice(0, 2000) : '';
      const rawImages = Array.isArray(body.cropImages) ? body.cropImages.slice(0, 4) : [];
      const cropImages: UploadedFilePayload[] = [];
      for (let i = 0; i < rawImages.length; i++) {
        const validated = validateUploadedFile(rawImages[i], ALLOWED_IMAGE_MIMES, `crop photo #${i + 1}`);
        if (validated) cropImages.push(validated);
      }

      const soilReport = validateUploadedFile(body.soilReport, ALLOWED_REPORT_MIMES, 'soil report');
      const waterReport = validateUploadedFile(body.waterReport, ALLOWED_REPORT_MIMES, 'water report');

      if (!problemDescription && cropImages.length === 0 && !soilReport && !waterReport) {
        res.status(400).json({
          error: 'Please upload at least one crop photo, soil/water report, or describe your farm problem.',
        });
        return;
      }

      const useDemo = body.demoMode === true;
      if (useDemo) {
        runtimeUsageMetrics.demoFallbackCalls += 1;
        res.json(getDemoDiagnosisResult(language, district, state));
        return;
      }

      if (!geminiProvider.isConfigured()) {
        res.status(503).json({
          code: 'API_NOT_CONFIGURED',
          error:
            'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or run labelled Demonstration Mode.',
        });
        return;
      }

      const weather = await fetchDistrictWeather(district, state);
      const diagReq: FarmerDiagnosisRequest = {
        farmerName: typeof body.farmerName === 'string' ? body.farmerName.trim().slice(0, 120) : undefined,
        village: typeof body.village === 'string' ? body.village.trim().slice(0, 120) : undefined,
        district,
        state,
        pinCode: typeof body.pinCode === 'string' ? body.pinCode.trim().slice(0, 12) : undefined,
        language,
        problemDescription,
        cropImages,
        soilReport,
        waterReport,
        weatherSummary: weather.summary,
      };

      runtimeUsageMetrics.totalAiRequests += 1;
      runtimeUsageMetrics.diagnoseCalls += 1;
      const result = await geminiProvider.diagnoseCrop(diagReq);
      res.json({ ...result, weather });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to process crop diagnosis.';
      runtimeUsageMetrics.lastError = message;
      const status = message.includes('exceeds') || message.includes('Unsupported') || message.includes('signature') ? 400 : 500;
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/analyze-report', rateLimitMiddleware, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const reportType = body.reportType === 'water' ? 'water' : 'soil';
      const district = typeof body.district === 'string' ? body.district.trim().slice(0, 120) : 'Nagpur';
      const state = typeof body.state === 'string' ? body.state.trim().slice(0, 120) : 'Maharashtra';
      const language = normalizeLanguage(body.language);
      const file = validateUploadedFile(body.file, ALLOWED_REPORT_MIMES, `${reportType} report`);

      const manualParameters: Record<string, string> = {};
      if (body.manualParameters && typeof body.manualParameters === 'object') {
        for (const [k, v] of Object.entries(body.manualParameters as Record<string, unknown>)) {
          if (typeof v === 'string' && v.trim()) {
            manualParameters[k.slice(0, 60)] = v.trim().slice(0, 60);
          }
        }
      }

      if (!file && Object.keys(manualParameters).length === 0 && body.demoMode !== true) {
        res.status(400).json({
          error: `Please upload a ${reportType} report (PDF/JPG/PNG) or enter at least one measured lab value.`,
        });
        return;
      }

      if (body.demoMode === true) {
        runtimeUsageMetrics.demoFallbackCalls += 1;
        res.json(getDemoReportResult(reportType, language, district, state));
        return;
      }

      if (!geminiProvider.isConfigured()) {
        res.status(503).json({
          code: 'API_NOT_CONFIGURED',
          error:
            'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or run labelled Demonstration Mode.',
        });
        return;
      }

      const reportReq: ReportAnalysisRequest = {
        reportType,
        district,
        state,
        language,
        file,
        manualParameters: Object.keys(manualParameters).length > 0 ? manualParameters : undefined,
      };

      runtimeUsageMetrics.totalAiRequests += 1;
      runtimeUsageMetrics.reportCalls += 1;
      const result = await geminiProvider.analyzeReport(reportReq);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to analyze lab report.';
      runtimeUsageMetrics.lastError = message;
      const status = message.includes('exceeds') || message.includes('Unsupported') || message.includes('signature') ? 400 : 500;
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/discover-crops', rateLimitMiddleware, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const district = typeof body.district === 'string' ? body.district.trim().slice(0, 120) : '';
      const state = typeof body.state === 'string' ? body.state.trim().slice(0, 120) : '';
      if (!district || !state) {
        res.status(400).json({ error: 'District and State are required to discover regional crops.' });
        return;
      }

      const language = normalizeLanguage(body.language);
      if (body.demoMode === true) {
        runtimeUsageMetrics.demoFallbackCalls += 1;
        res.json(getDemoCropDiscoveryResult(district, state));
        return;
      }

      if (!geminiProvider.isConfigured()) {
        res.status(503).json({
          code: 'API_NOT_CONFIGURED',
          error:
            'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or run labelled Demonstration Mode.',
        });
        return;
      }

      const waterAvailability =
        body.waterAvailability === 'rainfed' ||
        body.waterAvailability === 'limited_irrigation' ||
        body.waterAvailability === 'drip_available'
          ? body.waterAvailability
          : 'assured_irrigation';

      const budgetLevel =
        body.budgetLevel === 'low' || body.budgetLevel === 'flexible' ? body.budgetLevel : 'moderate';

      const discoveryReq: CropDiscoveryRequest = {
        district,
        state,
        soilType: typeof body.soilType === 'string' ? body.soilType.trim().slice(0, 120) : 'Medium Black / Loamy',
        waterAvailability,
        landSizeAcres: typeof body.landSizeAcres === 'string' ? body.landSizeAcres.trim().slice(0, 20) : '2',
        budgetLevel,
        language,
      };

      runtimeUsageMetrics.totalAiRequests += 1;
      runtimeUsageMetrics.cropDiscoveryCalls += 1;
      const result = await geminiProvider.discoverCrops(discoveryReq);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to discover crop opportunities.';
      runtimeUsageMetrics.lastError = message;
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FarmSetu server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FarmSetu server:', err);
  process.exit(1);
});
