import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CloudRain, Droplets, MapPin, Thermometer, Wind } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { ResearchInsightDoc, SupportedLanguage, WeatherSnapshot } from '../types/farmsetu';

interface LocalInsightsMapSectionProps {
  language: SupportedLanguage;
  insights: ResearchInsightDoc[];
}

interface DistrictNode {
  district: string;
  state: string;
  lat: number;
  lon: number;
  agroZone: string;
}

const DISTRICT_NODES: DistrictNode[] = [
  { district: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882, agroZone: 'Central Vidarbha Cotton-Soybean Zone' },
  { district: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898, agroZone: 'Western Maharashtra Onion-Grape Zone' },
  { district: 'Yavatmal', state: 'Maharashtra', lat: 20.3888, lon: 78.1204, agroZone: 'Vidarbha Rainfed Cotton-Tur Zone' },
  { district: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577, agroZone: 'Malwa Plateau Soybean-Wheat Zone' },
  { district: 'Ludhiana', state: 'Punjab', lat: 30.901, lon: 75.8573, agroZone: 'Central Punjab Rice-Wheat Zone' },
  { district: 'Karnal', state: 'Haryana', lat: 29.6857, lon: 76.9905, agroZone: 'Indo-Gangetic Wheat-Paddy Zone' },
  { district: 'Rajkot', state: 'Gujarat', lat: 22.3039, lon: 70.8022, agroZone: 'Saurashtra Groundnut-Cotton Zone' },
  { district: 'Guntur', state: 'Andhra Pradesh', lat: 16.3067, lon: 80.4365, agroZone: 'Krishna Delta Chilli-Cotton Zone' },
  { district: 'Warangal', state: 'Telangana', lat: 17.9689, lon: 79.5941, agroZone: 'Telangana Cotton-Paddy-Turmeric Zone' },
  { district: 'Belagavi', state: 'Karnataka', lat: 15.8497, lon: 74.4977, agroZone: 'Northern Dry Sugarcane-Pulse Zone' },
  { district: 'Thanjavur', state: 'Tamil Nadu', lat: 10.787, lon: 79.1378, agroZone: 'Cauvery Delta Paddy-Pulse Zone' },
  { district: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lon: 82.9739, agroZone: 'Eastern Plain Rice-Vegetable Zone' },
  { district: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lon: 75.7873, agroZone: 'Semi-Arid Eastern Bajra-Mustard Zone' },
  { district: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376, agroZone: 'Middle Gangetic Maize-Pulse Zone' },
];

export const LocalInsightsMapSection: React.FC<LocalInsightsMapSectionProps> = ({
  language,
  insights,
}) => {
  const t = TRANSLATIONS[language];
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const [selectedDistrict, setSelectedDistrict] = useState<DistrictNode>(DISTRICT_NODES[0]);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const districtStats = useMemo(() => {
    const map = new Map<string, ResearchInsightDoc[]>();
    for (const item of insights) {
      const key = item.district.toLowerCase();
      const arr = map.get(key) || [];
      arr.push(item);
      map.set(key, arr);
    }
    return map;
  }, [insights]);

  const loadWeather = async (node: DistrictNode) => {
    setSelectedDistrict(node);
    setWeatherLoading(true);
    try {
      const resp = await fetch(
        `/api/weather?district=${encodeURIComponent(node.district)}&state=${encodeURIComponent(node.state)}`
      );
      if (resp.ok) {
        const data = (await resp.json()) as WeatherSnapshot;
        setWeather(data);
      }
    } catch {
      // Ignore transient weather fetch errors
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(DISTRICT_NODES[0]);
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [21.15, 78.8],
      zoom: 5,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    DISTRICT_NODES.forEach((node) => {
      const marker = L.circleMarker([node.lat, node.lon], {
        radius: 8,
        fillColor: '#166534',
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9,
      }).addTo(map);

      marker.bindTooltip(`${node.district}, ${node.state}`, { direction: 'top' });
      marker.on('click', () => {
        loadWeather(node);
      });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const selectedReports = districtStats.get(selectedDistrict.district.toLowerCase()) || [];

  return (
    <section id="insights" className="py-12 sm:py-16 border-t border-[#E3E6DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold text-[#166534]">05. OpenStreetMap Regional Intelligence</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
            {t.insightsSectionTitle}
          </h2>
          <p className="text-base text-[#4E5D52] leading-relaxed">{t.insightsSectionSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* OpenStreetMap Interactive Canvas */}
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2] min-h-[360px]">
            <div ref={mapContainerRef} className="w-full h-[380px] sm:h-[430px]" />
          </div>

          {/* Selected District Live Weather + Anonymised Trends */}
          <div className="lg:col-span-5 bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#166534] font-semibold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Selected Agro-Climatic District
                  </p>
                  <h3 className="text-xl font-bold text-[#18291E] mt-0.5">
                    {selectedDistrict.district}, {selectedDistrict.state}
                  </h3>
                  <p className="text-xs text-[#4E5D52]">{selectedDistrict.agroZone}</p>
                </div>
              </div>

              {/* District Quick Picker */}
              <div>
                <label htmlFor="district-picker" className="block text-xs font-semibold text-[#3B4C40] mb-1">
                  Switch District Focus
                </label>
                <select
                  id="district-picker"
                  value={selectedDistrict.district}
                  onChange={(e) => {
                    const found = DISTRICT_NODES.find((d) => d.district === e.target.value);
                    if (found) loadWeather(found);
                  }}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                >
                  {DISTRICT_NODES.map((d) => (
                    <option key={d.district} value={d.district}>
                      {d.district}, {d.state}
                    </option>
                  ))}
                </select>
              </div>

              {/* Live Weather Box */}
              <div className="rounded-xl bg-[#F4F6F1] border border-[#DCE2D7] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#18291E]">Live Field Weather (Open-Meteo)</span>
                  <span className="text-[#4E5D52]">
                    {weatherLoading ? 'Updating...' : weather?.live ? 'Live feed' : 'Advisory'}
                  </span>
                </div>

                {weather && (
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-[#166534]" />
                      <span className="font-mono-tabular font-semibold text-[#18291E]">
                        {weather.currentTempC !== null ? `${weather.currentTempC}°C` : '--'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-[#166534]" />
                      <span className="font-mono-tabular font-semibold text-[#18291E]">
                        {weather.humidityPct !== null ? `${weather.humidityPct}% RH` : '--'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CloudRain className="w-4 h-4 text-[#166534]" />
                      <span className="font-mono-tabular text-xs text-[#3B4C40]">
                        3d Rain: {weather.rainNext3DaysMm !== null ? `${weather.rainNext3DaysMm} mm` : '--'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wind className="w-4 h-4 text-[#166534]" />
                      <span className="font-mono-tabular text-xs text-[#3B4C40]">
                        Wind: {weather.windKmh !== null ? `${weather.windKmh} km/h` : '--'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Anonymised Community Reports */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#3B4C40]">
                  Anonymised Consented Insights in {selectedDistrict.district} (
                  <span className="font-mono-tabular">{selectedReports.length}</span>)
                </p>
                {selectedReports.length === 0 ? (
                  <p className="text-xs text-[#4E5D52] leading-relaxed bg-[#FAF9F5] border border-[#E3E6DE] rounded-xl p-3">
                    No consented farmer submissions recorded for {selectedDistrict.district} yet. Farmers can optionally contribute anonymised crop and soil insights during diagnosis.
                  </p>
                ) : (
                  <ul className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedReports.slice(0, 4).map((item) => (
                      <li
                        key={item.insightId}
                        className="text-xs rounded-xl bg-[#FAF9F5] border border-[#E3E6DE] p-3"
                      >
                        <p className="font-semibold text-[#18291E]">
                          {item.crop} · {item.category.replace('_', ' ')}
                        </p>
                        <p className="text-[#4E5D52] mt-0.5">{item.primaryIssue}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <p className="text-[11px] text-[#4E5D52]">
              Map tiles &copy; OpenStreetMap contributors. Only district-level anonymised counts appear here; farmer names, villages, and PIN codes are never exposed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
