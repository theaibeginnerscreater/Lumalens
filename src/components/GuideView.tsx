import {ArrowRight, Bookmark, BookmarkCheck, Camera, ChevronRight} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  getHeroBackdrop,
  getLightingProfile,
  getRecommendedMovements,
  getSeasonProfile,
  LIGHTING_CONDITIONS,
  SEASONS,
} from '../data/cameraLibrary';
import {CameraMovement, LightingId, SeasonId} from '../types/camera';
import {MotionDiagram} from './MotionDiagram';

interface GuideViewProps {
  season: SeasonId;
  lighting: LightingId;
  onSeasonChange: (season: SeasonId) => void;
  onLightingChange: (lighting: LightingId) => void;
  onSelectMovement: (movement: CameraMovement) => void;
  onLaunchViewfinder: (movement: CameraMovement) => void;
  savedMovementIds: Set<string>;
  onToggleSave: (movement: CameraMovement) => void;
}

export function GuideView({
  season,
  lighting,
  onSeasonChange,
  onLightingChange,
  onSelectMovement,
  onLaunchViewfinder,
  savedMovementIds,
  onToggleSave,
}: GuideViewProps) {
  const [showAllMovements, setShowAllMovements] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const seasonProfile = getSeasonProfile(season);
  const lightingProfile = getLightingProfile(lighting);
  const heroImage = getHeroBackdrop(season, lighting);

  const {recommended, others} = useMemo(
    () => getRecommendedMovements(season, lighting),
    [season, lighting]
  );

  const leadMovement = recommended[0];

  return (
    <div className="space-y-8 pb-6">
      {/* Season & Lighting Control Toolbar */}
      <section aria-label="Scene conditions" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-balance text-2xl font-semibold tracking-tight text-[#F5F5F7] sm:text-3xl">
              Camera movement by season and light
            </h1>
            <p className="mt-1 text-sm text-[#9A9AA3]">
              Choose your current conditions to get exact iPhone settings and handheld motion paths.
            </p>
          </div>

          {/* Season segmented control */}
          <div
            className="grid grid-cols-4 gap-1 rounded-xl border border-[#26262B] bg-[#141417] p-1 sm:inline-flex"
            role="tablist"
            aria-label="Season selector"
          >
            {SEASONS.map((item) => {
              const active = item.id === season;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onSeasonChange(item.id);
                    setHeroImgError(false);
                  }}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#F5F5F7] text-[#0A0A0B]'
                      : 'text-[#9A9AA3] hover:text-[#F5F5F7]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lighting condition horizontal selector */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {LIGHTING_CONDITIONS.map((item) => {
            const active = item.id === lighting;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onLightingChange(item.id);
                  setHeroImgError(false);
                }}
                className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#F5B700] bg-[#F5B700]/12 text-[#F5B700]'
                    : 'border-[#26262B] bg-[#141417] text-[#9A9AA3] hover:border-[#3A3A42] hover:text-[#F5F5F7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Hero Split Frame (Single dominant visual anchor) */}
      <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        <div className="relative min-h-[270px] overflow-hidden rounded-2xl border border-[#26262B] bg-[#141417] sm:min-h-[340px] lg:col-span-7">
          {!heroImgError ? (
            <img
              src={heroImage}
              alt={`${seasonProfile.label} ${lightingProfile.label} cinematography reference frame`}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C1C21] via-[#141417] to-[#0A0A0B] p-8 text-center">
              <span className="font-display text-lg text-[#9A9AA3]">
                {seasonProfile.label} · {lightingProfile.label}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B]/92 via-[#0A0A0B]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <p className="text-xs text-[#E4E4EA]">
              {seasonProfile.label} ({seasonProfile.monthsNorth})
              <span className="mx-2 text-[#9A9AA3]" aria-hidden="true">·</span>
              {lightingProfile.label}
              <span className="mx-2 text-[#9A9AA3]" aria-hidden="true">·</span>
              <span className="font-mono-num">{lightingProfile.kelvin}</span>
            </p>
            <h2 className="mt-1.5 text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Best move: {leadMovement.name}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#D4D4DA]">
              {lightingProfile.iphoneTrick}
            </p>
          </div>
        </div>

        {/* Right Optical Brief Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#26262B] bg-[#141417] p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#9A9AA3]">Top paired setup</p>
                <h3 className="mt-1 text-xl font-semibold text-[#F5F5F7]">
                  {leadMovement.name}
                </h3>
                <p className="mt-1 text-xs text-[#9A9AA3]">{leadMovement.pace}</p>
              </div>
              <MotionDiagram movement={leadMovement} active compact />
            </div>

            <div className="grid grid-cols-2 gap-3 border-y border-[#222227] py-4">
              <div>
                <div className="text-[11px] text-[#9A9AA3]">Lens</div>
                <div className="font-mono-num mt-0.5 text-sm font-medium text-[#F5F5F7]">
                  {leadMovement.settings.lens}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9A9AA3]">Exposure</div>
                <div className="font-mono-num mt-0.5 text-sm font-medium text-[#F5B700]">
                  {leadMovement.settings.evOffset}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9A9AA3]">Frame Rate</div>
                <div className="font-mono-num mt-0.5 text-sm font-medium text-[#F5F5F7]">
                  {leadMovement.settings.fps}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9A9AA3]">Sun Angle</div>
                <div className="font-mono-num mt-0.5 text-sm font-medium text-[#F5F5F7]">
                  {seasonProfile.sunAngle}
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#B4B4BE]">
              {seasonProfile.directorTip}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onLaunchViewfinder(leadMovement)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#F5B700] px-4 text-sm font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Practice Move</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMovement(leadMovement)}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#2E2E35] bg-[#1C1C21] px-4 text-sm font-medium text-[#F5F5F7] transition-colors hover:border-[#44444D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Full Guide</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Light Profile Summary Strip (Full-width row below hero split) */}
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#26262B] bg-[#26262B] sm:grid-cols-4">
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Color Temp</div>
          <div className="font-mono-num mt-1 text-sm font-medium text-[#F5F5F7]">
            {lightingProfile.kelvin}
          </div>
        </div>
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Base Exposure</div>
          <div className="font-mono-num mt-1 text-sm font-medium text-[#F5B700]">
            {lightingProfile.evDefault}
          </div>
        </div>
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Contrast Character</div>
          <div className="mt-1 text-sm font-medium text-[#F5F5F7] truncate">
            {lightingProfile.contrast.split('·')[0].trim()}
          </div>
        </div>
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Recommended Lens</div>
          <div className="font-mono-num mt-1 text-sm font-medium text-[#F5F5F7] truncate">
            {lightingProfile.preferredLenses[0]}
          </div>
        </div>
      </section>

      {/* Recommended Movements Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">
              Matched movements for {seasonProfile.label.toLowerCase()} {lightingProfile.label.toLowerCase()}
            </h2>
            <p className="mt-0.5 text-sm text-[#9A9AA3]">
              Tap any movement for exact iPhone lock tips, grip technique, and pacing guide.
            </p>
          </div>
          <span className="font-mono-num hidden text-xs text-[#9A9AA3] sm:inline">
            {recommended.length} curated
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommended.map((movement) => {
            const saved = savedMovementIds.has(movement.id);
            return (
              <article
                key={movement.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#26262B] bg-[#141417] p-5 transition-colors hover:border-[#3A3A42]"
              >
                <button
                  type="button"
                  onClick={() => onSelectMovement(movement)}
                  className="w-full text-left cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#9A9AA3]">
                        {movement.category}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {movement.difficulty}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold text-[#F5F5F7] group-hover:text-[#F5B700] transition-colors">
                        {movement.name}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#9A9AA3]">
                        {movement.subtitle}
                      </p>
                    </div>
                    <MotionDiagram movement={movement} compact />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#222227] pt-3 font-mono-num text-xs text-[#B4B4BE]">
                    <span>{movement.settings.lens}</span>
                    <span className="text-[#52525B]" aria-hidden="true">/</span>
                    <span>{movement.settings.evOffset}</span>
                    <span className="text-[#52525B]" aria-hidden="true">/</span>
                    <span>{movement.durationSec}s</span>
                  </div>
                </button>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onLaunchViewfinder(movement)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1C1C21] px-3 py-1.5 text-xs font-medium text-[#F5F5F7] transition-colors hover:bg-[#26262D] whitespace-nowrap cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />
                    <span>Open in Viewfinder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(movement)}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#9A9AA3] transition-colors hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
                    aria-label={saved ? `Remove ${movement.name} from shot list` : `Save ${movement.name} to shot list`}
                  >
                    {saved ? (
                      <BookmarkCheck className="h-4 w-4 text-[#F5B700]" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Expandable Remaining Movements */}
      {others.length > 0 && (
        <section className="space-y-4 border-t border-[#222227] pt-6">
          <button
            type="button"
            onClick={() => setShowAllMovements((prev) => !prev)}
            className="flex min-h-[44px] w-full items-center justify-between text-left cursor-pointer"
          >
            <div>
              <h2 className="text-lg font-semibold text-[#F5F5F7]">
                More camera movements ({others.length})
              </h2>
              <p className="text-sm text-[#9A9AA3]">
                Explore every technique outside this lighting pairing.
              </p>
            </div>
            <ChevronRight
              className={`h-5 w-5 text-[#9A9AA3] transition-transform ${
                showAllMovements ? 'rotate-90' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {showAllMovements && (
            <div className="divide-y divide-[#222227] overflow-hidden rounded-2xl border border-[#26262B] bg-[#141417]">
              {others.map((movement) => (
                <button
                  key={movement.id}
                  type="button"
                  onClick={() => onSelectMovement(movement)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[#1C1C21] cursor-pointer"
                >
                  <MotionDiagram movement={movement} compact />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-[#F5F5F7] truncate">
                      {movement.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-[#9A9AA3] truncate">{movement.subtitle}</p>
                    <p className="mt-1 font-mono-num text-xs text-[#7E7E88]">
                      {movement.settings.lens} · {movement.durationSec}s · {movement.difficulty}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#666670]" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
