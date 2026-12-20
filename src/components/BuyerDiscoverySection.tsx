import React, { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { Building2, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { getUiStrings } from '../i18n';
import { db } from '../lib/firebase';
import type { BuyerProfile, SupportedLanguage } from '../types/farmsetu';

interface BuyerDiscoverySectionProps {
  language: SupportedLanguage;
  onOpenResearch?: (prefill: { topic: string; subject: string; question?: string }) => void;
}

const OFFICIAL_PUBLIC_CHANNELS: BuyerProfile[] = [
  {
    buyerId: 'dir-enam',
    companyName: 'eNAM — National Agriculture Market',
    buyerType: 'Bulk Buyer',
    state: 'Pan-India',
    district: '1,300+ Linked APMC Mandis',
    cropsBought: ['Cereals', 'Pulses', 'Oilseeds', 'Spices', 'Vegetables', 'Cotton'],
    procurementRequirements:
      'Electronic bidding platform connecting farmers/FPOs with licensed interstate traders and bulk buyers across APMC mandis.',
    officialWebsite: 'https://www.enam.gov.in/',
    enquiryContact: 'enam.gov.in',
    verificationStatus: 'official_directory',
    lastVerifiedDate: '2026-01-15',
  },
  {
    buyerId: 'dir-apeda',
    companyName: 'APEDA Exporter Directory',
    buyerType: 'Exporter',
    state: 'Pan-India',
    district: 'All Export Clusters',
    cropsBought: ['Grapes', 'Mangoes', 'Pomegranate', 'Onions', 'Basmati Rice', 'Millets', 'Moringa'],
    procurementRequirements:
      'Official registry of Indian agricultural exporters requiring quality grading, traceability, and MRL residue compliance.',
    officialWebsite: 'https://apeda.gov.in/',
    enquiryContact: 'apeda.gov.in',
    verificationStatus: 'official_directory',
    lastVerifiedDate: '2026-01-15',
  },
  {
    buyerId: 'dir-sfac',
    companyName: 'SFAC / FPO Collective Market Linkage',
    buyerType: 'FPO Federation',
    state: 'Pan-India',
    district: 'District FPO Hubs',
    cropsBought: ['Soybean', 'Tur', 'Wheat', 'Maize', 'Horticulture', 'Spices'],
    procurementRequirements:
      'Small Farmers Agribusiness Consortium directory helping smallholders aggregate produce to sell directly to processors and institutional buyers.',
    officialWebsite: 'https://sfacindia.com/',
    enquiryContact: 'sfacindia.com',
    verificationStatus: 'official_directory',
    lastVerifiedDate: '2026-01-15',
  },
  {
    buyerId: 'dir-spices',
    companyName: 'Spices Board India — Registered Buyers & Exporters',
    buyerType: 'Processor',
    state: 'Pan-India',
    district: 'Sangli, Guntur, Erode, Kochi',
    cropsBought: ['Turmeric', 'Chilli', 'Cardamom', 'Pepper', 'Cumin', 'Coriander'],
    procurementRequirements:
      'Moisture-controlled, clean, graded spices meeting Spices Board quality standards.',
    officialWebsite: 'https://www.indianspices.com/',
    enquiryContact: 'indianspices.com',
    verificationStatus: 'official_directory',
    lastVerifiedDate: '2026-01-15',
  },
  {
    buyerId: 'dir-nmpb',
    companyName: 'NMPB / e-Charak Medicinal Plant Portal',
    buyerType: 'Food Manufacturer',
    state: 'Pan-India',
    district: 'Neemuch, Indore, Haridwar',
    cropsBought: ['Ashwagandha', 'Lemongrass', 'Tulsi', 'Aloe Vera', 'Giloy', 'Shatavari'],
    procurementRequirements:
      'Official National Medicinal Plants Board marketplace for connecting cultivators and Ayurveda manufacturers.',
    officialWebsite: 'https://nmpb.nic.in/',
    enquiryContact: 'nmpb.nic.in',
    verificationStatus: 'official_directory',
    lastVerifiedDate: '2026-01-15',
  },
];

export const BuyerDiscoverySection: React.FC<BuyerDiscoverySectionProps> = ({
  language,
  onOpenResearch,
}) => {
  const s = getUiStrings(language);
  const bTxt = s.buyers;

  const [search, setSearch] = useState('');
  const [buyerType, setBuyerType] = useState<string>('all');
  const [verifiedDbBuyers, setVerifiedDbBuyers] = useState<BuyerProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadBuyers = async () => {
      try {
        const q = query(
          collection(db, 'buyers'),
          where('verificationStatus', '==', 'verified'),
          limit(50)
        );
        const snap = await getDocs(q);
        if (!active) return;
        setVerifiedDbBuyers(snap.docs.map((d) => d.data() as BuyerProfile));
      } catch {
        // Collection may be empty on initial launch
      } finally {
        if (active) setLoading(false);
      }
    };
    loadBuyers();
    return () => {
      active = false;
    };
  }, []);

  const allEntries = useMemo(
    () => [...verifiedDbBuyers, ...OFFICIAL_PUBLIC_CHANNELS],
    [verifiedDbBuyers]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEntries.filter((b) => {
      if (buyerType !== 'all' && b.buyerType !== buyerType) return false;
      if (!q) return true;
      return (
        b.companyName.toLowerCase().includes(q) ||
        b.state.toLowerCase().includes(q) ||
        b.district.toLowerCase().includes(q) ||
        b.cropsBought.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [allEntries, search, buyerType]);

  const typeLabel = (t: BuyerProfile['buyerType']) => {
    if (t === 'Processor') return bTxt.typeProcessor;
    if (t === 'Food Manufacturer') return bTxt.typeManufacturer;
    if (t === 'Exporter') return bTxt.typeExporter;
    if (t === 'Wholesaler') return bTxt.typeWholesaler;
    if (t === 'FPO Federation') return bTxt.typeFpo;
    return bTxt.typeBulk;
  };

  return (
    <section className="space-y-5 sm:space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[#166534]">{bTxt.eyebrow}</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E]">{bTxt.title}</h2>
        <p className="text-xs sm:text-sm text-[#4E5D52] max-w-3xl">{bTxt.subtitle}</p>
      </div>

      <div className="bg-white border border-[#DCE2D7] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#607064] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={bTxt.searchPlaceholder}
            className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={buyerType}
            onChange={(e) => setBuyerType(e.target.value)}
            className="w-full min-h-[40px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] text-sm"
          >
            <option value="all">{bTxt.allChannels}</option>
            <option value="Processor">{bTxt.typeProcessor}</option>
            <option value="Food Manufacturer">{bTxt.typeManufacturer}</option>
            <option value="Exporter">{bTxt.typeExporter}</option>
            <option value="Wholesaler">{bTxt.typeWholesaler}</option>
            <option value="Bulk Buyer">{bTxt.typeBulk}</option>
            <option value="FPO Federation">{bTxt.typeFpo}</option>
          </select>
        </div>
      </div>

      {!loading && verifiedDbBuyers.length === 0 && (
        <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-3.5 text-xs text-[#4E5D52]">
          {bTxt.emptyVerifiedNote}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((buyer) => (
          <article
            key={buyer.buyerId}
            className="rounded-2xl border border-[#DCE2D7] bg-white p-4 sm:p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-[#166534] inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="break-words">
                      {typeLabel(buyer.buyerType)} · {buyer.state} ({buyer.district})
                    </span>
                  </p>
                  <h3 className="text-base font-bold text-[#18291E] break-words">
                    {buyer.companyName}
                  </h3>
                </div>
                <span
                  className={`text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 ${
                    buyer.verificationStatus === 'verified' ? 'text-[#166534]' : 'text-[#4E5D52]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {buyer.verificationStatus === 'verified' ? bTxt.verifiedBadge : bTxt.officialBadge}
                </span>
              </div>

              <p className="text-xs text-[#3B4C40] leading-relaxed">
                {buyer.procurementRequirements}
              </p>

              <p className="text-xs text-[#4E5D52]">
                <strong className="text-[#18291E]">{bTxt.cropsLabel}</strong>{' '}
                {buyer.cropsBought.join(', ')}
              </p>
              {buyer.minQuantityNote && (
                <p className="text-xs text-[#4E5D52]">
                  <strong className="text-[#18291E]">{bTxt.minQtyLabel}</strong>{' '}
                  {buyer.minQuantityNote}
                </p>
              )}
              {buyer.enquiryContact && (
                <p className="text-xs text-[#4E5D52]">
                  <strong className="text-[#18291E]">{bTxt.contactLabel}</strong>{' '}
                  {buyer.enquiryContact}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECEFE8] text-xs">
              <span className="text-[11px] text-[#607064]">
                {bTxt.lastVerifiedLabel} {buyer.lastVerifiedDate}
              </span>
              <div className="flex items-center gap-3">
                {buyer.officialWebsite && /^https?:\/\//i.test(buyer.officialWebsite) && (
                  <a
                    href={buyer.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#166534] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{s.common.officialSite}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {onOpenResearch && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenResearch({
                        topic: 'Market & Buyers',
                        subject: `Selling via ${buyer.companyName}`,
                        question: `What quality grading, documentation, and practical steps should a smallholder farmer prepare before approaching ${buyer.companyName} or similar ${buyer.buyerType.toLowerCase()} channels?`,
                      })
                    }
                    className="font-semibold text-[#3B4C40] hover:text-[#166534] cursor-pointer"
                  >
                    {s.common.exploreInDetail}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
