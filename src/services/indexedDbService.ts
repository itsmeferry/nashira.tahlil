const DB_NAME = 'nashira_local_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_records';

interface StoredRecord {
  key: string;
  value: string;
  updatedAt: string;
}

export function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (!isIndexedDbAvailable()) return Promise.resolve(null);

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbGetItem(key: string): Promise<string | null> {
  const db = await openDatabase();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const rec = req.result as StoredRecord | undefined;
        resolve(typeof rec?.value === 'string' ? rec.value : null);
      };
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function idbSetItem(key: string, value: string): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({
        key,
        value,
        updatedAt: new Date().toISOString(),
      } satisfies StoredRecord);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
      tx.onabort = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function idbRemoveItem(key: string): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
      tx.onabort = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function idbGetAllRecords(): Promise<Record<string, string>> {
  const db = await openDatabase();
  if (!db) return {};

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? (req.result as StoredRecord[]) : [];
        const out: Record<string, string> = {};
        for (const item of list) {
          if (item && typeof item.key === 'string' && typeof item.value === 'string') {
            out[item.key] = item.value;
          }
        }
        resolve(out);
      };
      req.onerror = () => resolve({});
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
    } catch {
      db.close();
      resolve({});
    }
  });
}

/**
 * Hydrates missing keys in `localStorage` from IndexedDB so structured local records
 * survive browser cache clears that leave IndexedDB intact. Returns restored key names.
 */
export async function hydrateStorageFromIndexedDb(
  allowedKeys: readonly string[],
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
): Promise<string[]> {
  if (!isIndexedDbAvailable()) return [];
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!targetStorage) return [];

  const records = await idbGetAllRecords();
  const restored: string[] = [];

  for (const key of allowedKeys) {
    try {
      const existing = targetStorage.getItem(key);
      if (existing === null && typeof records[key] === 'string') {
        targetStorage.setItem(key, records[key]);
        restored.push(key);
      }
    } catch {
      // Ignore restricted storage environments
    }
  }

  return restored;
}
