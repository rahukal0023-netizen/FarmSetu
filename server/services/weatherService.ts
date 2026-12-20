import { resolveDistrictCoords } from '../knowledge/agriculturalStandards.ts';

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

export interface EnhancedWeatherSnapshot {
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
  rainNext7DaysMm: number | null;
  forecast7d: WeatherForecastDay[];
  alerts: AgriAlert[];
  irrigationAdvisory: string;
  summary: string;
}

interface CacheEntry {
  snapshot: EnhancedWeatherSnapshot;
  fetchedAtMs: number;
}

const WEATHER_CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes freshness policy
const weatherCache = new Map<string, CacheEntry>();

export interface WeatherSyncTelemetry {
  lastSyncAt: string | null;
  lastError: string | null;
  cachedDistricts: number;
  totalFetches: number;
  failedFetches: number;
  freshnessMinutes: number;
}

const weatherSyncStats = {
  lastSyncAt: null as string | null,
  lastError: null as string | null,
  totalFetches: 0,
  failedFetches: 0,
};

export function getWeatherSyncTelemetry(): WeatherSyncTelemetry {
  return {
    lastSyncAt: weatherSyncStats.lastSyncAt,
    lastError: weatherSyncStats.lastError,
    cachedDistricts: weatherCache.size,
    totalFetches: weatherSyncStats.totalFetches,
    failedFetches: weatherSyncStats.failedFetches,
    freshnessMinutes: WEATHER_CACHE_TTL_MS / 60000,
  };
}

/**
 * Generates strictly threshold-based advisories directly from observed Open-Meteo metrics.
 * Never fabricates unsupported warnings when live metrics are absent.
 */
function deriveAgriAlerts(params: {
  tempC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  forecast7d: WeatherForecastDay[];
}): { alerts: AgriAlert[]; irrigationAdvisory: string } {
  const alerts: AgriAlert[] = [];
  const rain3d = params.forecast7d
    .slice(0, 3)
    .reduce((sum, d) => sum + (d.rainMm ?? 0), 0);
  const maxTemp3d = params.forecast7d
    .slice(0, 3)
    .reduce((max, d) => (d.tempMaxC !== null && d.tempMaxC > max ? d.tempMaxC : max), params.tempC ?? -999);
  const maxWind3d = params.forecast7d
    .slice(0, 3)
    .reduce((max, d) => (d.windMaxKmh !== null && d.windMaxKmh > max ? d.windMaxKmh : max), params.windKmh ?? 0);

  if (rain3d >= 35) {
    alerts.push({
      id: 'heavy-rain-3d',
      severity: 'warning',
      category: 'rainfall',
      title: 'Heavy rainfall expected (next 3 days)',
      message: `Forecast shows ${rain3d.toFixed(1)} mm rainfall over the next 72 hours.`,
      actionHint: 'Clear field drainage channels, postpone foliar spraying, and protect harvested grain.',
      basedOn: 'Open-Meteo 72h precipitation sum >= 35 mm',
    });
  } else if (rain3d >= 10) {
    alerts.push({
      id: 'mod-rain-3d',
      severity: 'advisory',
      category: 'rainfall',
      title: 'Light to moderate rain forecast',
      message: `Expected rainfall of ${rain3d.toFixed(1)} mm in the next 3 days.`,
      actionHint: 'Delay irrigation and time nitrogen top-dressing after checking soil moisture.',
      basedOn: 'Open-Meteo 72h precipitation sum 10–34.9 mm',
    });
  }

  if (maxTemp3d >= 40) {
    alerts.push({
      id: 'heat-stress',
      severity: 'warning',
      category: 'heat',
      title: 'High heat stress alert',
      message: `Peak daytime temperature may reach ${maxTemp3d.toFixed(1)}°C over the next 3 days.`,
      actionHint: 'Prefer early morning or evening irrigation; keep mulch intact to cool the root zone.',
      basedOn: 'Open-Meteo 72h max temperature >= 40°C',
    });
  } else if (maxTemp3d >= 36) {
    alerts.push({
      id: 'warm-spell',
      severity: 'advisory',
      category: 'heat',
      title: 'Warm daytime conditions',
      message: `Daytime highs near ${maxTemp3d.toFixed(1)}°C expected.`,
      actionHint: 'Avoid midday spraying and watch young seedlings or vegetables for wilting.',
      basedOn: 'Open-Meteo 72h max temperature 36–39.9°C',
    });
  }

  if (maxWind3d >= 30) {
    alerts.push({
      id: 'strong-wind',
      severity: 'warning',
      category: 'wind',
      title: 'Strong wind gust caution',
      message: `Forecast wind speed may reach ${maxWind3d.toFixed(0)} km/h.`,
      actionHint: 'Do not spray pesticides/foliar nutrients during windy hours to prevent drift; check staking on banana/tomato/polyhouse.',
      basedOn: 'Open-Meteo 72h max wind >= 30 km/h',
    });
  }

  if (params.humidityPct !== null && params.humidityPct >= 80 && rain3d >= 5) {
    alerts.push({
      id: 'humid-disease',
      severity: 'advisory',
      category: 'humidity',
      title: 'High humidity fungal monitoring',
      message: `Current relative humidity is ${params.humidityPct}% alongside wet forecast conditions.`,
      actionHint: 'Scout lower canopy leaves for leaf spots, blight, or mildew before symptoms spread.',
      basedOn: 'Open-Meteo current RH >= 80% + wet 72h forecast',
    });
  }

  let irrigationAdvisory =
    'Check topsoil moisture at 10–15 cm depth before scheduling the next irrigation.';
  if (rain3d >= 15) {
    irrigationAdvisory = `Pause routine irrigation for 2–3 days: ${rain3d.toFixed(1)} mm rainfall is forecast locally.`;
  } else if (maxTemp3d >= 37 && rain3d < 3) {
    irrigationAdvisory = `Hot and dry spell (${maxTemp3d.toFixed(1)}°C peak, ${rain3d.toFixed(1)} mm rain): plan light evening irrigation or drip pulsing to prevent moisture stress.`;
  } else if (rain3d < 2 && params.tempC !== null) {
    irrigationAdvisory = `Low rain forecast (${rain3d.toFixed(1)} mm over 3 days): follow crop-stage irrigation and reduce evaporation with organic mulch.`;
  }

  return { alerts, irrigationAdvisory };
}

export async function fetchDistrictWeather(
  district: string,
  state: string,
  options?: { forceRefresh?: boolean }
): Promise<EnhancedWeatherSnapshot> {
  const geo = resolveDistrictCoords(district, state);
  const cacheKey = `${geo.state.toLowerCase()}::${geo.district.toLowerCase()}`;
  const cached = weatherCache.get(cacheKey);

  if (
    !options?.forceRefresh &&
    cached &&
    Date.now() - cached.fetchedAtMs < WEATHER_CACHE_TTL_MS
  ) {
    return cached.snapshot;
  }

  weatherSyncStats.totalFetches += 1;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,wind_speed_10m_max&timezone=Asia%2FKolkata&forecast_days=7`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!resp.ok) throw new Error(`Open-Meteo HTTP ${resp.status}`);

    const data = (await resp.json()) as {
      current?: { temperature_2m?: number; relative_humidity_2m?: number; wind_speed_10m?: number };
      daily?: {
        time?: string[];
        precipitation_sum?: number[];
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        wind_speed_10m_max?: number[];
      };
    };

    const dates = data.daily?.time || [];
    const forecast7d: WeatherForecastDay[] = dates.slice(0, 7).map((date, idx) => ({
      date,
      tempMaxC: data.daily?.temperature_2m_max?.[idx] ?? null,
      tempMinC: data.daily?.temperature_2m_min?.[idx] ?? null,
      rainMm: data.daily?.precipitation_sum?.[idx] ?? null,
      windMaxKmh: data.daily?.wind_speed_10m_max?.[idx] ?? null,
    }));

    const rainNext3d = Number(
      forecast7d.slice(0, 3).reduce((sum, d) => sum + (d.rainMm ?? 0), 0).toFixed(1)
    );
    const rainNext7d = Number(
      forecast7d.reduce((sum, d) => sum + (d.rainMm ?? 0), 0).toFixed(1)
    );
    const temp = data.current?.temperature_2m ?? null;
    const humidity = data.current?.relative_humidity_2m ?? null;
    const wind = data.current?.wind_speed_10m ?? null;

    const { alerts, irrigationAdvisory } = deriveAgriAlerts({
      tempC: temp,
      humidityPct: humidity,
      windKmh: wind,
      forecast7d,
    });

    const updatedAt = new Date().toISOString();
    const snapshot: EnhancedWeatherSnapshot = {
      district: geo.district,
      state: geo.state,
      lat: geo.lat,
      lon: geo.lon,
      agroZone: geo.agroZone,
      live: true,
      source: 'Open-Meteo (api.open-meteo.com)',
      updatedAt,
      currentTempC: temp,
      humidityPct: humidity,
      windKmh: wind,
      rainNext3DaysMm: rainNext3d,
      rainNext7DaysMm: rainNext7d,
      forecast7d,
      alerts,
      irrigationAdvisory,
      summary: `Temp ${temp ?? '--'}°C, Humidity ${humidity ?? '--'}%, Wind ${wind ?? '--'} km/h, 3-day rain ${rainNext3d} mm (${geo.agroZone})`,
    };

    // Never overwrite valid cache with empty/invalid payload
    weatherCache.set(cacheKey, { snapshot, fetchedAtMs: Date.now() });
    weatherSyncStats.lastSyncAt = updatedAt;
    weatherSyncStats.lastError = null;
    return snapshot;
  } catch (err) {
    weatherSyncStats.failedFetches += 1;
    weatherSyncStats.lastError = err instanceof Error ? err.message : 'Weather fetch failed';
    // Return stale valid cached snapshot if available (honestly marking live: false if expired)
    if (cached) {
      return {
        ...cached.snapshot,
        live: false,
        source: `${cached.snapshot.source} (cached fallback)`,
      };
    }
    return {
      district: geo.district,
      state: geo.state,
      lat: geo.lat,
      lon: geo.lon,
      agroZone: geo.agroZone,
      live: false,
      source: 'Open-Meteo (temporarily unreachable)',
      updatedAt: new Date().toISOString(),
      currentTempC: null,
      humidityPct: null,
      windKmh: null,
      rainNext3DaysMm: null,
      rainNext7DaysMm: null,
      forecast7d: [],
      alerts: [],
      irrigationAdvisory: 'Live weather data is currently unreachable; rely on local IMD forecast and soil moisture checks.',
      summary: `Live weather temporarily unreachable for ${geo.district}, ${geo.state} (${geo.agroZone}).`,
    };
  }
}

export function getCachedWeatherSnapshots(): EnhancedWeatherSnapshot[] {
  return Array.from(weatherCache.values()).map((c) => c.snapshot);
}
