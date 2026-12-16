import React, { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Cpu, Database, Loader2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { submitRdAccessRequest } from '../lib/firebase';
import type { AIProviderInfo, ResearchInsightDoc, SupportedLanguage } from '../types/farmsetu';

interface ResearchCollaborationSectionProps {
  language: SupportedLanguage;
  insights: ResearchInsightDoc[];
  providers: AIProviderInfo[];
}

export const ResearchCollaborationSection: React.FC<ResearchCollaborationSectionProps> = ({
  language,
  insights,
  providers,
}) => {
  const t = TRANSLATIONS[language];

  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('ICAR');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [targetRegions, setTargetRegions] = useState('');
  const [requestedDataset, setRequestedDataset] = useState('Anonymised District Crop Disease & Outcome Dataset');
  const [intendedUse, setIntendedUse] = useState('');
  const [researchPurpose, setResearchPurpose] = useState('');
  const [ethicsAgreed, setEthicsAgreed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const aggregates = useMemo(() => {
    const byDistrict = new Map<string, number>();
    const byCategory = new Map<string, number>();
    const byCrop = new Map<string, number>();
    let resolvedCount = 0;

    for (const item of insights) {
      byDistrict.set(`${item.district}, ${item.state}`, (byDistrict.get(`${item.district}, ${item.state}`) || 0) + 1);
      byCategory.set(item.category, (byCategory.get(item.category) || 0) + 1);
      byCrop.set(item.crop, (byCrop.get(item.crop) || 0) + 1);
      if (item.outcomeStatus === 'resolved' || item.outcomeStatus === 'implemented') {
        resolvedCount += 1;
      }
    }

    return {
      total: insights.length,
      resolvedOrImplemented: resolvedCount,
      topDistricts: Array.from(byDistrict.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5),
      topCategories: Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5),
      topCrops: Array.from(byCrop.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [insights]);

  const handleRdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!ethicsAgreed) {
      setFormError('Please confirm agreement to FarmSetu’s Data Protection & Ethics Agreement.');
      return;
    }
    setSubmitting(true);
    try {
      const id = await submitRdAccessRequest({
        organisationName: orgName,
        organisationType: orgType,
        contactName,
        contactEmail,
        researchPurpose,
        requestedDataset,
        intendedUse,
        targetRegions,
      });
      setSubmittedId(id);
      setOrgName('');
      setContactName('');
      setContactEmail('');
      setTargetRegions('');
      setIntendedUse('');
      setResearchPurpose('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit R&D partnership request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="research" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-[#F4F6F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold text-[#166534]">06. Public Agricultural R&amp;D Collaboration</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
            {t.researchSectionTitle}
          </h2>
          <p className="text-base text-[#4E5D52] leading-relaxed">{t.researchSectionSub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5">
            <p className="text-xs text-[#4E5D52]">Consented Anonymised Records</p>
            <p className="text-2xl font-bold font-mono-tabular text-[#18291E] mt-1">{aggregates.total}</p>
            <p className="text-xs text-[#166534] mt-1">Layer B · Zero PII verified</p>
          </div>
          <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5">
            <p className="text-xs text-[#4E5D52]">Farmer Outcome Follow-Ups</p>
            <p className="text-2xl font-bold font-mono-tabular text-[#18291E] mt-1">
              {aggregates.resolvedOrImplemented}
            </p>
            <p className="text-xs text-[#4E5D52] mt-1">Implemented or resolved cases</p>
          </div>
          <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5">
            <p className="text-xs text-[#4E5D52]">Most Reported Crop</p>
            <p className="text-lg font-bold text-[#18291E] mt-1 truncate">
              {aggregates.topCrops[0]?.[0] || 'Awaiting consented cases'}
            </p>
            <p className="text-xs text-[#4E5D52] mt-1 font-mono-tabular">
              {aggregates.topCrops[0] ? `${aggregates.topCrops[0][1]} records` : '0 records'}
            </p>
          </div>
          <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5">
            <p className="text-xs text-[#4E5D52]">Top Issue Category</p>
            <p className="text-lg font-bold text-[#18291E] mt-1 truncate">
              {aggregates.topCategories[0]?.[0]?.replace('_', ' ') || 'Awaiting consented cases'}
            </p>
            <p className="text-xs text-[#4E5D52] mt-1 font-mono-tabular">
              {aggregates.topCategories[0] ? `${aggregates.topCategories[0][1]} records` : '0 records'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-bold text-[#18291E] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#166534]" />
                District-Wise &amp; Issue Patterns (Layer B)
              </h3>

              {insights.length === 0 ? (
                <p className="text-sm text-[#4E5D52] leading-relaxed">
                  No consented anonymised research entries exist in the database yet. When farmers opt in during crop or soil consultations, district-level statistics populate here automatically.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-[#3B4C40] mb-2">Active Districts</p>
                    <ul className="space-y-1.5">
                      {aggregates.topDistricts.map(([dist, count]) => (
                        <li key={dist} className="flex justify-between text-xs border-b border-[#F2F4EF] pb-1">
                          <span className="text-[#18291E]">{dist}</span>
                          <span className="font-mono-tabular font-semibold text-[#166534]">{count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#3B4C40] mb-2">Problem Breakdown</p>
                    <ul className="space-y-1.5">
                      {aggregates.topCategories.map(([cat, count]) => (
                        <li key={cat} className="flex justify-between text-xs border-b border-[#F2F4EF] pb-1">
                          <span className="text-[#18291E] capitalize">{cat.replace('_', ' ')}</span>
                          <span className="font-mono-tabular font-semibold text-[#166534]">{count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-bold text-[#18291E] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#166534]" />
                Modular AI &amp; Knowledge Provider Status
              </h3>
              <p className="text-xs text-[#4E5D52]">
                FarmSetu transparently reports which AI models and agricultural standards are active versus reserved for future integration.
              </p>
              <div className="space-y-3">
                {providers.map((p) => (
                  <div key={p.id} className="rounded-xl bg-[#FAF9F5] border border-[#E3E6DE] p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#18291E]">{p.name}</span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          p.status === 'connected' || p.status === 'active_reference'
                            ? 'text-[#166534]'
                            : 'text-[#B45309]'
                        }`}
                      >
                        {p.status === 'connected'
                          ? 'Connected'
                          : p.status === 'active_reference'
                          ? 'Active Standards'
                          : 'Not Configured'}
                      </span>
                    </div>
                    <p className="text-xs text-[#4E5D52]">{p.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleRdSubmit}
            className="lg:col-span-6 bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#18291E] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#166534]" />
                Apply for R&amp;D Dataset Partnership (ICAR / SAU / KVK)
              </h3>
              <p className="text-xs text-[#4E5D52]">
                Approved access requires Super Admin review and signed adherence to our farmer data-protection charter.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Organisation Name *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. ICAR-CICR Nagpur"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Institution Type *</label>
                <select
                  value={orgType}
                  onChange={(e) => setOrgType(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                >
                  <option value="ICAR">ICAR Institution</option>
                  <option value="Agricultural University">State Agricultural University</option>
                  <option value="KVK">Krishi Vigyan Kendra (KVK)</option>
                  <option value="Government Dept">Government Agricultural Dept</option>
                  <option value="Research Org">Agricultural Research Organisation</option>
                  <option value="AgTech">AgTech Partner</option>
                  <option value="Non-Profit">Non-Profit Organisation</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Official Contact Name *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Dr. A. Kulkarni"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Official Email *</label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="research@icar.gov.in"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Requested Dataset *</label>
                <select
                  value={requestedDataset}
                  onChange={(e) => setRequestedDataset(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                >
                  <option value="Anonymised District Crop Disease & Outcome Dataset">
                    Crop Disease &amp; Outcome Dataset
                  </option>
                  <option value="Anonymised Soil Health Parameter Trends">Soil Health Trends</option>
                  <option value="Anonymised Irrigation Water Salinity Trends">Irrigation Water Trends</option>
                  <option value="Combined All-India Anonymised Research Snapshot">
                    Combined All-India Snapshot
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Target States / Districts *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={targetRegions}
                  onChange={(e) => setTargetRegions(e.target.value)}
                  placeholder="e.g. Maharashtra & Madhya Pradesh"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">Intended Use &amp; Safeguards *</label>
              <input
                type="text"
                required
                minLength={5}
                value={intendedUse}
                onChange={(e) => setIntendedUse(e.target.value)}
                placeholder="e.g. Non-commercial regional advisory validation & pest early-warning"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3B4C40] mb-1">
                Research Purpose &amp; Farmer Benefit *
              </label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={researchPurpose}
                onChange={(e) => setResearchPurpose(e.target.value)}
                placeholder="Describe how anonymised crop/soil patterns will improve farmer advisories..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-sm"
              />
            </div>

            <div className="flex items-start gap-2.5 text-xs text-[#4E5D52]">
              <input
                id="rd-ethics"
                type="checkbox"
                checked={ethicsAgreed}
                onChange={(e) => setEthicsAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#166534] cursor-pointer"
              />
              <label htmlFor="rd-ethics" className="cursor-pointer leading-relaxed">
                Data Protection Agreement: We agree to use anonymised datasets solely for public agricultural R&amp;D and never attempt farmer re-identification.
              </label>
            </div>

            {formError && <p className="text-xs text-[#B91C1C]">{formError}</p>}

            {submittedId && (
              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs text-[#065F46] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Application submitted for Super Admin review (ID:{' '}
                  <strong className="font-mono-tabular">{submittedId}</strong>).
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] w-full px-5 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Submit R&amp;D Partnership Application</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
