import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Database,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { getLocaleTag, getUiStrings } from '../../i18n';
import { auth, db } from '../../lib/firebase';
import type {
  BuyerProfile,
  MarketSyncLogEntry,
  MarketSyncStatus,
  ResearchRequestDoc,
  SupportedLanguage,
  SyncErrorLogItem,
} from '../../types/farmsetu';

interface SyncDashboardPayload {
  schedulerActive: boolean;
  lastSchedulerRunAt: string | null;
  intervalsMinutes: { weather: number; market: number };
  weather: {
    lastSyncAt: string | null;
    lastError: string | null;
    cachedDistricts: number;
    totalFetches: number;
    failedFetches: number;
    freshnessMinutes: number;
  };
  market: MarketSyncStatus;
  marketLogs: MarketSyncLogEntry[];
  recentErrors: SyncErrorLogItem[];
  researchStats?: {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
  };
}

interface AdminOpsPanelProps {
  language: SupportedLanguage;
}

export const AdminOpsPanel: React.FC<AdminOpsPanelProps> = ({ language }) => {
  const s = getUiStrings(language);
  const ops = s.admin.ops;
  const locale = getLocaleTag(language);

  const [syncData, setSyncData] = useState<SyncDashboardPayload | null>(null);
  const [requests, setRequests] = useState<ResearchRequestDoc[]>([]);
  const [buyers, setBuyers] = useState<Array<BuyerProfile & { _docId: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [syncingTarget, setSyncingTarget] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Verified historical market JSON import
  const [importJson, setImportJson] = useState('');
  const [importSource, setImportSource] = useState('AGMARKNET Verified Export');
  const [importingRecords, setImportingRecords] = useState(false);

  // Add Buyer Form
  const [companyName, setCompanyName] = useState('');
  const [buyerType, setBuyerType] = useState<BuyerProfile['buyerType']>('Processor');
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('Nagpur');
  const [cropsText, setCropsText] = useState('');
  const [procurementRequirements, setProcurementRequirements] = useState('');
  const [officialWebsite, setOfficialWebsite] = useState('');
  const [enquiryContact, setEnquiryContact] = useState('');

  const getBearerHeader = async (): Promise<Record<string, string>> => {
    const token = await auth.currentUser?.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const headers = await getBearerHeader();
      const [syncResp, reqResp] = await Promise.all([
        fetch('/api/admin/sync-status', { headers }),
        fetch('/api/admin/research-requests', { headers }),
      ]);
      if (syncResp.ok) {
        setSyncData((await syncResp.json()) as SyncDashboardPayload);
      }
      if (reqResp.ok) {
        const d = await reqResp.json();
        setRequests((d.requests || []) as ResearchRequestDoc[]);
      }

      try {
        const snap = await getDocs(query(collection(db, 'buyers'), limit(50)));
        setBuyers(
          snap.docs.map((d) => ({
            ...(d.data() as BuyerProfile),
            _docId: d.id,
          }))
        );
      } catch {
        // Empty or unindexed buyers collection
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.networkRetry);
    } finally {
      setLoading(false);
    }
  }, [s.errors.networkRetry]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const triggerSync = async (target: 'weather' | 'market' | 'all') => {
    setSyncingTarget(target);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const headers = {
        ...(await getBearerHeader()),
        'Content-Type': 'application/json',
      };
      const resp = await fetch('/api/admin/sync-now', {
        method: 'POST',
        headers,
        body: JSON.stringify({ target }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error || 'Sync failed');
      if (data.dashboard) setSyncData(data.dashboard as SyncDashboardPayload);
      setStatusMsg(`${ops.manualSyncDone} (${target})`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.networkRetry);
    } finally {
      setSyncingTarget(null);
    }
  };

  const handleImportMarketRecords = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(importJson.trim());
    } catch {
      setErrorMsg('Invalid JSON format. Provide an array of verified mandi records.');
      return;
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      setErrorMsg('Provide a non-empty JSON array of records.');
      return;
    }

    setImportingRecords(true);
    try {
      const headers = {
        ...(await getBearerHeader()),
        'Content-Type': 'application/json',
      };
      const resp = await fetch('/api/admin/market-records', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          records: parsed,
          source: importSource.trim() || 'AGMARKNET Verified Export',
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Import failed.');
      }
      setStatusMsg(`${ops.importSuccess}: +${data.inserted ?? 0} (total: ${data.total ?? 0})`);
      setImportJson('');
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.networkRetry);
    } finally {
      setImportingRecords(false);
    }
  };

  const handleAddBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !cropsText.trim() || !procurementRequirements.trim()) {
      setErrorMsg(`${ops.orgPlaceholder}, ${ops.cropsPlaceholder}, ${ops.reqPlaceholder}`);
      return;
    }
    setErrorMsg(null);
    try {
      const buyerId = `buyer_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const payload = {
        buyerId,
        companyName: companyName.trim().slice(0, 160),
        buyerType,
        state: stateName.trim().slice(0, 80),
        district: district.trim().slice(0, 80),
        cropsBought: cropsText
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 12),
        procurementRequirements: procurementRequirements.trim().slice(0, 600),
        officialWebsite: officialWebsite.trim().slice(0, 300),
        enquiryContact: enquiryContact.trim().slice(0, 200),
        verificationStatus: 'pending_review' as const,
        lastVerifiedDate: new Date().toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'buyers'), payload);
      setCompanyName('');
      setCropsText('');
      setProcurementRequirements('');
      setOfficialWebsite('');
      setEnquiryContact('');
      setStatusMsg(s.common.done);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.networkRetry);
    }
  };

  const toggleBuyerVerification = async (docId: string, currentStatus: BuyerProfile['verificationStatus']) => {
    try {
      const nextStatus = currentStatus === 'verified' ? 'pending_review' : 'verified';
      await updateDoc(doc(db, 'buyers', docId), {
        verificationStatus: nextStatus,
        lastVerifiedDate: new Date().toISOString().slice(0, 10),
        updatedAt: serverTimestamp(),
      });
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.networkRetry);
    }
  };

  const deleteBuyer = async (docId: string) => {
    try {
      await deleteDoc(doc(db, 'buyers', docId));
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : s.errors.networkRetry);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#18291E]">{ops.title}</h2>
          <p className="text-xs text-[#4E5D52]">{ops.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="min-h-[38px] px-3.5 rounded-lg border border-[#CED6C8] bg-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F2F4EF]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{s.common.refresh}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-2.5 text-xs text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 text-xs text-[#B91C1C] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Sync Status Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-2xl border border-[#DCE2D7] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#18291E]">{ops.weatherSyncTitle}</h3>
            <button
              type="button"
              disabled={syncingTarget !== null}
              onClick={() => triggerSync('weather')}
              className="min-h-[32px] px-3 rounded-lg bg-[#166534] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {syncingTarget === 'weather' ? ops.syncing : ops.syncWeatherBtn}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-[#FAF9F5] border border-[#ECEFE8] p-3">
              <p className="text-[#607064]">{ops.cachedDistricts}</p>
              <p className="font-mono-tabular font-bold text-[#18291E] text-base">
                {syncData?.weather.cachedDistricts ?? 0}
              </p>
            </div>
            <div className="rounded-lg bg-[#FAF9F5] border border-[#ECEFE8] p-3">
              <p className="text-[#607064]">{ops.fetchesFailures}</p>
              <p className="font-mono-tabular font-bold text-[#18291E] text-base">
                {syncData?.weather.totalFetches ?? 0} / {syncData?.weather.failedFetches ?? 0}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-[#607064] font-mono-tabular">
            {syncData?.schedulerActive ? 'Active' : 'Stopped'} · {syncData?.intervalsMinutes.weather ?? 30}m ·{' '}
            {syncData?.weather.lastSyncAt
              ? new Date(syncData.weather.lastSyncAt).toLocaleString(locale)
              : s.common.pending}
          </p>
        </section>

        <section className="rounded-2xl border border-[#DCE2D7] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#18291E]">{ops.marketSyncTitle}</h3>
            <button
              type="button"
              disabled={syncingTarget !== null}
              onClick={() => triggerSync('market')}
              className="min-h-[32px] px-3 rounded-lg bg-[#166534] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {syncingTarget === 'market' ? ops.syncing : ops.syncMarketBtn}
            </button>
          </div>
          <div className="text-xs space-y-2">
            <p className="text-[#4E5D52]">{syncData?.market.message}</p>
            <div className="grid grid-cols-2 gap-2 font-mono-tabular text-[11px]">
              <div className="rounded-lg bg-[#FAF9F5] border border-[#ECEFE8] p-2">
                <p className="text-[#607064]">Daily / Monthly</p>
                <p className="font-bold text-[#18291E]">
                  {syncData?.market.dailyCount ?? syncData?.market.recordCount ?? 0} / {syncData?.market.monthlyCount ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF9F5] border border-[#ECEFE8] p-2">
                <p className="text-[#607064]">Latest Obs Date</p>
                <p className="font-bold text-[#166534]">
                  {syncData?.market.latestMarketObservationDate || '—'}
                </p>
              </div>
            </div>
            <div className="text-[11px] text-[#607064] font-mono-tabular space-y-0.5">
              <p>Last Sync: {syncData?.market.lastSyncAt ? new Date(syncData.market.lastSyncAt).toLocaleString(locale) : '—'}</p>
              <p>Source Published: {syncData?.market.latestSourcePublicationDate || '—'}</p>
              <p>Corrections: {syncData?.market.correctionsApplied ?? 0} · Schedule: daily ({Math.round((syncData?.intervalsMinutes.market ?? 1440) / 60)}h)</p>
            </div>
            {syncData?.market.sources && syncData.market.sources.length > 0 && (
              <div className="space-y-1 pt-1 border-t border-[#ECEFE8]">
                {syncData.market.sources.map((src) => (
                  <div key={src.id} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-[#18291E] truncate">{src.name}</span>
                    <span className="font-mono-tabular text-[#4E5D52] shrink-0">
                      {src.status} · {src.recordCount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Verified Historical Market Records Import */}
      <section className="rounded-2xl border border-[#DCE2D7] bg-white p-5 space-y-3">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-[#18291E] flex items-center gap-1.5">
            <Database className="w-4 h-4 text-[#166534]" />
            <span>{ops.importTitle}</span>
          </h3>
          <p className="text-xs text-[#4E5D52]">{ops.importSubtitle}</p>
        </div>

        <form onSubmit={handleImportMarketRecords} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={importSource}
              onChange={(e) => setImportSource(e.target.value)}
              placeholder="AGMARKNET Verified Export"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
            />
            <button
              type="submit"
              disabled={importingRecords || !importJson.trim()}
              className="min-h-[38px] px-4 rounded-lg bg-[#166534] text-white font-semibold disabled:opacity-50 cursor-pointer hover:bg-[#14532D]"
            >
              {importingRecords ? ops.syncing : ops.importBtn}
            </button>
          </div>
          <textarea
            rows={4}
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            placeholder={`[{"commodity":"Soybean","state":"Maharashtra","district":"Nagpur","market":"Nagpur","arrivalDate":"2026-01-15","minPriceInr":4100,"maxPriceInr":4650,"modalPriceInr":4420}]`}
            className="w-full p-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5] font-mono-tabular text-[11px]"
          />
          <p className="text-[11px] text-[#607064]">{ops.importHint}</p>
        </form>
      </section>

      {/* Research Requests Log */}
      <section className="rounded-2xl border border-[#DCE2D7] bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E3E6DE] bg-[#FAF9F5] flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#18291E] flex items-center gap-1.5">
            <Search className="w-4 h-4 text-[#166534]" />
            <span>
              {ops.researchLogTitle} ({requests.length})
            </span>
          </h3>
          {syncData?.researchStats && (
            <span className="text-[11px] font-mono-tabular text-[#4E5D52]">
              {s.common.done}: {syncData.researchStats.completed} · {syncData.researchStats.failed}
            </span>
          )}
        </div>
        {requests.length === 0 ? (
          <p className="p-5 text-xs text-[#607064]">{ops.researchEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#F4F6F1] text-[#3B4C40]">
                <tr>
                  <th className="py-2 px-4 font-semibold border-b border-[#E3E6DE]">Ref</th>
                  <th className="py-2 px-4 font-semibold border-b border-[#E3E6DE]">Subject</th>
                  <th className="py-2 px-4 font-semibold border-b border-[#E3E6DE]">{s.common.district}</th>
                  <th className="py-2 px-4 font-semibold border-b border-[#E3E6DE]">Status</th>
                  <th className="py-2 px-4 font-semibold border-b border-[#E3E6DE]">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE8]">
                {requests.map((r) => (
                  <tr key={r.referenceCode}>
                    <td className="py-2 px-4 font-mono-tabular font-semibold">{r.referenceCode}</td>
                    <td className="py-2 px-4">{r.subject}</td>
                    <td className="py-2 px-4">
                      {r.district}, {r.state}
                    </td>
                    <td className="py-2 px-4 font-semibold capitalize">{r.status}</td>
                    <td className="py-2 px-4 font-mono-tabular text-[#607064]">
                      {new Date(r.createdAt).toLocaleString(locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Buyer Verification Management */}
      <section className="rounded-2xl border border-[#DCE2D7] bg-white p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#18291E] flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-[#166534]" />
          <span>{ops.buyersTitle}</span>
        </h3>

        <form onSubmit={handleAddBuyer} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder={ops.orgPlaceholder}
            className="min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          />
          <select
            value={buyerType}
            onChange={(e) => setBuyerType(e.target.value as BuyerProfile['buyerType'])}
            className="min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          >
            <option value="Processor">{s.buyers.typeProcessor}</option>
            <option value="Food Manufacturer">{s.buyers.typeManufacturer}</option>
            <option value="Exporter">{s.buyers.typeExporter}</option>
            <option value="Wholesaler">{s.buyers.typeWholesaler}</option>
            <option value="Bulk Buyer">{s.buyers.typeBulk}</option>
            <option value="FPO Federation">{s.buyers.typeFpo}</option>
          </select>
          <input
            type="text"
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            placeholder={s.common.stateUt}
            className="min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          />
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder={s.common.district}
            className="min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          />
          <input
            type="text"
            value={cropsText}
            onChange={(e) => setCropsText(e.target.value)}
            placeholder={ops.cropsPlaceholder}
            className="min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          />
          <input
            type="text"
            value={officialWebsite}
            onChange={(e) => setOfficialWebsite(e.target.value)}
            placeholder={ops.websitePlaceholder}
            className="min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          />
          <input
            type="text"
            value={enquiryContact}
            onChange={(e) => setEnquiryContact(e.target.value)}
            placeholder={ops.enquiryPlaceholder}
            className="min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          />
          <button
            type="submit"
            className="min-h-[38px] px-4 rounded-lg bg-[#166534] text-white font-semibold cursor-pointer hover:bg-[#14532D]"
          >
            {ops.addBuyerBtn}
          </button>
          <input
            type="text"
            value={procurementRequirements}
            onChange={(e) => setProcurementRequirements(e.target.value)}
            placeholder={ops.reqPlaceholder}
            className="sm:col-span-2 lg:col-span-4 min-h-[38px] px-3 rounded-lg border border-[#CED6C8] bg-[#FAF9F5]"
          />
        </form>

        {buyers.length === 0 ? (
          <p className="text-xs text-[#607064]">{ops.buyersEmpty}</p>
        ) : (
          <div className="divide-y divide-[#ECEFE8] text-xs">
            {buyers.map((b) => (
              <div key={b._docId} className="py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[#18291E]">
                    {b.companyName} · <span className="font-normal text-[#607064]">{b.buyerType}</span>
                  </p>
                  <p className="text-[#4E5D52]">
                    {b.district}, {b.state} · {b.cropsBought.join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBuyerVerification(b._docId, b.verificationStatus)}
                    className={`min-h-[30px] px-2.5 rounded-lg border font-semibold inline-flex items-center gap-1 cursor-pointer ${
                      b.verificationStatus === 'verified'
                        ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                        : 'bg-[#FAF9F5] border-[#CED6C8] text-[#4E5D52]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{b.verificationStatus === 'verified' ? ops.verifiedBtn : ops.approveBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBuyer(b._docId)}
                    aria-label={s.common.delete}
                    className="min-h-[30px] min-w-[30px] rounded-lg border border-[#FECACA] text-[#B91C1C] flex items-center justify-center hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Application Sync & Error Logs */}
      <section className="rounded-2xl border border-[#DCE2D7] bg-white p-5 space-y-2.5">
        <h3 className="text-sm font-bold text-[#18291E]">
          {ops.errorsTitle} ({syncData?.recentErrors.length ?? 0})
        </h3>
        {!syncData?.recentErrors?.length ? (
          <p className="text-xs text-[#607064]">{ops.noErrors}</p>
        ) : (
          <ul className="divide-y divide-[#ECEFE8] text-xs font-mono-tabular">
            {syncData.recentErrors.map((e) => (
              <li key={e.id} className="py-1.5 flex flex-wrap justify-between gap-2">
                <span className="text-[#B91C1C]">
                  [{e.module}] {e.message}
                </span>
                <span className="text-[#607064]">{new Date(e.timestamp).toLocaleTimeString(locale)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
