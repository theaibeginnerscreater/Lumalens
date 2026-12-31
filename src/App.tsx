import {BookmarkCheck, Camera, Compass, FolderHeart, Sun} from 'lucide-react';
import {useMemo, useState} from 'react';
import {GuideView} from './components/GuideView';
import {LibraryView} from './components/LibraryView';
import {LumaLensLogo} from './components/LumaLensLogo';
import {MovementDetailSheet} from './components/MovementDetailSheet';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ShotListView} from './components/ShotListView';
import {SunClockView} from './components/SunClockView';
import {ViewfinderView} from './components/ViewfinderView';
import {
  CAMERA_MOVEMENTS,
  detectCurrentSeason,
  getRecommendedMovements,
} from './data/cameraLibrary';
import {useLocalStorage} from './hooks/useLocalStorage';
import {saveLocalMedia} from './services/localLibrary';
import {
  AppTab,
  CameraMovement,
  LightingId,
  SeasonId,
  ShotListItem,
} from './types/camera';

const NAV_ITEMS: {id: AppTab; label: string; icon: typeof Compass}[] = [
  {id: 'guide', label: 'Guide', icon: Compass},
  {id: 'viewfinder', label: 'Viewfinder', icon: Camera},
  {id: 'sun-clock', label: 'Sun Clock', icon: Sun},
  {id: 'shot-list', label: 'Shot List', icon: BookmarkCheck},
  {id: 'library', label: 'Library', icon: FolderHeart},
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('guide');
  const [season, setSeason] = useLocalStorage<SeasonId>(
    'lumalens_season',
    detectCurrentSeason()
  );
  const [lighting, setLighting] = useLocalStorage<LightingId>(
    'lumalens_lighting',
    'golden-hour'
  );
  const [shots, setShots] = useLocalStorage<ShotListItem[]>('lumalens_shots', []);
  const [completedChecklistIds, setCompletedChecklistIds] = useLocalStorage<string[]>(
    'lumalens_checklist',
    []
  );

  const [detailMovement, setDetailMovement] = useState<CameraMovement | null>(null);
  const [viewfinderMovementId, setViewfinderMovementId] = useState<string>(() => {
    const {recommended} = getRecommendedMovements(detectCurrentSeason(), 'golden-hour');
    return recommended[0]?.id ?? CAMERA_MOVEMENTS[0].id;
  });

  const savedMovementIds = useMemo(
    () => new Set(shots.map((shot) => shot.movementId)),
    [shots]
  );

  const activeViewfinderMovement = useMemo(
    () =>
      CAMERA_MOVEMENTS.find((m) => m.id === viewfinderMovementId) ??
      CAMERA_MOVEMENTS[0],
    [viewfinderMovementId]
  );

  const handleToggleSave = (movement: CameraMovement) => {
    setShots((prev) => {
      const exists = prev.find((item) => item.movementId === movement.id);
      if (exists) {
        return prev.filter((item) => item.movementId !== movement.id);
      }
      const next: ShotListItem = {
        id: `${movement.id}-${Date.now()}`,
        movementId: movement.id,
        movementName: movement.name,
        season,
        lighting,
        lens: movement.settings.lens,
        format: `${movement.settings.format} ${movement.settings.fps}`,
        location: '',
        note: '',
        completed: false,
        createdAt: Date.now(),
      };
      return [next, ...prev];
    });
  };

  const handleLaunchViewfinder = (movement: CameraMovement) => {
    setViewfinderMovementId(movement.id);
    setDetailMovement(null);
    setActiveTab('viewfinder');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleApplyConditionsFromSunClock = (
    nextSeason: SeasonId,
    nextLighting: LightingId
  ) => {
    setSeason(nextSeason);
    setLighting(nextLighting);
    setActiveTab('guide');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleToggleShotDone = (id: string) => {
    setShots((prev) =>
      prev.map((shot) =>
        shot.id === id ? {...shot, completed: !shot.completed} : shot
      )
    );
  };

  const handleDeleteShot = (id: string) => {
    setShots((prev) => prev.filter((shot) => shot.id !== id));
  };

  const handleUpdateShotNote = (id: string, note: string, location: string) => {
    setShots((prev) =>
      prev.map((shot) => (shot.id === id ? {...shot, note, location} : shot))
    );
  };

  const handleAddCustomShot = (
    payload: Omit<ShotListItem, 'id' | 'createdAt' | 'completed'>
  ) => {
    const newShot: ShotListItem = {
      ...payload,
      id: `custom-${Date.now()}`,
      completed: false,
      createdAt: Date.now(),
    };
    setShots((prev) => [newShot, ...prev]);
  };

  const handleToggleChecklist = (id: string) => {
    setCompletedChecklistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePracticeShot = (shot: ShotListItem) => {
    setSeason(shot.season);
    setLighting(shot.lighting);
    setViewfinderMovementId(shot.movementId);
    setActiveTab('viewfinder');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSaveFrameToLibrary = async (blob: Blob, filename: string) => {
    await saveLocalMedia({
      id: `capture-${Date.now()}`,
      name: filename,
      mimeType: blob.type || 'image/jpeg',
      size: blob.size,
      blob,
      createdAt: Date.now(),
      note: '',
      season,
      lighting,
      movementName: activeViewfinderMovement.name,
    });
  };

  const handleRestoreFromBackup = (
    restoredShots: ShotListItem[],
    restoredChecklist: string[]
  ) => {
    setShots(restoredShots);
    setCompletedChecklistIds(restoredChecklist);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F5F5F7]">
      {/* Top Bar Contract: Brand logo wordmark — 5 nav links — 1 primary action */}
      <header className="sticky top-0 z-30 border-b border-[#1E1E24] bg-[#0A0A0B]/92 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className="whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="LumaLens home"
          >
            <LumaLensLogo size={28} showWordmark />
          </button>

          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#F5F5F7]'
                      : 'text-[#9A9AA3] hover:text-[#F5F5F7]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#F5B700]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setActiveTab('viewfinder')}
              className="hidden min-h-[38px] items-center gap-1.5 rounded-lg bg-[#F5B700] px-3.5 text-xs font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 md:inline-flex cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Camera</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 md:pb-12 md:pt-8">
        {activeTab === 'guide' && (
          <GuideView
            season={season}
            lighting={lighting}
            onSeasonChange={setSeason}
            onLightingChange={setLighting}
            onSelectMovement={setDetailMovement}
            onLaunchViewfinder={handleLaunchViewfinder}
            savedMovementIds={savedMovementIds}
            onToggleSave={handleToggleSave}
          />
        )}

        {activeTab === 'viewfinder' && (
          <ViewfinderView
            season={season}
            lighting={lighting}
            activeMovement={activeViewfinderMovement}
            onMovementChange={(m) => setViewfinderMovementId(m.id)}
            onLightingChange={setLighting}
            isSaved={savedMovementIds.has(activeViewfinderMovement.id)}
            onToggleSave={handleToggleSave}
            onSaveFrameToLibrary={handleSaveFrameToLibrary}
          />
        )}

        {activeTab === 'sun-clock' && (
          <SunClockView onApplyConditions={handleApplyConditionsFromSunClock} />
        )}

        {activeTab === 'shot-list' && (
          <ShotListView
            shots={shots}
            completedChecklistIds={completedChecklistIds}
            onToggleShotDone={handleToggleShotDone}
            onDeleteShot={handleDeleteShot}
            onUpdateShotNote={handleUpdateShotNote}
            onAddCustomShot={handleAddCustomShot}
            onToggleChecklist={handleToggleChecklist}
            onResetChecklist={() => setCompletedChecklistIds([])}
            onPracticeShot={handlePracticeShot}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            shots={shots}
            completedChecklistIds={completedChecklistIds}
            onRestoreBackup={handleRestoreFromBackup}
          />
        )}
      </main>

      {/* Mobile iOS Thumb-Zone Bottom Tab Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1E1E24] bg-[#0A0A0B]/95 backdrop-blur-md pb-safe md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({top: 0, behavior: 'instant'});
                }}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#F5B700]' : 'text-[#9A9AA3]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.7} aria-hidden="true" />
                <span className="text-[10px] font-medium tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Movement Detail Bottom Sheet / Modal */}
      {detailMovement && (
        <MovementDetailSheet
          movement={detailMovement}
          season={season}
          lighting={lighting}
          isSaved={savedMovementIds.has(detailMovement.id)}
          onClose={() => setDetailMovement(null)}
          onPractice={handleLaunchViewfinder}
          onToggleSave={handleToggleSave}
        />
      )}

      {/* Offline Status Indicator */}
      <OfflineIndicator />
    </div>
  );
}
