import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Check, Download, Lock, LogOut, ShieldCheck, Trash2, X } from 'lucide-react';
import {
  auth,
  fetchAdminDashboardData,
  logDatasetExportAudit,
  removeResearchInsightByAdmin,
  reviewRdAccessRequest,
  signInWithGoogleForAdmin,
  signOutAdmin,
  syncAdminUserRecord,
} from '../lib/firebase';
import type {
  AIProviderInfo,
  AuditLogDoc,
  FarmerRecordDoc,
  RdAccessRequestDoc,
  ResearchInsightDoc,
} from '../types/farmsetu';

interface AdminDashboardPanelProps {
  isOpen: boolean;
  onClose: () => void;
  providers: AIProviderInfo[];
  usageMetrics: Record<string, unknown> | null;
  onInsightsChanged: () => void;
}

export const AdminDashboardPanel: React.FC<AdminDashboardPanelProps> = ({
  isOpen,
  onClose,
  providers,
  usageMetrics,
  onInsightsChanged,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [farmerRecords, setFarmerRecords] = useState<FarmerRecordDoc[]>([]);
  const [researchInsights, setResearchInsights] = useState<ResearchInsightDoc[]>([]);
  const [rdRequests, setRdRequests] = useState<RdAccessRequestDoc[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDoc[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsub;
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const data = await fetchAdminDashboardData();
      setFarmerRecords(data.farmerRecords);
      setResearchInsights(data.researchInsights);
      setRdRequests(data.rdRequests);
      setAuditLogs(data.auditLogs);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authorization failed.';
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        setAuthError(
          `Signed-in account (${auth.currentUser?.email || 'unknown'}) does not hold FarmSetu Administrator permissions in Firestore rules.`
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      loadAdminData();
    }
  }, [isOpen, user]);

  const stats = useMemo(() => {
    const districtMap = new Map<string, number>();
    const cropMap = new Map<string, number>();
    const solutionMap = new Map<string, number>();
    const feedbackMap = new Map<string, number>();
    let consented = 0;

    for (const rec of farmerRecords) {
      districtMap.set(`${rec.district}, ${rec.state}`, (districtMap.get(`${rec.district}, ${rec.state}`) || 0) + 1);
      if (rec.crop) cropMap.set(rec.crop, (cropMap.get(rec.crop) || 0) + 1);
      if (rec.recommendedOption) {
        solutionMap.set(rec.recommendedOption, (solutionMap.get(rec.recommendedOption) || 0) + 1);
      }
      feedbackMap.set(rec.feedbackStatus, (feedbackMap.get(rec.feedbackStatus) || 0) + 1);
      if (rec.consentResearchSharing && !rec.consentWithdrawn) consented += 1;
    }

    return {
      totalConsultations: farmerRecords.length,
      consentedCount: consented,
      consentPct: farmerRecords.length ? Math.round((consented / farmerRecords.length) * 100) : 0,
      pendingRd: rdRequests.filter((r) => r.status === 'pending').length,
      topDistricts: Array.from(districtMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6),
      topCrops: Array.from(cropMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6),
      solutions: Array.from(solutionMap.entries()),
      feedbacks: Array.from(feedbackMap.entries()),
    };
  }, [farmerRecords, rdRequests]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      const signedIn = await signInWithGoogleForAdmin();
      await syncAdminUserRecord(signedIn);
      await loadAdminData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  };

  const handleReviewRd = async (requestId: string, decision: 'approved' | 'rejected') => {
    if (!user?.email) return;
    await reviewRdAccessRequest({
      requestId,
      decision,
      reviewerEmail: user.email,
    });
    await loadAdminData();
  };

  const handleRemoveInsight = async (insightId: string) => {
    if (!user?.email) return;
    await removeResearchInsightByAdmin(insightId, user.email);
    await loadAdminData();
    onInsightsChanged();
  };

  const handleExportCsv = async () => {
    if (!user?.email || researchInsights.length === 0) return;
    const headers = [
      'insightId',
      'district',
      'state',
      'crop',
      'category',
      'primaryIssue',
      'confidenceLevel',
      'recommendedSolution',
      'outcomeStatus',
    ];
    const rows = researchInsights.map((r) =>
      headers
        .map((h) => {
          const val = String((r as unknown as Record<string, unknown>)[h] ?? '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `farmsetu_anonymised_research_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    await logDatasetExportAudit(user.email, researchInsights.length);
    await loadAdminData();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm overflow-y-auto p-3 sm:p-6">
      <div className="max-w-6xl mx-auto bg-[#FAF9F5] border border-[#DCE2D7] rounded-2xl overflow-hidden">
        {/* Admin Top Header */}
        <div className="bg-white border-b border-[#DCE2D7] px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#166534]" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#18291E]">
                FarmSetu Administrator Governance Console
              </h2>
              <p className="text-xs text-[#4E5D52]">
                Role-based access protected via Firebase Authentication &amp; Firestore rules
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => signOutAdmin()}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#CED6C8] text-xs font-medium text-[#3B4C40] hover:bg-[#F2F4EF] flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Console"
              className="min-h-[38px] min-w-[38px] rounded-lg border border-[#CED6C8] flex items-center justify-center text-[#18291E] hover:bg-[#F2F4EF] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {!user ? (
            <div className="bg-white border border-[#DCE2D7] rounded-2xl p-8 max-w-md mx-auto text-center space-y-4">
              <Lock className="w-8 h-8 text-[#166534] mx-auto" />
              <h3 className="text-lg font-bold text-[#18291E]">Administrator Sign-In Required</h3>
              <p className="text-sm text-[#4E5D52]">
                Farmer consultations work without login. Only authorised FarmSetu administrators can inspect governance metrics, approve R&amp;D dataset requests, and view audit logs.
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                className="min-h-[44px] w-full px-5 py-2.5 rounded-xl bg-[#166534] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          ) : authError ? (
            <div className="bg-white border border-[#FECACA] rounded-2xl p-6 space-y-3">
              <p className="text-sm font-semibold text-[#991B1B]">Access Denied</p>
              <p className="text-xs text-[#7F1D1D]">{authError}</p>
            </div>
          ) : loading ? (
            <div className="py-12 text-center text-sm text-[#4E5D52]">Loading governance telemetry...</div>
          ) : (
            <div className="space-y-6">
              {/* Top KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#DCE2D7] rounded-xl p-4">
                  <p className="text-xs text-[#4E5D52]">Total Consultations (Layer A)</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E] mt-1">
                    {stats.totalConsultations}
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-xl p-4">
                  <p className="text-xs text-[#4E5D52]">R&amp;D Consent Rate</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#166534] mt-1">
                    {stats.consentPct}% ({stats.consentedCount})
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-xl p-4">
                  <p className="text-xs text-[#4E5D52]">Anonymised Dataset (Layer B)</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#18291E] mt-1">
                    {researchInsights.length}
                  </p>
                </div>
                <div className="bg-white border border-[#DCE2D7] rounded-xl p-4">
                  <p className="text-xs text-[#4E5D52]">Pending R&amp;D Requests</p>
                  <p className="text-2xl font-bold font-mono-tabular text-[#B45309] mt-1">
                    {stats.pendingRd}
                  </p>
                </div>
              </div>

              {/* District, Crop, Feedback & API Usage Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="bg-white border border-[#DCE2D7] rounded-xl p-4 space-y-3">
                  <h4 className="text-sm font-bold text-[#18291E]">Problems by District &amp; Crop</h4>
                  <div className="space-y-2 text-xs">
                    {stats.topDistricts.map(([d, count]) => (
                      <div key={d} className="flex justify-between border-b border-[#F2F4EF] pb-1">
                        <span>{d}</span>
                        <span className="font-mono-tabular font-semibold">{count}</span>
                      </div>
                    ))}
                    {stats.topDistricts.length === 0 && <p className="text-[#4E5D52]">No consultations yet.</p>}
                  </div>
                  <h5 className="text-xs font-semibold text-[#3B4C40] pt-2">Top Crops</h5>
                  <div className="space-y-1 text-xs">
                    {stats.topCrops.map(([c, count]) => (
                      <div key={c} className="flex justify-between">
                        <span className="truncate pr-2">{c}</span>
                        <span className="font-mono-tabular">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#DCE2D7] rounded-xl p-4 space-y-3">
                  <h4 className="text-sm font-bold text-[#18291E]">Solutions &amp; Farmer Feedback</h4>
                  <div className="space-y-1.5 text-xs">
                    {stats.solutions.map(([sol, count]) => (
                      <div key={sol} className="flex justify-between border-b border-[#F2F4EF] pb-1">
                        <span className="capitalize">{sol.replace('_', ' ')}</span>
                        <span className="font-mono-tabular font-semibold">{count}</span>
                      </div>
                    ))}
                  </div>
                  <h5 className="text-xs font-semibold text-[#3B4C40] pt-2">Outcome Feedback Distribution</h5>
                  <div className="space-y-1 text-xs">
                    {stats.feedbacks.map(([fb, count]) => (
                      <div key={fb} className="flex justify-between">
                        <span className="capitalize">{fb.replace('_', ' ')}</span>
                        <span className="font-mono-tabular">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#DCE2D7] rounded-xl p-4 space-y-3">
                  <h4 className="text-sm font-bold text-[#18291E]">AI Provider &amp; API Usage</h4>
                  {usageMetrics && (
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono-tabular bg-[#FAF9F5] p-3 rounded-lg border border-[#E3E6DE]">
                      <span>Total AI Calls: {String(usageMetrics.totalAiRequests ?? 0)}</span>
                      <span>Diagnoses: {String(usageMetrics.diagnoseCalls ?? 0)}</span>
                      <span>Reports: {String(usageMetrics.reportCalls ?? 0)}</span>
                      <span>Weather: {String(usageMetrics.weatherLookups ?? 0)}</span>
                    </div>
                  )}
                  <div className="space-y-1.5 text-xs">
                    {providers.map((p) => (
                      <div key={p.id} className="flex justify-between">
                        <span className="truncate pr-2">{p.name}</span>
                        <span className="font-semibold text-[#166534] shrink-0">{p.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* R&D Partner Requests */}
              <div className="bg-white border border-[#DCE2D7] rounded-xl p-4 sm:p-5 space-y-3">
                <h4 className="text-sm font-bold text-[#18291E]">R&amp;D Partner Access Requests</h4>
                {rdRequests.length === 0 ? (
                  <p className="text-xs text-[#4E5D52]">No R&amp;D requests submitted yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#DCE2D7] text-[#4E5D52]">
                          <th className="py-2 pr-3">Organisation</th>
                          <th className="py-2 pr-3">Contact</th>
                          <th className="py-2 pr-3">Regions &amp; Purpose</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEFE8]">
                        {rdRequests.map((req) => (
                          <tr key={req.requestId}>
                            <td className="py-2.5 pr-3 font-medium text-[#18291E]">
                              {req.organisationName}
                              <span className="block text-[11px] text-[#4E5D52]">{req.organisationType}</span>
                            </td>
                            <td className="py-2.5 pr-3">
                              {req.contactName}
                              <span className="block text-[11px] text-[#4E5D52]">{req.contactEmail}</span>
                            </td>
                            <td className="py-2.5 pr-3 max-w-xs">
                              <span className="font-medium">{req.targetRegions}:</span> {req.researchPurpose}
                            </td>
                            <td className="py-2.5 pr-3 font-semibold uppercase">{req.status}</td>
                            <td className="py-2.5">
                              {req.status === 'pending' && (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleReviewRd(req.requestId, 'approved')}
                                    className="px-2.5 py-1.5 rounded bg-[#166534] text-white font-medium hover:bg-[#14532D] flex items-center gap-1 cursor-pointer"
                                  >
                                    <Check className="w-3 h-3" /> Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleReviewRd(req.requestId, 'rejected')}
                                    className="px-2.5 py-1.5 rounded border border-[#FECACA] text-[#991B1B] font-medium hover:bg-[#FEF2F2] cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Research Dataset Curation & Export */}
              <div className="bg-white border border-[#DCE2D7] rounded-xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-sm font-bold text-[#18291E]">
                    Research Dataset Management (Layer B — PII-Free)
                  </h4>
                  <button
                    type="button"
                    disabled={researchInsights.length === 0}
                    onClick={handleExportCsv}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#166534] text-white text-xs font-medium hover:bg-[#14532D] disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Anonymised CSV (Logged)
                  </button>
                </div>

                {researchInsights.length === 0 ? (
                  <p className="text-xs text-[#4E5D52]">No anonymised records in Layer B yet.</p>
                ) : (
                  <div className="overflow-x-auto max-h-60">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#DCE2D7] text-[#4E5D52]">
                          <th className="py-2 pr-3">District</th>
                          <th className="py-2 pr-3">Crop</th>
                          <th className="py-2 pr-3">Issue</th>
                          <th className="py-2 pr-3">Outcome</th>
                          <th className="py-2">Curate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEFE8]">
                        {researchInsights.map((ins) => (
                          <tr key={ins.insightId}>
                            <td className="py-2 pr-3">
                              {ins.district}, {ins.state}
                            </td>
                            <td className="py-2 pr-3 font-medium">{ins.crop}</td>
                            <td className="py-2 pr-3">{ins.primaryIssue}</td>
                            <td className="py-2 pr-3 uppercase">{ins.outcomeStatus}</td>
                            <td className="py-2">
                              <button
                                type="button"
                                onClick={() => handleRemoveInsight(ins.insightId)}
                                className="text-[#991B1B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" /> Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Immutable Audit Log */}
              <div className="bg-white border border-[#DCE2D7] rounded-xl p-4 sm:p-5 space-y-3">
                <h4 className="text-sm font-bold text-[#18291E]">Research-Data &amp; Governance Audit Log</h4>
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-[#4E5D52]">No audit events recorded yet.</p>
                ) : (
                  <ul className="space-y-1.5 text-xs max-h-44 overflow-y-auto">
                    {auditLogs.map((log) => (
                      <li key={log.logId} className="flex flex-wrap justify-between gap-2 border-b border-[#F2F4EF] pb-1.5">
                        <span>
                          <strong className="font-mono-tabular text-[#166534]">{log.action}</strong> · {log.details}
                        </span>
                        <span className="text-[#4E5D52] font-mono-tabular">{log.actorEmail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
