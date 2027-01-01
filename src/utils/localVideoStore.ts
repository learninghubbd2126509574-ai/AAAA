export interface LocalVideoMeta {
  meetingId: string;
  name: string;
  size: number;
  type: string;
  updatedAt: number;
}

export interface LocalVideoRecord extends LocalVideoMeta {
  blob: Blob;
}

const DB_NAME = 'unity_presenter_local_videos';
const DB_VERSION = 1;
const STORE_NAME = 'videos';

function openVideoDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'meetingId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onblocked = () => reject(new Error('Local storage is temporarily busy in another tab.'));
    request.onerror = () => reject(request.error ?? new Error('Failed to open local video storage.'));
  });
}

export async function saveLocalVideo(meetingId: string, file: File): Promise<LocalVideoMeta> {
  const db = await openVideoDB();

  if (navigator.storage && navigator.storage.persist) {
    try {
      await navigator.storage.persist();
    } catch {
      // Ignore permission refusal silently
    }
  }

  const record: LocalVideoRecord = {
    meetingId,
    name: file.name,
    size: file.size,
    type: file.type || 'video/mp4',
    updatedAt: Date.now(),
    blob: file,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(record);

    tx.oncomplete = () => {
      db.close();
      resolve({
        meetingId: record.meetingId,
        name: record.name,
        size: record.size,
        type: record.type,
        updatedAt: record.updatedAt,
      });
    };

    tx.onerror = () => {
      const err = tx.error ?? new Error('Failed to save video to browser storage.');
      db.close();
      reject(err);
    };

    tx.onabort = () => {
      const err = tx.error ?? new Error('Video save was aborted (possibly insufficient disk space).');
      db.close();
      reject(err);
    };
  });
}

export async function getLocalVideo(meetingId: string): Promise<LocalVideoRecord | null> {
  const db = await openVideoDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(meetingId);

    req.onsuccess = () => {
      db.close();
      resolve((req.result as LocalVideoRecord) ?? null);
    };

    req.onerror = () => {
      const err = req.error ?? new Error('Failed to read local video.');
      db.close();
      reject(err);
    };
  });
}

export async function getAllLocalVideoMeta(): Promise<Record<string, LocalVideoMeta>> {
  const db = await openVideoDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const metaMap: Record<string, LocalVideoMeta> = {};
    const cursorReq = store.openCursor();

    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        const val = cursor.value as LocalVideoRecord;
        metaMap[val.meetingId] = {
          meetingId: val.meetingId,
          name: val.name,
          size: val.size,
          type: val.type,
          updatedAt: val.updatedAt,
        };
        cursor.continue();
      } else {
        db.close();
        resolve(metaMap);
      }
    };

    cursorReq.onerror = () => {
      const err = cursorReq.error ?? new Error('Failed to list saved local videos.');
      db.close();
      reject(err);
    };
  });
}

export async function deleteLocalVideo(meetingId: string): Promise<void> {
  const db = await openVideoDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(meetingId);

    tx.oncomplete = () => {
      db.close();
      resolve();
    };

    tx.onerror = () => {
      const err = tx.error ?? new Error('Failed to remove local video.');
      db.close();
      reject(err);
    };
  });
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  return `${value >= 100 || exp === 0 ? Math.round(value) : value.toFixed(1)} ${units[exp]}`;
}
