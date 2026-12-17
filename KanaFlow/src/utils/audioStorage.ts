const DB_NAME = 'kanaflow_offline_audio';
const DB_VERSION = 2;
const STORE_NAME = 'playlist_audio';

export interface StoredAudioTrack {
  title: string;
  fileName: string;
  blob: Blob;
  durationSec: number;
}

export interface StoredLocalAudio {
  playlistId: string;
  fileName: string;
  blob?: Blob;
  tracks?: StoredAudioTrack[];
  durationSec: number;
  updatedAt: number;
}

export interface LocalAudioMetaItem {
  fileName: string;
  durationSec: number;
  trackCount: number;
}

export function measureAudioDuration(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.src = url;
    let settled = false;
    const finish = (dur: number) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(dur) && dur > 1 ? dur : 3600);
    };
    probe.addEventListener('loadedmetadata', () => finish(probe.duration));
    probe.addEventListener('error', () => finish(3600));
    window.setTimeout(() => finish(probe.duration || 3600), 2500);
  });
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'playlistId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open local audio DB'));
  });
}

export async function saveLocalPlaylistAudio(entry: StoredLocalAudio): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save audio'));
    };
  });
}

export async function getLocalPlaylistAudio(playlistId: string): Promise<StoredLocalAudio | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(playlistId);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredLocalAudio | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function listLocalPlaylistAudioMeta(): Promise<Record<string, LocalAudioMetaItem>> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        db.close();
        const out: Record<string, LocalAudioMetaItem> = {};
        const items = (req.result as StoredLocalAudio[] | undefined) ?? [];
        for (const it of items) {
          out[it.playlistId] = {
            fileName: it.fileName,
            durationSec: it.durationSec,
            trackCount: it.tracks && it.tracks.length > 0 ? it.tracks.length : 1,
          };
        }
        resolve(out);
      };
      req.onerror = () => {
        db.close();
        resolve({});
      };
    });
  } catch {
    return {};
  }
}

export async function deleteLocalPlaylistAudio(playlistId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(playlistId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to remove local audio'));
    };
  });
}

export async function appendLocalPlaylistTracks(
  playlistId: string,
  files: File[]
): Promise<StoredLocalAudio> {
  const existing = await getLocalPlaylistAudio(playlistId);
  const baseTracks: StoredAudioTrack[] = existing?.tracks && existing.tracks.length > 0
    ? [...existing.tracks]
    : existing?.blob
      ? [
          {
            title: existing.fileName.replace(/\.(mp3|wav|ogg|m4a)$/i, '').replace(/_/g, ' ').trim(),
            fileName: existing.fileName,
            blob: existing.blob,
            durationSec: existing.durationSec,
          },
        ]
      : [];

  for (const file of files) {
    const dur = await measureAudioDuration(file);
    const title = file.name.replace(/\.(mp3|wav|ogg|m4a)$/i, '').replace(/_/g, ' ').trim() || file.name;
    const track: StoredAudioTrack = {
      title,
      fileName: file.name,
      blob: file,
      durationSec: dur,
    };
    const existingIdx = baseTracks.findIndex((t) => t.fileName === file.name);
    if (existingIdx >= 0) {
      baseTracks[existingIdx] = track;
    } else {
      baseTracks.push(track);
    }
  }

  const totalDur = baseTracks.reduce((acc, t) => acc + t.durationSec, 0);
  const entry: StoredLocalAudio = {
    playlistId,
    fileName: `${baseTracks.length} track${baseTracks.length === 1 ? '' : 's'}`,
    tracks: baseTracks,
    durationSec: totalDur,
    updatedAt: Date.now(),
  };

  await saveLocalPlaylistAudio(entry);
  return entry;
}
