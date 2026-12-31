import {Bookmark, BookmarkCheck, Camera, X} from 'lucide-react';
import {getLightingProfile, getSeasonProfile} from '../data/cameraLibrary';
import {CameraMovement, LightingId, SeasonId} from '../types/camera';
import {MotionDiagram} from './MotionDiagram';

interface MovementDetailSheetProps {
  movement: CameraMovement;
  season: SeasonId;
  lighting: LightingId;
  isSaved: boolean;
  onClose: () => void;
  onPractice: (movement: CameraMovement) => void;
  onToggleSave: (movement: CameraMovement) => void;
}

export function MovementDetailSheet({
  movement,
  season,
  lighting,
  isSaved,
  onClose,
  onPractice,
  onToggleSave,
}: MovementDetailSheetProps) {
  const seasonProfile = getSeasonProfile(season);
  const lightingProfile = getLightingProfile(lighting);

  const specRows = [
    {label: 'Lens', value: movement.settings.lens},
    {label: 'Format', value: `${movement.settings.format} · ${movement.settings.fps}`},
    {label: 'Exposure', value: movement.settings.evOffset},
    {label: 'Mode', value: movement.settings.mode},
    {label: 'Focus', value: movement.settings.focusLock},
    {label: 'Style', value: movement.settings.style},
    {label: 'White Balance', value: movement.settings.whiteBalance},
    {label: 'Duration', value: `${movement.durationSec}s · ${movement.pace}`},
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movement-sheet-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#26262B] bg-[#111114] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag affordance */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-[#32323A] sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#222227] px-6 py-5">
          <div>
            <p className="text-xs text-[#9A9AA3]">
              {movement.category}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {movement.difficulty}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {seasonProfile.label} / {lightingProfile.shortLabel}
            </p>
            <h2 id="movement-sheet-title" className="mt-1 text-2xl font-semibold tracking-tight text-[#F5F5F7]">
              {movement.name}
            </h2>
            <p className="mt-1 text-sm text-[#9A9AA3]">{movement.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#9A9AA3] transition-colors hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
            aria-label="Close movement guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Interactive animated path preview */}
          <div className="rounded-xl border border-[#26262B] bg-[#0A0A0B] p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-[#9A9AA3]">
              <span>Movement Path Preview</span>
              <span className="font-mono-num text-[#F5B700]">{movement.durationSec}s take</span>
            </div>
            <MotionDiagram movement={movement} active />
            <p className="mt-3 text-sm leading-relaxed text-[#D4D4DA]">{movement.description}</p>
          </div>

          {/* Exact iPhone Camera Settings */}
          <div>
            <h3 className="text-sm font-semibold text-[#F5F5F7]">iPhone Camera Setup</h3>
            <div className="mt-3 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#26262B] bg-[#26262B] sm:grid-cols-2">
              {specRows.map((row) => (
                <div key={row.label} className="bg-[#141417] px-4 py-3">
                  <div className="text-[11px] text-[#9A9AA3]">{row.label}</div>
                  <div className="font-mono-num mt-0.5 text-xs font-medium text-[#F5F5F7]">
                    {row.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Why it works & Grip */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Why it fits this light</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#9A9AA3]">{movement.whyItWorks}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Handheld grip</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#9A9AA3]">{movement.gripTechnique}</p>
            </div>
          </div>

          {/* Execution steps */}
          <div>
            <h3 className="text-sm font-semibold text-[#F5F5F7]">Step-by-step execution</h3>
            <ol className="mt-3 space-y-2.5">
              {movement.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#D4D4DA]">
                  <span className="font-mono-num mt-0.5 text-xs font-semibold text-[#F5B700]">
                    0{idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Common Mistake & Best Subjects */}
          <div className="grid grid-cols-1 gap-5 border-t border-[#222227] pt-5 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Watch out for</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E6A28B]">
                {movement.commonMistake}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">Ideal subjects</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#9A9AA3]">
                {movement.bestSubjects.join(' · ')}
              </p>
            </div>
          </div>
        </div>

        {/* Sticky bottom actions */}
        <div className="flex items-center gap-3 border-t border-[#222227] bg-[#111114] px-6 py-4 pb-safe">
          <button
            type="button"
            onClick={() => onToggleSave(movement)}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSaved
                ? 'border-[#F5B700]/50 bg-[#F5B700]/10 text-[#F5B700]'
                : 'border-[#2E2E35] bg-[#141417] text-[#F5F5F7] hover:border-[#44444D]'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                <span>Save Shot</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => onPractice(movement)}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#F5B700] px-5 text-sm font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Practice in Viewfinder</span>
          </button>
        </div>
      </div>
    </div>
  );
}
