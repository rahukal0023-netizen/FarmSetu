import React, { useState } from 'react';
import { CheckCircle2, Lock, Mail, PhoneCall, Shield, Trash2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { loadFarmerRecordById, withdrawConsentAndErasePii } from '../lib/firebase';
import type { FarmerRecordDoc, SavedConsultationReceipt, SupportedLanguage } from '../types/farmsetu';

interface AboutAndPrivacySectionProps {
  language: SupportedLanguage;
  savedReceipts: SavedConsultationReceipt[];
  onReceiptWithdrawn: (recordId: string) => void;
}

export const AboutAndPrivacySection: React.FC<AboutAndPrivacySectionProps> = ({
  language,
  savedReceipts,
  onReceiptWithdrawn,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedRecordId, setSelectedRecordId] = useState(savedReceipts[0]?.recordId || '');
  const [loadedRecord, setLoadedRecord] = useState<FarmerRecordDoc | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleInspect = async (recordId: string) => {
    if (!recordId.trim()) return;
    setBusy(true);
    setStatusMessage(null);
    try {
      const rec = await loadFarmerRecordById(recordId.trim());
      if (!rec) {
        setStatusMessage('No consultation record found for that ID.');
        setLoadedRecord(null);
      } else {
        setLoadedRecord(rec);
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to fetch record.');
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async (recordId: string) => {
    setBusy(true);
    setStatusMessage(null);
    try {
      await withdrawConsentAndErasePii(recordId, {
        researchInsightId: loadedRecord?.researchInsightId,
      });
      onReceiptWithdrawn(recordId);
      setLoadedRecord((prev) =>
        prev
          ? {
              ...prev,
              consentWithdrawn: true,
              consentResearchSharing: false,
              farmerName: '',
              village: '',
              taluka: '',
              pinCode: '',
              problemDescription: '[Erased by farmer consent withdrawal]',
            }
          : null
      );
      setStatusMessage(
        'Optional consent withdrawn, linked research sharing deactivated, and personal fields erased cleanly.'
      );
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to withdraw consent.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="about" className="py-12 sm:py-16 border-t border-[#E3E6DE] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#166534]">09. About FarmSetu &amp; Contact Information</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.aboutSectionTitle}
            </h2>
            <p className="text-base text-[#4E5D52] leading-relaxed">{t.aboutMissionText}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-2xl bg-[#FAF9F5] border border-[#DCE2D7] p-4 space-y-1.5">
                <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#166534]" />
                  Agricultural Safety First
                </p>
                <p className="text-xs text-[#4E5D52] leading-relaxed">
                  Never invents pesticide doses or guesses missing lab values. Clearly marks uncertainty and directs farmers to district KVKs for lab verification.
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF9F5] border border-[#DCE2D7] p-4 space-y-1.5">
                <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[#166534]" />
                  Zero PII Sales &amp; Optional Consent
                </p>
                <p className="text-xs text-[#4E5D52] leading-relaxed">
                  Farmer records are never sold to buyers or commercial third parties. AI diagnosis and guides remain 100% free whether or not optional consent is checked.
                </p>
              </div>
            </div>

            {/* Official Farmer Contact & Support */}
            <div className="rounded-2xl bg-[#F4F6F1] border border-[#DCE2D7] p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#18291E]">{t.contactTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#3B4C40]">
                <div className="flex items-start gap-2">
                  <PhoneCall className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#18291E]">Kisan Call Centre (Govt. of India)</p>
                    <p className="font-mono-tabular">1800-180-1551 (Toll-Free, 6 AM – 10 PM)</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#18291E]">FarmSetu Support &amp; Privacy Desk</p>
                    <p className="font-mono-tabular">support@farmsetu.org</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#FAF9F5] border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-[#18291E]">{t.privacyLookupTitle}</h3>
            <p className="text-xs text-[#4E5D52] leading-relaxed">
              Select a consultation saved on this device or paste your private Record ID to inspect what was stored, withdraw optional consent, or erase optional personal details.
            </p>

            {savedReceipts.length > 0 && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#3B4C40]">Recent Saved Consultations</label>
                <select
                  value={selectedRecordId}
                  onChange={(e) => setSelectedRecordId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-white text-xs font-mono-tabular"
                >
                  {savedReceipts.map((r) => (
                    <option key={r.recordId} value={r.recordId}>
                      {r.receiptCode} · {r.crop} ({r.district})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={selectedRecordId}
                onChange={(e) => setSelectedRecordId(e.target.value)}
                placeholder="Paste private Record ID (rec_...)"
                className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-white text-xs font-mono-tabular"
              />
              <button
                type="button"
                disabled={busy || !selectedRecordId}
                onClick={() => handleInspect(selectedRecordId)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#166534] bg-white text-[#166534] text-xs font-semibold hover:bg-[#F2F4EF] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                Inspect Record
              </button>
            </div>

            {loadedRecord && (
              <div className="rounded-xl bg-white border border-[#DCE2D7] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-semibold text-[#18291E]">
                    Receipt: {loadedRecord.receiptCode}
                  </span>
                  <span className="text-[#4E5D52]">
                    {loadedRecord.consentWithdrawn
                      ? 'Consent Withdrawn'
                      : loadedRecord.consentResearchSharing
                      ? 'Optional Trend Opt-In'
                      : 'Private Only'}
                  </span>
                </div>
                <p className="text-[#3B4C40]">
                  Location: {loadedRecord.district}, {loadedRecord.state} · Crop: {loadedRecord.crop || 'N/A'}
                </p>
                {!loadedRecord.consentWithdrawn && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleWithdraw(loadedRecord.recordId)}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] font-semibold flex items-center gap-1.5 hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.withdrawBtn}
                  </button>
                )}
              </div>
            )}

            {statusMessage && (
              <p className="text-xs text-[#166534] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMessage}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
