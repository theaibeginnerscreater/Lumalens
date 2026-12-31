import {
  Download,
  FileImage,
  FolderOpen,
  HardDriveDownload,
  HardDriveUpload,
  ImagePlus,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {getLightingProfile, getSeasonProfile} from '../data/cameraLibrary';
import {
  deleteLocalMedia,
  exportShotBackupFile,
  listLocalMedia,
  LocalMediaItem,
  parseShotBackupFile,
  saveLocalMedia,
  updateLocalMediaMeta,
} from '../services/localLibrary';
import {ShotListItem} from '../types/camera';
import {ConfirmDialog} from './ConfirmDialog';

interface LibraryViewProps {
  shots: ShotListItem[];
  completedChecklistIds: string[];
  onRestoreBackup: (shots: ShotListItem[], checklistIds: string[]) => void;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function LibraryView({
  shots,
  completedChecklistIds,
  onRestoreBackup,
}: LibraryViewProps) {
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<LocalMediaItem[]>([]);
  const [objectUrls, setObjectUrls] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activePreview, setActivePreview] = useState<LocalMediaItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LocalMediaItem | null>(null);
  const [pendingRestore, setPendingRestore] = useState<{
    shots: ShotListItem[];
    checklistIds: string[];
    fileName: string;
  } | null>(null);

  const showTempStatus = (message: string) => {
    setStatusMsg(message);
    window.setTimeout(() => setStatusMsg(null), 3200);
  };

  const loadItems = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const loaded = await listLocalMedia();
      setItems(loaded);
      setObjectUrls((prev) => {
        Object.values(prev).forEach((url) => URL.revokeObjectURL(url));
        const next: Record<string, string> = {};
        loaded.forEach((item) => {
          next[item.id] = URL.createObjectURL(item.blob);
        });
        return next;
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to load on-device library.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
    return () => {
      setObjectUrls((prev) => {
        Object.values(prev).forEach((url) => URL.revokeObjectURL(url));
        return {};
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        (item.movementName?.toLowerCase().includes(q) ?? false)
    );
  }, [items, searchQuery]);

  const totalBytes = useMemo(
    () => items.reduce((sum, item) => sum + item.size, 0),
    [items]
  );

  const handleImportMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    try {
      let count = 0;
      for (const file of Array.from(fileList)) {
        const entry: LocalMediaItem = {
          id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          mimeType: file.type || 'image/jpeg',
          size: file.size,
          blob: file,
          createdAt: Date.now(),
          note: '',
        };
        await saveLocalMedia(entry);
        count++;
      }
      await loadItems();
      showTempStatus(
        count === 1
          ? `Saved "${fileList[0].name}" to your device library.`
          : `Saved ${count} files to your device library.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to import selected media.'
      );
    } finally {
      if (mediaInputRef.current) mediaInputRef.current.value = '';
    }
  };

  const handleExportBackup = () => {
    exportShotBackupFile(shots, completedChecklistIds);
    showTempStatus('Downloaded shot list backup JSON (save to Files or iCloud Drive).');
  };

  const handleSelectBackupFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const payload = await parseShotBackupFile(file);
      setPendingRestore({
        shots: payload.shots,
        checklistIds: payload.completedChecklistIds,
        fileName: file.name,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to read backup file.'
      );
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
    }
  };

  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    onRestoreBackup(pendingRestore.shots, pendingRestore.checklistIds);
    showTempStatus(`Restored ${pendingRestore.shots.length} shots from backup.`);
    setPendingRestore(null);
  };

  const handleDownloadItem = (item: LocalMediaItem) => {
    const url = objectUrls[item.id] ?? URL.createObjectURL(item.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.name;
    a.click();
  };

  const handleShareItem = async (item: LocalMediaItem) => {
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    const file = new File([item.blob], item.name, {type: item.mimeType});
    if (nav.share && (!nav.canShare || nav.canShare({files: [file]}))) {
      try {
        await nav.share({files: [file], title: item.name});
        return;
      } catch {
        // user cancelled share sheet
        return;
      }
    }
    handleDownloadItem(item);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteLocalMedia(pendingDelete.id);
      if (activePreview?.id === pendingDelete.id) setActivePreview(null);
      const removed = pendingDelete.name;
      setPendingDelete(null);
      await loadItems();
      showTempStatus(`Deleted "${removed}" from your device library.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to delete item.'
      );
    }
  };

  const handleNoteChange = async (id: string, note: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? {...item, note} : item))
    );
    if (activePreview?.id === id) {
      setActivePreview((prev) => (prev ? {...prev, note} : prev));
    }
    await updateLocalMediaMeta(id, {note}).catch(() => {});
  };

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F5F5F7] sm:text-3xl">
            On-device library
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA3]">
            No account or cloud required. Captures and backups stay privately on your iPhone.
          </p>
        </div>

        <span className="font-mono-num text-xs text-[#9A9AA3]">
          {items.length} items · {formatBytes(totalBytes)} stored locally
        </span>
      </div>

      {statusMsg && (
        <div
          className="rounded-xl border border-[#F5B700]/40 bg-[#F5B700]/10 px-4 py-3 text-xs font-medium text-[#F5D67A]"
          role="status"
        >
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-[#E11D48]/40 bg-[#E11D48]/10 px-4 py-3 text-xs text-[#FDA4AF]">
          {errorMsg}
        </div>
      )}

      {/* Local Backup & Media Actions */}
      <section className="grid grid-cols-1 gap-4 rounded-2xl border border-[#26262B] bg-[#141417] p-5 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6">
          <p className="text-xs text-[#9A9AA3]">Offline Storage · Apple Files / iCloud Friendly</p>
          <h2 className="mt-1 text-lg font-semibold text-[#F5F5F7]">
            Backup & restore shot plans
          </h2>
          <p className="mt-1 text-xs text-[#9A9AA3]">
            Export your {shots.length} planned shots as a JSON file to keep in Apple Files or AirDrop to another device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 md:col-span-6 md:justify-end">
          <input
            ref={mediaInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={handleImportMedia}
          />
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleSelectBackupFile}
          />

          <button
            type="button"
            onClick={() => mediaInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#2E2E35] bg-[#1C1C21] px-4 text-xs font-medium text-[#F5F5F7] hover:border-[#44444D] whitespace-nowrap cursor-pointer"
          >
            <ImagePlus className="h-4 w-4 text-[#F5B700]" aria-hidden="true" />
            <span>Add Photos</span>
          </button>

          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#F5B700] px-4 text-xs font-semibold text-[#0A0A0B] hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <HardDriveDownload className="h-4 w-4" aria-hidden="true" />
            <span>Export Backup</span>
          </button>

          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3.5 text-xs font-medium text-[#F5F5F7] hover:border-[#F5B700]/60 whitespace-nowrap cursor-pointer"
          >
            <HardDriveUpload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import</span>
          </button>
        </div>
      </section>

      {/* Search bar */}
      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E7E88]"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter saved captures..."
          className="min-h-[42px] w-full rounded-xl border border-[#26262B] bg-[#141417] pl-9 pr-3 text-sm text-[#F5F5F7] placeholder:text-[#666670] focus:border-[#F5B700] focus:outline-none"
        />
      </div>

      {/* Media Grid / Empty State */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-[#141417] animate-pulse" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#26262B] bg-[#141417] p-10 text-center">
          <FolderOpen className="mx-auto h-8 w-8 text-[#5E5E68]" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-[#F5F5F7]">
            {searchQuery.trim()
              ? 'No saved captures match your filter.'
              : 'Your on-device library is empty.'}
          </p>
          <p className="mt-1 text-xs text-[#9A9AA3]">
            Tap Save to Library in the Viewfinder or Add Photos above to keep reference shots privately offline.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const url = objectUrls[item.id];
            const isVideo = item.mimeType.startsWith('video/');
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#26262B] bg-[#141417]"
              >
                <button
                  type="button"
                  onClick={() => setActivePreview(item)}
                  className="relative block aspect-video w-full overflow-hidden bg-[#0A0A0B] cursor-pointer"
                >
                  {isVideo && url ? (
                    <video
                      src={url}
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : url ? (
                    <img
                      src={url}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <FileImage className="h-8 w-8 text-[#5E5E68]" />
                    </div>
                  )}
                </button>

                <div className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-[#F5F5F7]">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 font-mono-num text-[11px] text-[#9A9AA3]">
                        {formatDate(item.createdAt)} · {formatBytes(item.size)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleShareItem(item)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
                        aria-label={`Share or save ${item.name}`}
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadItem(item)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
                        aria-label={`Download ${item.name}`}
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(item)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#FB7185] cursor-pointer"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {(item.movementName || item.season || item.lighting) && (
                    <p className="text-[11px] text-[#F5B700]">
                      {[
                        item.movementName,
                        item.season ? getSeasonProfile(item.season).label : null,
                        item.lighting ? getLightingProfile(item.lighting).shortLabel : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}

                  <input
                    type="text"
                    value={item.note}
                    onChange={(e) => handleNoteChange(item.id, e.target.value)}
                    placeholder="Add note..."
                    aria-label={`Note for ${item.name}`}
                    className="min-h-[34px] w-full rounded-lg border border-[#222227] bg-[#0A0A0B] px-2.5 text-xs text-[#F5F5F7] placeholder:text-[#5E5E68] focus:border-[#F5B700] focus:outline-none"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePreview(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#26262B] bg-[#111114]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#222227] px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-[#F5F5F7]">
                  {activePreview.name}
                </h3>
                <p className="font-mono-num text-[11px] text-[#9A9AA3]">
                  {formatDate(activePreview.createdAt)} · {formatBytes(activePreview.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePreview(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9A9AA3] hover:bg-[#1C1C21] hover:text-[#F5F5F7] cursor-pointer"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#050506] p-2">
              {activePreview.mimeType.startsWith('video/') ? (
                <video
                  src={objectUrls[activePreview.id]}
                  controls
                  playsInline
                  className="max-h-[72vh] w-auto rounded-lg"
                />
              ) : (
                <img
                  src={objectUrls[activePreview.id]}
                  alt={activePreview.name}
                  className="max-h-[72vh] w-auto rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete saved capture?"
        description={
          pendingDelete
            ? `Remove "${pendingDelete.name}" from your on-device library?`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={!!pendingRestore}
        title="Restore backup JSON?"
        description={
          pendingRestore
            ? `Replace your current shot list with "${pendingRestore.fileName}" (${pendingRestore.shots.length} shots)?`
            : ''
        }
        confirmLabel="Restore"
        onConfirm={handleConfirmRestore}
        onCancel={() => setPendingRestore(null)}
      />
    </div>
  );
}
