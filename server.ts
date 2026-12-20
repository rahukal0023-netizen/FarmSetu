import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  classifyGeminiError,
  DiagnosisAiError,
} from './server/ai/geminiProvider.ts';
import {
  geminiProvider,
  generateKnowledgeBaseDraft,
  getRegisteredProviders,
  recordEstimatedAiCost,
  runtimeUsageMetrics,
} from './server/ai/providerRegistry.ts';
import type {
  AskAssistantRequest,
  CropDiscoveryRequest,
  FarmerDiagnosisRequest,
  ReportAnalysisRequest,
  SupportedLanguage,
  UploadedFilePayload,
} from './server/ai/types.ts';
import {
  getDemoAskAssistantResult,
  getDemoCropDiscoveryResult,
  getDemoDiagnosisResult,
  getDemoReportResult,
  ICAR_SOIL_STANDARDS,
  ICAR_WATER_STANDARDS,
  INDIAN_DISTRICT_COORDS,
} from './server/knowledge/agriculturalStandards.ts';
import {
  type AdminRequest,
  fetchResearchInsightsForExport,
  fetchVerifiedKnowledgeEntries,
  requireAdminRole,
  writeServerAuditLog,
} from './server/middleware/adminAuth.ts';
import {
  compareMarketOptions,
  computeMarketHistory,
  getAllMarketSourcesHealth,
  getMarketMetadata,
  getMarketSyncStatus,
  getSellingIntelligenceProfiles,
  importVerifiedMarketRecords,
  queryMarketPrices,
  syncAllMarketSources,
} from './server/services/marketSyncService.ts';
import {
  createResearchRequestRecord,
  getResearchRequestByRef,
  getResearchRequestStats,
  listResearchRequests,
  updateResearchRequestStatus,
} from './server/services/researchRequestService.ts';
import { fetchDistrictWeather } from './server/services/weatherService.ts';
import {
  getFullSyncDashboardStatus,
  getRecentAppErrors,
  recordAppError,
  runMarketSyncCycle,
  runWeatherWarmup,
  startBackgroundSyncScheduler,
} from './server/sync/scheduler.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_CROP_IMAGES = 3;
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_REPORT_MIMES = new Set(['image/jpeg', 'image/png', 'application/pdf']);

const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 25;

// In-memory LRU cache for UI/Blog dynamic translations to minimise Gemini cost
const translationCache = new Map<string, string>();
const MAX_TRANSLATION_CACHE_ITEMS = 1500;

function getCachedTranslation(lang: SupportedLanguage, text: string): string | undefined {
  const key = `${lang}::${text}`;
  const hit = translationCache.get(key);
  if (hit !== undefined) {
    // Refresh insertion order for simple LRU
    translationCache.delete(key);
    translationCache.set(key, hit);
  }
  return hit;
}

function setCachedTranslation(lang: SupportedLanguage, text: string, translated: string) {
  const key = `${lang}::${text}`;
  if (translationCache.size >= MAX_TRANSLATION_CACHE_ITEMS) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey) translationCache.delete(oldestKey);
  }
  translationCache.set(key, translated);
}

function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
  const now = Date.now();
  const history = (rateBuckets.get(clientIp) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (history.length >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      code: 'QUOTA_EXCEEDED',
      error: 'Too many requests. Please wait a minute before submitting another analysis.',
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
    if (mimeType === 'image/jpeg') return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (mimeType === 'image/png') return buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    if (mimeType === 'image/webp') return buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    if (mimeType === 'application/pdf') return buf.length >= 4 && buf.toString('ascii', 0, 4) === '%PDF';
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
    throw new DiagnosisAiError('SERVER_ERROR', 400, `Invalid ${label} upload format.`, false);
  }
  const f = file as Record<string, unknown>;
  const name = typeof f.name === 'string' ? f.name.slice(0, 120) : 'upload';
  const rawMime = typeof f.mimeType === 'string' ? f.mimeType.toLowerCase() : '';
  const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const rawBase64 = typeof f.base64Data === 'string' ? f.base64Data : '';
  const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/, '');

  if (!allowedMimes.has(mimeType)) {
    throw new DiagnosisAiError(
      'SERVER_ERROR',
      400,
      `Unsupported ${label} format (${mimeType || 'unknown'}). Allowed: JPEG, JPG, PNG, WebP${allowedMimes.has('application/pdf') ? ', PDF' : ''}.`,
      false
    );
  }
  const byteLength = Buffer.byteLength(cleanBase64, 'base64');
  if (byteLength <= 0) {
    throw new DiagnosisAiError(
      'SERVER_ERROR',
      400,
      `${label} image data is empty or missing.`,
      false
    );
  }
  if (byteLength > MAX_IMAGE_BYTES) {
    throw new DiagnosisAiError(
      'SERVER_ERROR',
      400,
      `${label} file size exceeds the 10 MB limit.`,
      false
    );
  }
  if (!verifyMagicBytes(cleanBase64, mimeType)) {
    throw new DiagnosisAiError(
      'SERVER_ERROR',
      400,
      `${label} file content does not match declared ${mimeType} image signature.`,
      false
    );
  }
  return { name, mimeType, base64Data: cleanBase64, sizeBytes: byteLength };
}

function normalizeLanguage(lang: unknown): SupportedLanguage {
  return lang === 'hi' || lang === 'mr' ? lang : 'en';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '25mb' }));

  // Public health endpoint (exposes zero admin details or secrets)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: geminiProvider.isConfigured(),
      marketConfigured: getMarketSyncStatus().configured,
      providers: getRegisteredProviders(),
    });
  });

  app.get('/api/standards', (_req, res) => {
    res.json({
      soil: ICAR_SOIL_STANDARDS,
      water: ICAR_WATER_STANDARDS,
      districts: INDIAN_DISTRICT_COORDS,
    });
  });

  app.get('/api/weather', rateLimitMiddleware, async (req, res) => {
    const district = typeof req.query.district === 'string' ? req.query.district.slice(0, 100) : 'Nagpur';
    const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 100) : 'Maharashtra';
    runtimeUsageMetrics.weatherLookups += 1;
    const weather = await fetchDistrictWeather(district, state);
    res.json(weather);
  });

  // --- Crop Price Trends & Market Outlook Endpoints (Verified / Historical — zero fabricated prices) ---
  app.get('/api/market/status', (_req, res) => {
    res.json(getMarketSyncStatus());
  });

  app.get('/api/market/sources', (_req, res) => {
    const status = getMarketSyncStatus();
    res.json({
      sources: getAllMarketSourcesHealth(),
      lastSyncAt: status.lastSyncAt,
      latestSourcePublicationDate: status.latestSourcePublicationDate,
      latestMarketObservationDate: status.latestMarketObservationDate,
      dailyCount: status.dailyCount,
      monthlyCount: status.monthlyCount,
    });
  });

  app.get('/api/market/metadata', rateLimitMiddleware, (_req, res) => {
    res.json(getMarketMetadata());
  });

  app.get('/api/market/prices', rateLimitMiddleware, (req, res) => {
    const commodity = typeof req.query.commodity === 'string' ? req.query.commodity.slice(0, 80) : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 80) : undefined;
    const district = typeof req.query.district === 'string' ? req.query.district.slice(0, 80) : undefined;
    const mandi = typeof req.query.mandi === 'string' ? req.query.mandi.slice(0, 100) : undefined;
    const limit = Number(req.query.limit) || 80;
    res.json({
      status: getMarketSyncStatus(),
      ...queryMarketPrices({ commodity, state, district, mandi, limit }),
    });
  });

  app.get('/api/market/history', rateLimitMiddleware, (req, res) => {
    const commodity = typeof req.query.commodity === 'string' ? req.query.commodity.slice(0, 80) : '';
    const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 80) : undefined;
    const district = typeof req.query.district === 'string' ? req.query.district.slice(0, 80) : undefined;
    const mandi = typeof req.query.mandi === 'string' ? req.query.mandi.slice(0, 100) : undefined;
    const range = typeof req.query.range === 'string' ? req.query.range.slice(0, 4) : undefined;
    const granRaw = String(req.query.granularity || 'auto');
    const granularity: 'auto' | 'daily' | 'monthly' =
      granRaw === 'daily' || granRaw === 'monthly' ? granRaw : 'auto';
    const daysRaw = Number(req.query.days);
    const days: 7 | 30 | 90 = daysRaw === 7 ? 7 : daysRaw === 90 ? 90 : 30;
    const syncStatus = getMarketSyncStatus();
    res.json({
      status: syncStatus,
      commodity,
      timestamps: {
        lastSyncAt: syncStatus.lastSyncAt,
        latestSourcePublicationDate: syncStatus.latestSourcePublicationDate,
        latestMarketObservationDate: syncStatus.latestMarketObservationDate,
      },
      ...computeMarketHistory({ commodity, state, district, mandi, range, days, granularity }),
    });
  });

  app.get('/api/market/compare', rateLimitMiddleware, (req, res) => {
    const commodity = typeof req.query.commodity === 'string' ? req.query.commodity.slice(0, 80) : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 80) : undefined;
    const limit = Number(req.query.limit) || 20;
    res.json({
      status: getMarketSyncStatus(),
      rows: compareMarketOptions({ commodity, state, limit }),
    });
  });

  app.get('/api/market/selling-intelligence', rateLimitMiddleware, (req, res) => {
    const commodity = typeof req.query.commodity === 'string' ? req.query.commodity.slice(0, 80) : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state.slice(0, 80) : undefined;
    res.json({
      status: getMarketSyncStatus(),
      profiles: getSellingIntelligenceProfiles({ commodity, state }),
    });
  });

  // --- Deep Research Request System ("Explore in Detail") ---
  app.post('/api/research-requests', rateLimitMiddleware, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 120) : 'General Agriculture';
      const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 140) : '';
      const question = typeof body.question === 'string' ? body.question.trim().slice(0, 2500) : '';
      const state = typeof body.state === 'string' ? body.state.trim().slice(0, 100) : 'Maharashtra';
      const district = typeof body.district === 'string' ? body.district.trim().slice(0, 100) : 'Nagpur';
      const farmerName = typeof body.farmerName === 'string' ? body.farmerName.trim().slice(0, 120) : undefined;
      const contactInfo = typeof body.contactInfo === 'string' ? body.contactInfo.trim().slice(0, 120) : undefined;
      const language = normalizeLanguage(body.language);
      const consentGiven = body.consentGiven === true;

      if (!subject || question.length < 15) {
        res.status(400).json({
          error: 'Please provide a crop/subject and a clear research question (at least 15 characters).',
        });
        return;
      }
      if (!consentGiven) {
        res.status(400).json({
          error: 'Explicit consent is required to process your research request.',
        });
        return;
      }

      const attachment = validateUploadedFile(body.attachment, ALLOWED_REPORT_MIMES, 'research attachment');
      const record = createResearchRequestRecord({
        farmerName,
        contactInfo,
        topic,
        subject,
        state,
        district,
        question,
        language,
        consentGiven,
        hasAttachment: Boolean(attachment),
      });

      if (!geminiProvider.isConfigured()) {
        const failed = updateResearchRequestStatus(record.referenceCode, {
          status: 'failed',
          errorMessage: 'GEMINI_API_KEY is not configured on the server; automated research synthesis could not run.',
        });
        res.status(503).json({
          code: 'API_NOT_CONFIGURED',
          referenceCode: record.referenceCode,
          status: failed?.status || 'failed',
          error: 'GEMINI_API_KEY is not configured on the server. Request ID saved for reference.',
        });
        return;
      }

      updateResearchRequestStatus(record.referenceCode, { status: 'processing' });
      runtimeUsageMetrics.totalAiRequests += 1;
      recordEstimatedAiCost(2400);

      // Run research synchronously so caller receives final structured report or clear status
      try {
        const verifiedKnowledge = await Promise.race([
          fetchVerifiedKnowledgeEntries(`${subject} ${question}`),
          new Promise<never[]>((resolve) => setTimeout(() => resolve([]), 1600)),
        ]);

        const researchResult = await geminiProvider.conductDeepResearch({
          topic,
          subject,
          question,
          state,
          district,
          language,
          attachment,
          verifiedKnowledge,
        });

        const completed = updateResearchRequestStatus(record.referenceCode, {
          status: 'completed',
          result: researchResult,
        });
        res.status(201).json(completed);
      } catch (aiErr) {
        const classified = classifyGeminiError(aiErr, language);
        recordAppError('deep_research', classified.message);
        const failed = updateResearchRequestStatus(record.referenceCode, {
          status: 'failed',
          errorMessage: classified.message,
        });
        res.status(classified.statusCode).json({
          ...failed,
          error: classified.message,
        });
      }
    } catch (err) {
      const lang = normalizeLanguage((req.body as Record<string, unknown>)?.language);
      const classified = classifyGeminiError(err, lang);
      recordAppError('deep_research', classified.message);
      res.status(classified.statusCode).json({ error: classified.message });
    }
  });

  app.get('/api/research-requests/:refCode', rateLimitMiddleware, (req, res) => {
    const refCode = String(req.params.refCode || '').trim();
    if (!refCode || refCode.length < 6 || refCode.length > 32) {
      res.status(400).json({ error: 'Invalid reference code format.' });
      return;
    }
    const found = getResearchRequestByRef(refCode);
    if (!found) {
      res.status(404).json({ error: `No research request found with reference ID "${refCode.toUpperCase()}".` });
      return;
    }
    // Strip optional personal contactInfo on public lookup
    res.json({
      requestId: found.requestId,
      referenceCode: found.referenceCode,
      topic: found.topic,
      subject: found.subject,
      state: found.state,
      district: found.district,
      question: found.question,
      language: found.language,
      status: found.status,
      result: found.result,
      errorMessage: found.errorMessage,
      createdAt: found.createdAt,
      updatedAt: found.updatedAt,
    });
  });

  // --- Farmer Public AI Endpoints (No registration required) ---
  app.post('/api/diagnose', rateLimitMiddleware, async (req, res) => {
    const wantsStream =
      req.query.stream === '1' ||
      String(req.headers.accept || '').includes('text/event-stream');

    const abortController = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    const sendSseEvent = (event: string, payload: unknown) => {
      if (!wantsStream || res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
    };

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
      const rawImages = Array.isArray(body.cropImages) ? body.cropImages : [];
      if (rawImages.length > MAX_CROP_IMAGES) {
        res.status(400).json({
          error: `Maximum ${MAX_CROP_IMAGES} crop photographs are allowed per analysis.`,
        });
        return;
      }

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

      if (body.demoMode === true) {
        runtimeUsageMetrics.demoFallbackCalls += 1;
        const demoPayload = getDemoDiagnosisResult(language, district, state);
        if (wantsStream) {
          res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          res.setHeader('X-Accel-Buffering', 'no');
          sendSseEvent('progress', { stage: 'completed' });
          sendSseEvent('result', demoPayload);
          res.end();
          return;
        }
        res.json(demoPayload);
        return;
      }

      if (!geminiProvider.isConfigured()) {
        res.status(503).json({
          code: 'API_NOT_CONFIGURED',
          error: 'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or run labelled Demonstration Mode.',
        });
        return;
      }

      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
        sendSseEvent('progress', { stage: 'examining' });
      }

      const [weather, verifiedKnowledge] = await Promise.all([
        fetchDistrictWeather(district, state),
        Promise.race([
          fetchVerifiedKnowledgeEntries(problemDescription),
          new Promise<never[]>((resolve) => setTimeout(() => resolve([]), 1800)),
        ]),
      ]);

      const diagReq: FarmerDiagnosisRequest = {
        farmerName: typeof body.farmerName === 'string' ? body.farmerName.trim().slice(0, 120) : undefined,
        village: typeof body.village === 'string' ? body.village.trim().slice(0, 120) : undefined,
        taluka: typeof body.taluka === 'string' ? body.taluka.trim().slice(0, 120) : undefined,
        district,
        state,
        pinCode: typeof body.pinCode === 'string' ? body.pinCode.trim().slice(0, 12) : undefined,
        language,
        problemDescription,
        cropImages,
        soilReport,
        waterReport,
        weatherSummary: weather.summary,
        verifiedKnowledge,
      };

      runtimeUsageMetrics.totalAiRequests += 1;
      runtimeUsageMetrics.diagnoseCalls += 1;
      recordEstimatedAiCost(2000 + cropImages.length * 450);

      // Transient retry (max 2 retries with exponential backoff) before emitting result or terminal error
      let result = null;
      const maxAttempts = 3;
      let lastErr: unknown = null;
      let lastEmittedStage = wantsStream ? 'examining' : '';

      const emitStageOnce = (stage: string) => {
        if (stage !== lastEmittedStage) {
          lastEmittedStage = stage;
          sendSseEvent('progress', { stage });
        }
      };

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          result = await geminiProvider.diagnoseCropStream(
            diagReq,
            (stage) => emitStageOnce(stage),
            abortController.signal
          );
          break;
        } catch (err) {
          lastErr = err;
          const classified = classifyGeminiError(
            err,
            normalizeLanguage((req.body as Record<string, unknown>)?.language)
          );
          if (!classified.transient || attempt >= maxAttempts || abortController.signal.aborted) {
            throw classified;
          }
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }

      if (!result) {
        throw classifyGeminiError(
          lastErr,
          normalizeLanguage((req.body as Record<string, unknown>)?.language)
        );
      }

      const finalPayload = { ...result, weather };
      if (wantsStream) {
        emitStageOnce('completed');
        sendSseEvent('result', finalPayload);
        res.end();
      } else {
        res.json(finalPayload);
      }
    } catch (err) {
      const classified = classifyGeminiError(
        err,
        normalizeLanguage((req.body as Record<string, unknown>)?.language)
      );
      runtimeUsageMetrics.lastError = classified.message;
      if (wantsStream && res.headersSent) {
        sendSseEvent('error', {
          code: classified.code,
          statusCode: classified.statusCode,
          transient: classified.transient,
          error: classified.message,
        });
        res.end();
      } else {
        res.status(classified.statusCode).json({
          code: classified.code,
          transient: classified.transient,
          error: classified.message,
        });
      }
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
          error: 'GEMINI_API_KEY is not configured on the server.',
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
      recordEstimatedAiCost(2100);
      const result = await geminiProvider.analyzeReport(reportReq);
      res.json(result);
    } catch (err) {
      const classified = classifyGeminiError(err, normalizeLanguage((req.body as Record<string, unknown>)?.language));
      runtimeUsageMetrics.lastError = classified.message;
      const status =
        classified.message.includes('exceeds') ||
        classified.message.includes('Unsupported') ||
        classified.message.includes('signature')
          ? 400
          : classified.statusCode;
      res.status(status).json({
        code: classified.code,
        transient: classified.transient,
        error: classified.message,
      });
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
        res.json(getDemoCropDiscoveryResult(language, district, state));
        return;
      }

      if (!geminiProvider.isConfigured()) {
        res.status(503).json({
          code: 'API_NOT_CONFIGURED',
          error: 'GEMINI_API_KEY is not configured on the server.',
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
      recordEstimatedAiCost(1900);
      const result = await geminiProvider.discoverCrops(discoveryReq);
      res.json(result);
    } catch (err) {
      const classified = classifyGeminiError(err, normalizeLanguage((req.body as Record<string, unknown>)?.language));
      runtimeUsageMetrics.lastError = classified.message;
      res.status(classified.statusCode).json({
        code: classified.code,
        transient: classified.transient,
        error: classified.message,
      });
    }
  });

  // --- Ask FarmSetu AI (Multilingual Text Agricultural Q&A, no registration required) ---
  app.post('/api/ask-assistant', rateLimitMiddleware, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const question = typeof body.question === 'string' ? body.question.trim().slice(0, 2000) : '';
      const district = typeof body.district === 'string' ? body.district.trim().slice(0, 120) : 'Nagpur';
      const state = typeof body.state === 'string' ? body.state.trim().slice(0, 120) : 'Maharashtra';
      const crop = typeof body.crop === 'string' ? body.crop.trim().slice(0, 100) : '';
      const language = normalizeLanguage(body.language);
      const validTopics = new Set(['crop_disease', 'pest', 'nutrient', 'soil_water', 'organic', 'general']);
      const topic = (
        typeof body.topic === 'string' && validTopics.has(body.topic) ? body.topic : 'general'
      ) as AskAssistantRequest['topic'];

      if (question.length < 8 && body.demoMode !== true) {
        res.status(400).json({
          error: 'Please enter a clear farming question (at least 8 characters) or run the Sample Demo.',
        });
        return;
      }

      if (body.demoMode === true) {
        runtimeUsageMetrics.demoFallbackCalls += 1;
        res.json(getDemoAskAssistantResult(language, district, state, crop));
        return;
      }

      if (!geminiProvider.isConfigured()) {
        res.status(503).json({
          code: 'API_NOT_CONFIGURED',
          error: 'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets, or try Sample Demo.',
        });
        return;
      }

      const [weather, verifiedKnowledge] = await Promise.all([
        fetchDistrictWeather(district, state),
        Promise.race([
          fetchVerifiedKnowledgeEntries(`${crop} ${question}`),
          new Promise<never[]>((resolve) => setTimeout(() => resolve([]), 1600)),
        ]),
      ]);

      runtimeUsageMetrics.totalAiRequests += 1;
      runtimeUsageMetrics.askAssistantCalls += 1;
      recordEstimatedAiCost(1600);

      const result = await geminiProvider.askAssistant({
        question,
        topic,
        crop: crop || undefined,
        district,
        state,
        language,
        weatherSummary: weather.summary,
        verifiedKnowledge,
      });

      res.json({ ...result, weather });
    } catch (err) {
      const classified = classifyGeminiError(err, normalizeLanguage((req.body as Record<string, unknown>)?.language));
      runtimeUsageMetrics.lastError = classified.message;
      res.status(classified.statusCode).json({
        code: classified.code,
        transient: classified.transient,
        error: classified.message,
      });
    }
  });

  // --- Cached Multilingual Batch Translation Route (strictly capped to prevent cost spikes) ---
  app.post('/api/translate-batch', rateLimitMiddleware, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const targetLanguage = normalizeLanguage(body.targetLanguage);
      const rawTexts = Array.isArray(body.texts) ? body.texts : [];

      if (rawTexts.length === 0) {
        res.json({ targetLanguage, translations: {}, cacheHits: 0, fallback: false });
        return;
      }

      const uniqueTexts = Array.from(
        new Set(
          rawTexts
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim().slice(0, 2500))
            .filter((t) => t.length > 0)
        )
      ).slice(0, 20);

      if (targetLanguage === 'en') {
        const direct: Record<string, string> = {};
        for (const t of uniqueTexts) direct[t] = t;
        res.json({ targetLanguage, translations: direct, cacheHits: uniqueTexts.length, fallback: false });
        return;
      }

      const translations: Record<string, string> = {};
      const missing: string[] = [];
      let cacheHits = 0;

      for (const text of uniqueTexts) {
        const hit = getCachedTranslation(targetLanguage, text);
        if (hit) {
          translations[text] = hit;
          cacheHits += 1;
        } else {
          missing.push(text);
        }
      }
      runtimeUsageMetrics.translateCacheHits += cacheHits;

      if (missing.length === 0) {
        res.json({ targetLanguage, translations, cacheHits, fallback: false });
        return;
      }

      if (!geminiProvider.isConfigured()) {
        for (const text of missing) translations[text] = text;
        res.json({ targetLanguage, translations, cacheHits, fallback: true });
        return;
      }

      runtimeUsageMetrics.totalAiRequests += 1;
      runtimeUsageMetrics.translateCalls += 1;
      recordEstimatedAiCost(Math.min(1800, 350 + missing.length * 140));

      const translatedList = await geminiProvider.translateBatch(missing, targetLanguage);
      missing.forEach((src, idx) => {
        const val = translatedList[idx] || src;
        translations[src] = val;
        setCachedTranslation(targetLanguage, src, val);
      });

      res.json({ targetLanguage, translations, cacheHits, fallback: false });
    } catch {
      // Safe fallback to original text so language switches never break UI
      res.json({
        targetLanguage: normalizeLanguage((req.body as Record<string, unknown>)?.targetLanguage),
        translations: {},
        cacheHits: 0,
        fallback: true,
      });
    }
  });

  // --- Protected Server-Side Administrator Endpoints (/api/admin/*) ---
  // Single-Super-Admin launch architecture: only active super_admin accounts are permitted.
  app.get(
    '/api/admin/session',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (req: AdminRequest, res: Response) => {
      res.json({
        authenticated: true,
        admin: {
          uid: req.adminUser!.uid,
          email: req.adminUser!.email,
          displayName: req.adminUser!.displayName,
          role: req.adminUser!.role,
          active: req.adminUser!.active,
        },
      });
    }
  );

  app.get(
    '/api/admin/telemetry',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (_req: AdminRequest, res: Response) => {
      res.json({
        providers: getRegisteredProviders(),
        usage: runtimeUsageMetrics,
        rateLimit: { windowMs: RATE_WINDOW_MS, maxRequestsPerIp: RATE_MAX_REQUESTS },
        maxUploadBytes: MAX_IMAGE_BYTES,
      });
    }
  );

  app.post(
    '/api/admin/export-research-csv',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (req: AdminRequest, res: Response) => {
      try {
        const MIN_EXPORT_COHORT_SIZE = 10;
        const body = req.body as Record<string, unknown>;
        const filters = {
          state: typeof body.state === 'string' ? body.state.trim() : undefined,
          district: typeof body.district === 'string' ? body.district.trim() : undefined,
          crop: typeof body.crop === 'string' ? body.crop.trim() : undefined,
          category: typeof body.category === 'string' ? body.category.trim() : undefined,
        };

        const rows = await fetchResearchInsightsForExport(req.adminUser!.idToken, filters);

        // Aggregate into regional/crop cohorts and suppress any cohort with < 10 consented records.
        // Never export raw insightId, exact timestamps, or single-record rows.
        const cohortMap = new Map<
          string,
          {
            state: string;
            district: string;
            crop: string;
            category: string;
            cohortSize: number;
            resolvedOrImplementedCount: number;
            pendingCount: number;
          }
        >();

        for (const r of rows) {
          const st = String(r.state || 'Unknown');
          const dist = String(r.district || 'Unknown');
          const crop = String(r.crop || 'Unspecified');
          const cat = String(r.category || 'other');
          const key = `${st}|${dist}|${crop}|${cat}`;
          const existing = cohortMap.get(key) || {
            state: st,
            district: dist,
            crop,
            category: cat,
            cohortSize: 0,
            resolvedOrImplementedCount: 0,
            pendingCount: 0,
          };
          existing.cohortSize += 1;
          const outcome = String(r.outcomeStatus || 'pending');
          if (outcome === 'resolved' || outcome === 'implemented') {
            existing.resolvedOrImplementedCount += 1;
          } else if (outcome === 'pending') {
            existing.pendingCount += 1;
          }
          cohortMap.set(key, existing);
        }

        const eligibleCohorts = Array.from(cohortMap.values())
          .filter((c) => c.cohortSize >= MIN_EXPORT_COHORT_SIZE)
          .sort((a, b) => b.cohortSize - a.cohortSize);

        const suppressedSmallCohorts = cohortMap.size - eligibleCohorts.length;
        const exportedRecordCount = eligibleCohorts.reduce((acc, c) => acc + c.cohortSize, 0);

        const headers = [
          'state',
          'district',
          'crop',
          'category',
          'cohortSize',
          'resolvedOrImplementedCount',
          'pendingCount',
          'privacyThresholdApplied',
        ];

        const csvLines = [headers.join(',')];
        for (const c of eligibleCohorts) {
          const vals = [
            c.state,
            c.district,
            c.crop,
            c.category,
            String(c.cohortSize),
            String(c.resolvedOrImplementedCount),
            String(c.pendingCount),
            `n>=${MIN_EXPORT_COHORT_SIZE}`,
          ];
          csvLines.push(vals.map((v) => `"${v.replace(/"/g, '""')}"`).join(','));
        }

        await writeServerAuditLog({
          idToken: req.adminUser!.idToken,
          action: 'dataset_export',
          actorEmail: req.adminUser!.email,
          actorRole: req.adminUser!.role,
          targetId: 'research_insights',
          details: `Server-verified cohort CSV export (k>=${MIN_EXPORT_COHORT_SIZE}): ${eligibleCohorts.length} cohorts (${exportedRecordCount} records); small cohorts suppressed=${suppressedSmallCohorts > 0 ? 'yes' : 'no'}.`,
        });

        res.json({
          recordCount: exportedRecordCount,
          cohortCount: eligibleCohorts.length,
          suppressedSmallCohorts: suppressedSmallCohorts > 0,
          minCohortThreshold: MIN_EXPORT_COHORT_SIZE,
          csvContent: csvLines.join('\n'),
          exportedAt: new Date().toISOString(),
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to export research dataset.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/admin/knowledge-ai-draft',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (req: AdminRequest, res: Response) => {
      try {
        const body = req.body as Record<string, unknown>;
        const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 200) : '';
        const crop = typeof body.crop === 'string' ? body.crop.trim().slice(0, 120) : '';
        const region = typeof body.region === 'string' ? body.region.trim().slice(0, 120) : 'Pan-India';
        if (!topic || !crop) {
          res.status(400).json({ error: 'Topic and Crop are required to draft knowledge guidance.' });
          return;
        }
        const draft = await generateKnowledgeBaseDraft({ topic, crop, region });
        res.json(draft);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to generate knowledge draft.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.get(
    '/api/admin/sync-status',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (_req: AdminRequest, res: Response) => {
      res.json({
        ...getFullSyncDashboardStatus(),
        researchStats: getResearchRequestStats(),
      });
    }
  );

  app.post(
    '/api/admin/sync-now',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (req: AdminRequest, res: Response) => {
      try {
        const target = String((req.body as Record<string, unknown>)?.target || 'all');
        const result: Record<string, unknown> = {};
        if (target === 'weather' || target === 'all') {
          await runWeatherWarmup(true);
          result.weather = 'completed';
        }
        if (target === 'market' || target === 'all') {
          result.market = await runMarketSyncCycle({
            adminIdToken: req.adminUser?.idToken,
          });
        }
        res.json({
          ok: true,
          target,
          result,
          dashboard: getFullSyncDashboardStatus(),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Manual sync failed.';
        recordAppError('admin_sync', msg);
        res.status(500).json({ error: msg });
      }
    }
  );

  app.post(
    '/api/admin/market-sync',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (req: AdminRequest, res: Response) => {
      try {
        const body = (req.body || {}) as Record<string, unknown>;
        const stateFilter = typeof body.state === 'string' && body.state.trim() ? body.state.trim().slice(0, 80) : 'Maharashtra';
        const outcome = await syncAllMarketSources({
          state: stateFilter,
          adminIdToken: req.adminUser?.idToken,
        });
        res.json({
          ok: true,
          ...outcome,
          status: getMarketSyncStatus(),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Market source sync failed.';
        recordAppError('admin_market_sync', msg);
        res.status(500).json({ error: msg });
      }
    }
  );

  app.post(
    '/api/admin/market-records',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (req: AdminRequest, res: Response) => {
      try {
        const body = req.body as Record<string, unknown>;
        if (!Array.isArray(body.records) || body.records.length === 0) {
          res.status(400).json({ error: 'Provide a non-empty records array.' });
          return;
        }
        if (body.records.length > 2000) {
          res.status(400).json({ error: 'Maximum 2000 records per import batch.' });
          return;
        }
        const source =
          typeof body.source === 'string' && body.source.trim()
            ? body.source.trim().slice(0, 80)
            : 'Admin Verified Entry';
        const outcome = await importVerifiedMarketRecords(
          body.records,
          source,
          req.adminUser?.idToken
        );
        res.json({
          ok: true,
          ...outcome,
          status: getMarketSyncStatus(),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Market import failed.';
        recordAppError('admin_market_import', msg);
        res.status(500).json({ error: msg });
      }
    }
  );

  app.get(
    '/api/admin/research-requests',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (_req: AdminRequest, res: Response) => {
      res.json({
        stats: getResearchRequestStats(),
        requests: listResearchRequests(60),
      });
    }
  );

  app.get(
    '/api/admin/errors',
    rateLimitMiddleware,
    requireAdminRole(['super_admin']),
    async (_req: AdminRequest, res: Response) => {
      res.json({
        errors: getRecentAppErrors(40),
      });
    }
  );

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

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`FarmSetu server running on http://0.0.0.0:${PORT}`);
    startBackgroundSyncScheduler();
  });
  httpServer.on('error', (err) => {
    console.error(`FarmSetu server failed to bind port ${PORT}:`, err);
    process.exit(1);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FarmSetu server:', err);
  process.exit(1);
});
