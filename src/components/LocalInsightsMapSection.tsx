import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CloudRain, Droplets, MapPin, Thermometer, Wind } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { SupportedLanguage, WeatherSnapshot } from '../types/farmsetu';

interface LocalInsightsMapSectionProps {
  language: SupportedLanguage;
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

export const LocalInsightsMapSection: React.FC<LocalInsightsMapSectionProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const [selectedDistrict, setSelectedDistrict] = useState<DistrictNode>(DISTRICT_NODES[0]);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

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

  return (
    <section id="insights" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-[#F4F6F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold text-[#166534]">08.5 Regional Agro-Climate Weather</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
            {t.insightsSectionTitle}
          </h2>
          <p className="text-base text-[#4E5D52] leading-relaxed">{t.insightsSectionSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#DCE2D7] bg-[#E8EDE2] min-h-[340px]">
            <div ref={mapContainerRef} className="w-full h-[360px] sm:h-[400px]" />
          </div>

          <div className="lg:col-span-5 bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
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

              <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-3.5 text-xs text-[#4E5D52] leading-relaxed">
                Check 3-day rainfall and wind speed before foliar spraying or top-dressing nitrogen.
              </div>
            </div>

            <p className="text-[11px] text-[#4E5D52]">
              Map tiles &copy; OpenStreetMap contributors. Public weather &amp; agro-zone view only—no farmer records are displayed publicly.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
