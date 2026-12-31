import {ArrowRight, Eye, EyeOff, Focus, X} from 'lucide-react';
import {CAMERA_MOVEMENTS, getLightingProfile} from '../data/cameraLibrary';
import {LightingId} from '../types/camera';
import {SceneAnalysisResult} from '../types/vision';

interface SceneInsightsPanelProps {
  analysis: SceneAnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
  showBoxes: boolean;
  highlightedObjectIndex: number | null;
  onToggleBoxes: () => void;
  onHighlightObject: (index: number | null) => void;
  onApplyRecommendation: (movementId: string, lightingId: LightingId) => void;
  onRetry: () => void;
  onDismiss: () => void;
}

export function SceneInsightsPanel({
  analysis,
  isAnalyzing,
  error,
  showBoxes,
  highlightedObjectIndex,
  onToggleBoxes,
  onHighlightObject,
  onApplyRecommendation,
  onRetry,
  onDismiss,
}: SceneInsightsPanelProps) {
  if (!isAnalyzing && !error && !analysis) {
    return null;
  }

  if (isAnalyzing) {
    return (
      <section
        className="rounded-2xl border border-[#26262B] bg-[#141417] p-6"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#2E2E35] border-t-[#F5B700]" />
          <div>
            <h2 className="text-base font-semibold text-[#F5F5F7]">
              Reading scene & objects
            </h2>
            <p className="text-xs text-[#9A9AA3]">
              Inspecting subject placement, lighting direction, and composition opportunities.
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-[#1C1C21] animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E11D48]/40 bg-[#E11D48]/10 px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-[#FDA4AF]">
            Scene analysis unavailable
          </h2>
          <p className="mt-0.5 text-xs text-[#FECDD3]">{error}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[38px] rounded-lg bg-[#F5F5F7] px-3.5 text-xs font-semibold text-[#0A0A0B] hover:opacity-90 cursor-pointer"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#FECDD3] hover:bg-white/10 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </section>
    );
  }

  if (!analysis) return null;

  const lightingProfile = getLightingProfile(analysis.detectedLightingId);
  const matchedMove = CAMERA_MOVEMENTS.find(
    (m) => m.id === analysis.recommendedMovementId
  );

  return (
    <section
      className="space-y-6 rounded-2xl border border-[#26262B] bg-[#141417] p-5 sm:p-6"
      aria-label="Scene intelligence results"
    >
      {/* Top Scene Read Header */}
      <div className="flex flex-col gap-3 border-b border-[#222227] pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-[#9A9AA3]">
            {analysis.sceneCategory}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {lightingProfile.label}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono-num">{analysis.objects.length} objects recognized</span>
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#F5F5F7] sm:text-2xl">
            {analysis.sceneTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#D4D4DA]">
            {analysis.sceneSummary}
          </p>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#9A9AA3]">
            Lighting read: {analysis.lightingRead}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleBoxes}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              showBoxes
                ? 'border-[#F5B700]/60 bg-[#F5B700]/12 text-[#F5B700]'
                : 'border-[#2E2E35] bg-[#0A0A0B] text-[#9A9AA3] hover:text-[#F5F5F7]'
            }`}
          >
            {showBoxes ? (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide Boxes</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show Boxes</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
            aria-label="Clear scene analysis"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Actionable Suggestions */}
      <div>
        <h3 className="text-sm font-semibold text-[#F5F5F7]">
          How to take a stronger shot
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {analysis.suggestions.map((item, idx) => (
            <div
              key={`${item.area}-${idx}`}
              className="rounded-xl border border-[#222227] bg-[#0A0A0B] p-4"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#9A9AA3]">
                <span className="font-mono-num text-[#F5B700]">0{idx + 1}</span>
                <span>{item.area}</span>
              </div>
              <h4 className="mt-1.5 text-sm font-semibold text-[#F5F5F7]">
                {item.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#B4B4BE]">
                {item.tip}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Recognized Objects + Recommended iPhone Setup Split */}
      <div className="grid grid-cols-1 gap-6 border-t border-[#222227] pt-5 lg:grid-cols-12">
        {/* Recognized Objects */}
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#F5F5F7]">
              Recognized objects
            </h3>
            <span className="text-[11px] text-[#9A9AA3]">
              Hover or tap to highlight in frame
            </span>
          </div>
          {analysis.objects.length === 0 ? (
            <p className="mt-3 text-xs text-[#9A9AA3]">
              No distinct foreground objects isolated.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#222227] overflow-hidden rounded-xl border border-[#222227] bg-[#0A0A0B]">
              {analysis.objects.map((obj, idx) => {
                const active = highlightedObjectIndex === idx;
                return (
                  <li key={`${obj.label}-${idx}`}>
                    <button
                      type="button"
                      onMouseEnter={() => onHighlightObject(idx)}
                      onMouseLeave={() => onHighlightObject(null)}
                      onClick={() => onHighlightObject(active ? null : idx)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                        active ? 'bg-[#F5B700]/10' : 'hover:bg-[#141417]'
                      }`}
                    >
                      <Focus
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          active ? 'text-[#F5B700]' : 'text-[#5E5E68]'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-medium text-[#F5F5F7]">
                            {obj.label}
                          </span>
                          <span className="text-[11px] text-[#F5B700]">
                            {obj.role}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#9A9AA3]">{obj.detail}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recommended iPhone Settings & Movement */}
        <div className="space-y-4 lg:col-span-6">
          <h3 className="text-sm font-semibold text-[#F5F5F7]">
            Recommended iPhone settings
          </h3>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#222227] bg-[#222227]">
            <div className="bg-[#0A0A0B] px-3.5 py-3">
              <dt className="text-[11px] text-[#9A9AA3]">Lens</dt>
              <dd className="font-mono-num mt-0.5 text-xs font-medium text-[#F5F5F7]">
                {analysis.iphoneSettings.lens}
              </dd>
            </div>
            <div className="bg-[#0A0A0B] px-3.5 py-3">
              <dt className="text-[11px] text-[#9A9AA3]">Mode</dt>
              <dd className="font-mono-num mt-0.5 text-xs font-medium text-[#F5F5F7]">
                {analysis.iphoneSettings.mode}
              </dd>
            </div>
            <div className="bg-[#0A0A0B] px-3.5 py-3">
              <dt className="text-[11px] text-[#9A9AA3]">Exposure</dt>
              <dd className="font-mono-num mt-0.5 text-xs font-medium text-[#F5B700]">
                {analysis.iphoneSettings.evAdjustment}
              </dd>
            </div>
            <div className="bg-[#0A0A0B] px-3.5 py-3">
              <dt className="text-[11px] text-[#9A9AA3]">Lock Focus On</dt>
              <dd className="mt-0.5 text-xs font-medium text-[#F5F5F7]">
                {analysis.iphoneSettings.focusPoint}
              </dd>
            </div>
            <div className="col-span-2 bg-[#0A0A0B] px-3.5 py-3">
              <dt className="text-[11px] text-[#9A9AA3]">White Balance & Style</dt>
              <dd className="mt-0.5 text-xs font-medium text-[#D4D4DA]">
                {analysis.iphoneSettings.whiteBalanceTip}
              </dd>
            </div>
          </dl>

          {matchedMove && (
            <div className="flex flex-col gap-3 rounded-xl border border-[#F5B700]/35 bg-[#0A0A0B] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-[#9A9AA3]">Matched movement</p>
                <p className="mt-0.5 text-sm font-semibold text-[#F5F5F7]">
                  {matchedMove.name}
                </p>
                <p className="mt-0.5 text-xs text-[#9A9AA3]">
                  {analysis.movementReason}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onApplyRecommendation(
                    matchedMove.id,
                    analysis.detectedLightingId
                  )
                }
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#F5B700] px-4 text-xs font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                <span>Apply Move</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
