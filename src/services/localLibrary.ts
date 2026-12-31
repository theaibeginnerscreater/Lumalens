import {LightingId, SeasonId, ShotListItem} from '../types/camera';

export interface LocalMediaItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: number;
  note: string;
  season?: SeasonId;
  lighting?: LightingId;
  movementName?: string;
}

export interface LocalBackupPayload {
  app: 'LumaLens Version 1';
  exportedAt: string;
  shots: ShotListItem[];
  completedChecklistIds: string[];
}

const DB_NAME = 'lumalens_local_vault';
const DB_VERSION = 1;
const STORE_NAME = 'media';

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {keyPath: 'id'});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Unable to open local library storage.'));
  });
}

export async function listLocalMedia(): Promise<LocalMediaItem[]> {
  const db = await openVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as LocalMediaItem[]).sort(
        (a, b) => b.createdAt - a.createdAt
      );
      resolve(items);
    };
    req.onerror = () => reject(req.error ?? new Error('Unable to read local library.'));
    tx.oncomplete = () => db.close();
  });
}

export async function saveLocalMedia(item: LocalMediaItem): Promise<void> {
  const db = await openVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error ?? new Error('Unable to save file to device library.'));
  });
}

export async function deleteLocalMedia(id: string): Promise<void> {
  const db = await openVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error ?? new Error('Unable to delete item.'));
  });
}

export async function updateLocalMediaMeta(
  id: string,
  updates: {name?: string; note?: string}
): Promise<void> {
  const db = await openVaultDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => {
      const existing = req.result as LocalMediaItem | undefined;
      if (!existing) {
        resolve();
        return;
      }
      store.put({
        ...existing,
        ...(typeof updates.name === 'string' ? {name: updates.name} : {}),
        ...(typeof updates.note === 'string' ? {note: updates.note} : {}),
      });
    };
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error ?? new Error('Unable to update item.'));
  });
}

export function exportShotBackupFile(
  shots: ShotListItem[],
  completedChecklistIds: string[]
): void {
  const payload: LocalBackupPayload = {
    app: 'LumaLens Version 1',
    exportedAt: new Date().toISOString(),
    shots,
    completedChecklistIds,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `lumalens-backup-${dateStamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function parseShotBackupFile(file: File): Promise<LocalBackupPayload> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<LocalBackupPayload>;
  if (!Array.isArray(parsed.shots)) {
    throw new Error('Selected file is not a valid LumaLens backup JSON.');
  }
  return {
    app: 'LumaLens Version 1',
    exportedAt: parsed.exportedAt ?? new Date().toISOString(),
    shots: parsed.shots,
    completedChecklistIds: Array.isArray(parsed.completedChecklistIds)
      ? parsed.completedChecklistIds
      : [],
  };
}
