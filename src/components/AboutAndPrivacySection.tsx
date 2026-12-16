import React, { useState } from 'react';
import { CheckCircle2, Lock, Shield, Trash2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { loadFarmerRecordById, withdrawConsentAndErasePii } from '../lib/firebase';
import type { FarmerRecordDoc, SavedConsultationReceipt, SupportedLanguage } from '../types/farmsetu';

interface AboutAndPrivacySectionProps {
  language: SupportedLanguage;
  savedReceipts: SavedConsultationReceipt[];
  onReceiptWithdrawn: (recordId: string) => void;
  onOpenAdmin: () => void;
}

export const AboutAndPrivacySection: React.FC<AboutAndPrivacySectionProps> = ({
  language,
  savedReceipts,
  onReceiptWithdrawn,
  onOpenAdmin,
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
        setStatusMessage('No private record found for that consultation ID.');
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
      await withdrawConsentAndErasePii(recordId);
      onReceiptWithdrawn(recordId);
      setLoadedRecord((prev) =>
        prev
          ? {
              ...prev,
              consentWithdrawn: true,
              consentResearchSharing: false,
              farmerName: '',
              village: '',
              pinCode: '',
            }
          : null
      );
      setStatusMessage('Research consent withdrawn and optional personal details erased.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to withdraw consent.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="about" className="py-12 sm:py-16 border-t border-[#E3E6DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* About & Safety Charter */}
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold text-[#166534]">07. Non-Profit Mission & Farmer Privacy</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18291E] text-balance">
              {t.aboutSectionTitle}
            </h2>
            <p className="text-base text-[#4E5D52] leading-relaxed">
              FarmSetu is built as a free, non-profit public agricultural intelligence bridge connecting smallholder farmers with scientific agronomy, soil/water interpretation, and affordable rural innovations—without mandatory accounts, subscriptions, or hidden data harvesting.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
              <div className="rounded-2xl bg-[#F4F6F1] border border-[#DCE2D7] p-4 space-y-1.5">
                <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#166534]" />
                  Agricultural Safety First
                </p>
                <p className="text-xs text-[#4E5D52] leading-relaxed">
                  Never invents pesticide doses or guesses missing lab test values. Clearly marks uncertainty and guides farmers to local KVKs when lab verification is essential.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F6F1] border border-[#DCE2D7] p-4 space-y-1.5">
                <p className="font-semibold text-[#18291E] flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[#166534]" />
                  Dual-Layer Consent Architecture
                </p>
                <p className="text-xs text-[#4E5D52] leading-relaxed">
                  Private consultations (Layer A) are strictly separated from anonymised R&amp;D insights (Layer B). Farmers can withdraw consent and erase optional personal fields anytime.
                </p>
              </div>
            </div>
          </div>

          {/* Farmer Self-Service Consent Withdrawal & Receipt Lookup */}
          <div className="lg:col-span-6 bg-white border border-[#DCE2D7] rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-[#18291E]">
              Farmer Privacy Control: Manage Consultation & Withdraw Consent
            </h3>
            <p className="text-xs text-[#4E5D52] leading-relaxed">
              Select a consultation saved on this device or paste your private Record ID to verify what was stored, withdraw research sharing consent, or erase optional personal details.
            </p>

            {savedReceipts.length > 0 && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#3B4C40]">Recent Saved Consultations</label>
                <select
                  value={selectedRecordId}
                  onChange={(e) => setSelectedRecordId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs font-mono-tabular"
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
                className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#CED6C8] bg-[#FAF9F5] text-xs font-mono-tabular"
              />
              <button
                type="button"
                disabled={busy || !selectedRecordId}
                onClick={() => handleInspect(selectedRecordId)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-[#166534] text-[#166534] text-xs font-semibold hover:bg-[#F2F4EF] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                Inspect Record
              </button>
            </div>

            {loadedRecord && (
              <div className="rounded-xl bg-[#FAF9F5] border border-[#DCE2D7] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular font-semibold text-[#18291E]">
                    Receipt: {loadedRecord.receiptCode}
                  </span>
                  <span className="text-[#4E5D52]">
                    {loadedRecord.consentWithdrawn
                      ? 'Consent Withdrawn'
                      : loadedRecord.consentResearchSharing
                      ? 'Anonymised R&D Opted In'
                      : 'Private Only'}
                  </span>
                </div>
                <p className="text-[#3B4C40]">
                  District: {loadedRecord.district}, {loadedRecord.state} · Crop: {loadedRecord.crop || 'N/A'}
                </p>
                {!loadedRecord.consentWithdrawn && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleWithdraw(loadedRecord.recordId)}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] font-semibold flex items-center gap-1.5 hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Withdraw Consent &amp; Erase Optional Personal Info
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

            <div className="pt-3 border-t border-[#ECEFE8] flex items-center justify-between gap-4">
              <span className="text-xs text-[#4E5D52]">Platform Governance &amp; R&amp;D Approvals</span>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#CED6C8] text-xs font-semibold text-[#18291E] hover:bg-[#F2F4EF] cursor-pointer whitespace-nowrap"
              >
                Open Admin Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
