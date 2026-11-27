import { DollarSign, MousePointerClick, RotateCcw, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdPlacementId, AdRevenueState } from '../types/mealPlan';
import { SponsoredAdSlot } from './SponsoredAdSlot';

interface AdRevenueViewProps {
  adState: AdRevenueState;
  onTogglePlacement: (id: AdPlacementId) => void;
  onUpdatePlacementRates: (id: AdPlacementId, rpmUsd: number, cpcUsd: number) => void;
  onSimulateTrafficBurst: (impressionsToAdd: number) => void;
  onAdClick: (id: AdPlacementId) => void;
  onImpression: (id: AdPlacementId) => void;
  onResetAdMetrics: () => void;
}

export function AdRevenueView({
  adState,
  onTogglePlacement,
  onUpdatePlacementRates,
  onSimulateTrafficBurst,
  onAdClick,
  onImpression,
  onResetAdMetrics,
}: AdRevenueViewProps) {
  const [monthlyVisitsEstimate, setMonthlyVisitsEstimate] = useState(25000);
  const [payoutRequested, setPayoutRequested] = useState(false);

  const placementList = useMemo(
    () => Object.values(adState.placements),
    [adState.placements]
  );

  const totals = useMemo(() => {
    let impressions = 0;
    let clicks = 0;
    let estimatedEarnings = 0;

    for (const p of placementList) {
      impressions += p.impressions;
      clicks += p.clicks;
      estimatedEarnings += (p.impressions / 1000) * p.rpmUsd + p.clicks * p.cpcUsd;
    }

    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const effectiveRpm = impressions > 0 ? (estimatedEarnings / impressions) * 1000 : 0;

    return { impressions, clicks, ctr, estimatedEarnings, effectiveRpm };
  }, [placementList]);

  const projectedMonthlyUsd = useMemo(() => {
    const activePlacements = placementList.filter((p) => p.enabled);
    if (activePlacements.length === 0) return 0;

    // Assume average 2.2% blended CTR across active native culinary ad slots
    const avgCtr = 0.022;
    return activePlacements.reduce((sum, p) => {
      const impEarnings = (monthlyVisitsEstimate / 1000) * p.rpmUsd;
      const clickEarnings = monthlyVisitsEstimate * avgCtr * p.cpcUsd;
      return sum + impEarnings + clickEarnings;
    }, 0);
  }, [placementList, monthlyVisitsEstimate]);

  const payoutProgress = Math.min(
    100,
    (adState.totalEarnedUsd / adState.payoutThresholdUsd) * 100
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900">
            Ad Revenue &amp; Placements
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage native sponsored placements across Mise, adjust RPM/CPC rates, and track live earnings from impressions and clicks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSimulateTrafficBurst(1000)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-neutral-900 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
            <span>Record +1,000 Views</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPayoutRequested(false);
              onResetAdMetrics();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-neutral-600 hover:text-neutral-900 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Stats</span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="text-xs text-neutral-500">Total Earnings</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-neutral-900 tabular-nums">
            ${adState.totalEarnedUsd.toFixed(2)}
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-neutral-500 font-mono tabular-nums">
              <span>Payout threshold</span>
              <span>${adState.payoutThresholdUsd.toFixed(0)}</span>
            </div>
            <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#15803D] transition-all"
                style={{ width: `${payoutProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="text-xs text-neutral-500">Ad Impressions</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-neutral-900 tabular-nums">
            {totals.impressions.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-neutral-500 font-mono tabular-nums">
            Effective RPM: ${totals.effectiveRpm.toFixed(2)}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="text-xs text-neutral-500">Sponsored Clicks</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-neutral-900 tabular-nums">
            {totals.clicks.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-neutral-500 font-mono tabular-nums">
            Blended CTR: {totals.ctr.toFixed(2)}%
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs text-neutral-500">Payout Status</div>
            <div className="mt-1 font-display text-lg font-semibold text-neutral-900">
              {adState.totalEarnedUsd >= adState.payoutThresholdUsd
                ? 'Ready for Payout'
                : `$${(adState.payoutThresholdUsd - adState.totalEarnedUsd).toFixed(2)} to threshold`}
            </div>
          </div>

          <button
            type="button"
            disabled={
              adState.totalEarnedUsd < adState.payoutThresholdUsd || payoutRequested
            }
            onClick={() => setPayoutRequested(true)}
            className="mt-3 w-full py-1.5 px-3 text-xs font-medium rounded-lg transition-colors bg-[#15803D] text-white hover:bg-[#166534] disabled:bg-neutral-100 disabled:text-neutral-400"
          >
            {payoutRequested ? 'Payout Scheduled' : 'Request Payout'}
          </button>
        </div>
      </div>

      {/* Placement Controls & Monthly Earnings Estimator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Placement Table */}
        <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900">
                Active Ad Placements
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Toggle native partner slots and configure per-1,000 view (RPM) and per-click (CPC) rates.
              </p>
            </div>
          </div>

          <div className="divide-y divide-neutral-200">
            {placementList.map((placement) => {
              const slotRevenue =
                (placement.impressions / 1000) * placement.rpmUsd +
                placement.clicks * placement.cpcUsd;

              return (
                <div key={placement.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-sm font-semibold text-neutral-900">
                          {placement.name}
                        </h3>
                        <span className="text-xs text-neutral-500">
                          {placement.enabled ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {placement.locationLabel} · Sponsor: {placement.sponsorName}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-sm font-semibold text-neutral-900">
                          ${slotRevenue.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-neutral-500">
                          {placement.impressions.toLocaleString()} views · {placement.clicks} clicks
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={placement.enabled}
                        onClick={() => onTogglePlacement(placement.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                          placement.enabled ? 'bg-[#15803D]' : 'bg-neutral-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                            placement.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <label className="block">
                      <span className="text-[11px] font-medium text-neutral-600">
                        RPM ($ per 1,000 views)
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={placement.rpmUsd}
                        onChange={(e) =>
                          onUpdatePlacementRates(
                            placement.id,
                            Math.max(0, Number(e.target.value) || 0),
                            placement.cpcUsd
                          )
                        }
                        className="mt-1 w-full px-2.5 py-1.5 font-mono text-xs bg-neutral-50 border border-neutral-200 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#15803D]"
                      />
                    </label>

                    <label className="block">
                      <span className="text-[11px] font-medium text-neutral-600">
                        CPC ($ per ad click)
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={0.05}
                        value={placement.cpcUsd}
                        onChange={(e) =>
                          onUpdatePlacementRates(
                            placement.id,
                            placement.rpmUsd,
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="mt-1 w-full px-2.5 py-1.5 font-mono text-xs bg-neutral-50 border border-neutral-200 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#15803D]"
                      />
                    </label>

                    <div className="flex items-end">
                      <button
                        type="button"
                        disabled={!placement.enabled}
                        onClick={() => onAdClick(placement.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-medium text-neutral-800 bg-neutral-100 hover:bg-neutral-200/80 disabled:opacity-50 rounded-md transition-colors"
                      >
                        <MousePointerClick className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Test Click (+${placement.cpcUsd.toFixed(2)})</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Revenue Projector + Live Ad Preview */}
        <div className="space-y-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-neutral-900">
                Monthly Earnings Estimator
              </h2>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-600">Monthly Planner Visitors</span>
                <span className="font-mono font-semibold text-neutral-900 tabular-nums">
                  {monthlyVisitsEstimate.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={250000}
                step={1000}
                value={monthlyVisitsEstimate}
                onChange={(e) => setMonthlyVisitsEstimate(Number(e.target.value))}
                className="mt-2 w-full accent-[#15803D]"
              />
              <div className="flex justify-between text-[11px] text-neutral-400 font-mono tabular-nums">
                <span>1k</span>
                <span>125k</span>
                <span>250k</span>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 flex items-baseline justify-between">
              <span className="text-xs text-neutral-600">Projected Monthly</span>
              <span className="font-mono text-xl font-semibold text-[#15803D] tabular-nums">
                ${projectedMonthlyUsd.toFixed(2)}
              </span>
            </div>
            <div className="flex items-baseline justify-between text-xs text-neutral-500">
              <span>Projected Annual</span>
              <span className="font-mono font-medium text-neutral-800 tabular-nums">
                ${(projectedMonthlyUsd * 12).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          {/* Live Ad Unit Preview */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-neutral-500 px-1">
              Live Placement Preview (Click to Earn)
            </div>
            <SponsoredAdSlot
              placement={adState.placements.grocery_rail}
              compact
              onImpression={onImpression}
              onAdClick={onAdClick}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
