import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { AdPlacementConfig, AdPlacementId } from '../types/mealPlan';

interface SponsoredAdSlotProps {
  placement: AdPlacementConfig;
  compact?: boolean;
  onImpression: (placementId: AdPlacementId) => void;
  onAdClick: (placementId: AdPlacementId) => void;
}

export function SponsoredAdSlot({
  placement,
  compact = false,
  onImpression,
  onAdClick,
}: SponsoredAdSlotProps) {
  const loggedRef = useRef(false);

  useEffect(() => {
    if (!placement.enabled) return;
    if (!loggedRef.current) {
      loggedRef.current = true;
      onImpression(placement.id);
    }
  }, [placement.enabled, placement.id, onImpression]);

  if (!placement.enabled) return null;

  if (compact) {
    return (
      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3">
        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
          <span>Sponsored · {placement.sponsorName}</span>
          <span className="font-mono tabular-nums text-neutral-400">
            +${placement.cpcUsd.toFixed(2)}/click
          </span>
        </div>

        <p className="mt-1 text-xs font-semibold text-neutral-900 leading-snug">
          {placement.headline}
        </p>
        <p className="mt-0.5 text-[11px] text-neutral-600 leading-relaxed">
          {placement.description}
        </p>

        <button
          type="button"
          onClick={() => onAdClick(placement.id)}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#15803D] hover:text-[#166534] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded"
        >
          <span>{placement.ctaLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <span>Sponsored Partner</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-neutral-700">{placement.sponsorName}</span>
        </div>
        <h3 className="font-display text-sm font-semibold text-neutral-900">
          {placement.headline}
        </h3>
        <p className="text-xs text-neutral-600 max-w-2xl">
          {placement.description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onAdClick(placement.id)}
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-neutral-900 bg-neutral-100 hover:bg-neutral-200/80 border border-neutral-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
      >
        <span>{placement.ctaLabel}</span>
        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
