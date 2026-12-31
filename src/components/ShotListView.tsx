import {Camera, Check, Copy, Plus, Trash2} from 'lucide-react';
import {useState} from 'react';
import {
  CAMERA_MOVEMENTS,
  FIELD_CHECKLIST,
  getLightingProfile,
  getSeasonProfile,
  LIGHTING_CONDITIONS,
  SEASONS,
} from '../data/cameraLibrary';
import {LightingId, SeasonId, ShotListItem} from '../types/camera';

interface ShotListViewProps {
  shots: ShotListItem[];
  completedChecklistIds: string[];
  onToggleShotDone: (id: string) => void;
  onDeleteShot: (id: string) => void;
  onUpdateShotNote: (id: string, note: string, location: string) => void;
  onAddCustomShot: (shot: Omit<ShotListItem, 'id' | 'createdAt' | 'completed'>) => void;
  onToggleChecklist: (id: string) => void;
  onResetChecklist: () => void;
  onPracticeShot: (shot: ShotListItem) => void;
}

export function ShotListView({
  shots,
  completedChecklistIds,
  onToggleShotDone,
  onDeleteShot,
  onUpdateShotNote,
  onAddCustomShot,
  onToggleChecklist,
  onResetChecklist,
  onPracticeShot,
}: ShotListViewProps) {
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [copied, setCopied] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newMovementId, setNewMovementId] = useState(CAMERA_MOVEMENTS[0].id);
  const [newSeason, setNewSeason] = useState<SeasonId>('autumn');
  const [newLighting, setNewLighting] = useState<LightingId>('golden-hour');
  const [newLocation, setNewLocation] = useState('');
  const [newNote, setNewNote] = useState('');

  const filteredShots = shots.filter((shot) => {
    if (filter === 'todo') return !shot.completed;
    if (filter === 'done') return shot.completed;
    return true;
  });

  const handleCopyPlan = async () => {
    if (shots.length === 0) return;
    const text = shots
      .map((s, idx) => {
        const sp = getSeasonProfile(s.season).label;
        const lp = getLightingProfile(s.lighting).label;
        const status = s.completed ? '[Captured]' : '[To shoot]';
        return `${idx + 1}. ${status} ${s.movementName} — ${sp} / ${lp} (${s.lens}, ${s.format})${
          s.location ? `\n   Location: ${s.location}` : ''
        }${s.note ? `\n   Note: ${s.note}` : ''}`;
      })
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(`LumaLens Version 1 — Shot Plan\n\n${text}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const move = CAMERA_MOVEMENTS.find((m) => m.id === newMovementId) ?? CAMERA_MOVEMENTS[0];
    onAddCustomShot({
      movementId: move.id,
      movementName: move.name,
      season: newSeason,
      lighting: newLighting,
      lens: move.settings.lens,
      format: `${move.settings.format} ${move.settings.fps}`,
      location: newLocation.trim(),
      note: newNote.trim(),
    });
    setNewLocation('');
    setNewNote('');
    setShowAddForm(false);
  };

  const checkProgress = Math.round(
    (completedChecklistIds.length / FIELD_CHECKLIST.length) * 100
  );

  return (
    <div className="space-y-8 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F5F5F7] sm:text-3xl">
            Field shot list
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA3]">
            Plan camera moves for your next outing and check off your iPhone setup before rolling.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {shots.length > 0 && (
            <button
              type="button"
              onClick={handleCopyPlan}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2E2E35] bg-[#141417] px-3.5 text-xs font-medium text-[#F5F5F7] hover:border-[#44444D] whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />
                  <span>Copied Plan</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Plan</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#F5B700] px-4 text-xs font-semibold text-[#0A0A0B] hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Shot</span>
          </button>
        </div>
      </div>

      {/* Add Custom Shot Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustom}
          className="space-y-4 rounded-2xl border border-[#F5B700]/40 bg-[#141417] p-5"
        >
          <h2 className="text-base font-semibold text-[#F5F5F7]">Plan a custom shot</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="shot-move" className="block text-xs text-[#9A9AA3]">
                Movement
              </label>
              <select
                id="shot-move"
                value={newMovementId}
                onChange={(e) => setNewMovementId(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3 text-sm text-[#F5F5F7] focus:border-[#F5B700] focus:outline-none"
              >
                {CAMERA_MOVEMENTS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="shot-season" className="block text-xs text-[#9A9AA3]">
                Season
              </label>
              <select
                id="shot-season"
                value={newSeason}
                onChange={(e) => setNewSeason(e.target.value as SeasonId)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3 text-sm text-[#F5F5F7] focus:border-[#F5B700] focus:outline-none"
              >
                {SEASONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="shot-light" className="block text-xs text-[#9A9AA3]">
                Lighting
              </label>
              <select
                id="shot-light"
                value={newLighting}
                onChange={(e) => setNewLighting(e.target.value as LightingId)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3 text-sm text-[#F5F5F7] focus:border-[#F5B700] focus:outline-none"
              >
                {LIGHTING_CONDITIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="shot-loc" className="block text-xs text-[#9A9AA3]">
                Location (optional)
              </label>
              <input
                id="shot-loc"
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="e.g., Riverside boardwalk"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3 text-sm text-[#F5F5F7] placeholder:text-[#666670] focus:border-[#F5B700] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="shot-note" className="block text-xs text-[#9A9AA3]">
                Subject note (optional)
              </label>
              <input
                id="shot-note"
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="e.g., Low puddle reflection facing west"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3 text-sm text-[#F5F5F7] placeholder:text-[#666670] focus:border-[#F5B700] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[40px] rounded-lg px-4 text-xs font-medium text-[#9A9AA3] hover:text-[#F5F5F7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-[#F5B700] px-4 text-xs font-semibold text-[#0A0A0B] hover:opacity-90 cursor-pointer"
            >
              Save Shot
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Saved Shots List */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex rounded-xl border border-[#26262B] bg-[#141417] p-1">
              {(['all', 'todo', 'done'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors capitalize cursor-pointer ${
                    filter === tab
                      ? 'bg-[#F5F5F7] text-[#0A0A0B]'
                      : 'text-[#9A9AA3] hover:text-[#F5F5F7]'
                  }`}
                >
                  {tab === 'todo' ? 'To Shoot' : tab === 'done' ? 'Captured' : 'All'}
                </button>
              ))}
            </div>
            <span className="font-mono-num text-xs text-[#9A9AA3]">
              {shots.filter((s) => s.completed).length} / {shots.length} captured
            </span>
          </div>

          {filteredShots.length === 0 ? (
            <div className="rounded-2xl border border-[#26262B] bg-[#141417] p-8 text-center">
              <p className="text-sm font-medium text-[#F5F5F7]">No shots in this view yet.</p>
              <p className="mt-1 text-xs text-[#9A9AA3]">
                Save movements from the Guide tab or tap Add Shot to build your shoot plan.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredShots.map((shot) => {
                const seasonLabel = getSeasonProfile(shot.season).label;
                const lightingLabel = getLightingProfile(shot.lighting).shortLabel;
                return (
                  <article
                    key={shot.id}
                    className={`rounded-2xl border bg-[#141417] p-5 transition-colors ${
                      shot.completed ? 'border-[#222227] opacity-75' : 'border-[#26262B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleShotDone(shot.id)}
                        className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            shot.completed
                              ? 'border-[#F5B700] bg-[#F5B700] text-[#0A0A0B]'
                              : 'border-[#3A3A42] bg-[#0A0A0B]'
                          }`}
                        >
                          {shot.completed && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3
                            className={`text-base font-semibold ${
                              shot.completed
                                ? 'text-[#9A9AA3] line-through'
                                : 'text-[#F5F5F7]'
                            }`}
                          >
                            {shot.movementName}
                          </h3>
                          <p className="mt-0.5 font-mono-num text-xs text-[#9A9AA3]">
                            {seasonLabel} · {lightingLabel} · {shot.lens}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onPracticeShot(shot)}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#F5B700] cursor-pointer"
                          aria-label={`Practice ${shot.movementName} in viewfinder`}
                        >
                          <Camera className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteShot(shot.id)}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#E6A28B] cursor-pointer"
                          aria-label={`Delete ${shot.movementName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={shot.location}
                        onChange={(e) => onUpdateShotNote(shot.id, shot.note, e.target.value)}
                        placeholder="Add location..."
                        aria-label="Shot location"
                        className="min-h-[36px] rounded-lg border border-[#222227] bg-[#0A0A0B] px-3 text-xs text-[#F5F5F7] placeholder:text-[#5E5E68] focus:border-[#F5B700] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={shot.note}
                        onChange={(e) => onUpdateShotNote(shot.id, e.target.value, shot.location)}
                        placeholder="Add scene note..."
                        aria-label="Shot note"
                        className="min-h-[36px] rounded-lg border border-[#222227] bg-[#0A0A0B] px-3 text-xs text-[#F5F5F7] placeholder:text-[#5E5E68] focus:border-[#F5B700] focus:outline-none"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* iPhone Camera Setup Checklist */}
        <aside className="rounded-2xl border border-[#26262B] bg-[#141417] p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#F5F5F7]">iPhone setup checklist</h2>
              <p className="text-xs text-[#9A9AA3]">Before you press record outdoors</p>
            </div>
            <button
              type="button"
              onClick={onResetChecklist}
              className="text-xs font-medium text-[#9A9AA3] hover:text-[#F5F5F7] cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="mt-4">
            <div className="flex justify-between font-mono-num text-[11px] text-[#9A9AA3]">
              <span>Ready status</span>
              <span className="text-[#F5B700]">{checkProgress}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0A0A0B]">
              <div
                className="h-full bg-[#F5B700] transition-[width] duration-200"
                style={{width: `${checkProgress}%`}}
              />
            </div>
          </div>

          <ul className="mt-4 divide-y divide-[#222227]">
            {FIELD_CHECKLIST.map((item) => {
              const checked = completedChecklistIds.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onToggleChecklist(item.id)}
                    className="flex min-h-[52px] w-full items-start gap-3 py-3 text-left cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        checked
                          ? 'border-[#F5B700] bg-[#F5B700] text-[#0A0A0B]'
                          : 'border-[#3A3A42] bg-[#0A0A0B]'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <div
                        className={`text-sm font-medium ${
                          checked ? 'text-[#9A9AA3] line-through' : 'text-[#F5F5F7]'
                        }`}
                      >
                        {item.title}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#7E7E88]">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
