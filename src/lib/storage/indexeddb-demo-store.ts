import {
  createInitialDemoSeed,
  type DemoDatabaseSnapshot,
  type IDemoRepository,
} from "@/lib/repositories/demo-repository";

const DB_NAME = "vaultline_demo_db";
const DB_VERSION = 1;
const STORE_NAME = "state";
const RECORD_KEY = "snapshot";
const LS_BACKUP_KEY = "vaultline_demo_backup_v1";

function canUseIndexedDb(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function normalizeSnapshot(raw: Partial<DemoDatabaseSnapshot> | null): DemoDatabaseSnapshot | null {
  if (!raw || !Array.isArray(raw.users) || raw.users.length === 0) {
    return null;
  }
  const defaults = createInitialDemoSeed();
  return {
    ...defaults,
    ...raw,
    version: 3,
    virtualCards: Array.isArray(raw.virtualCards)
      ? raw.virtualCards
      : defaults.virtualCards,
    preferences: {
      ...defaults.preferences,
      ...(raw.preferences ?? {}),
    },
    disabledTickers: Array.isArray(raw.disabledTickers) ? raw.disabledTickers : [],
    disabledRouteIds: Array.isArray(raw.disabledRouteIds) ? raw.disabledRouteIds : [],
    customCryptoRoutes: Array.isArray(raw.customCryptoRoutes) ? raw.customCryptoRoutes : [],
    supportTickets: Array.isArray(raw.supportTickets)
      ? raw.supportTickets
      : defaults.supportTickets,
    platformSettings: {
      ...defaults.platformSettings,
      ...(raw.platformSettings ?? {}),
    },
  };
}

function readLocalStorageBackup(): DemoDatabaseSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LS_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoDatabaseSnapshot>;
    return normalizeSnapshot(parsed);
  } catch {
    return null;
  }
}

function writeLocalStorageBackup(snapshot: DemoDatabaseSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LS_BACKUP_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
}

function openDemoIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open error"));
  });
}

async function readFromIndexedDb(): Promise<DemoDatabaseSnapshot | null> {
  if (!canUseIndexedDb()) return null;
  try {
    const db = await openDemoIndexedDb();
    return await new Promise<DemoDatabaseSnapshot | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(RECORD_KEY);
      getReq.onsuccess = () => {
        const val = getReq.result as Partial<DemoDatabaseSnapshot> | undefined;
        resolve(normalizeSnapshot(val ?? null));
      };
      getReq.onerror = () => reject(getReq.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

async function writeToIndexedDb(snapshot: DemoDatabaseSnapshot): Promise<void> {
  writeLocalStorageBackup(snapshot);
  if (!canUseIndexedDb()) return;
  try {
    const db = await openDemoIndexedDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(snapshot, RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Backup already saved to localStorage above
  }
}

/**
 * Browser IndexedDB primary repository with automatic localStorage mirror.
 * Zero external setup required; data survives browser refresh cleanly.
 */
export class IndexedDbDemoRepository implements IDemoRepository {
  async loadSnapshot(): Promise<DemoDatabaseSnapshot> {
    const idbData = await readFromIndexedDb();
    if (idbData) {
      writeLocalStorageBackup(idbData);
      return idbData;
    }

    const backupData = readLocalStorageBackup();
    if (backupData) {
      await writeToIndexedDb(backupData);
      return backupData;
    }

    const seeded = createInitialDemoSeed();
    await writeToIndexedDb(seeded);
    return seeded;
  }

  async saveSnapshot(snapshot: DemoDatabaseSnapshot): Promise<void> {
    await writeToIndexedDb(snapshot);
  }

  async resetToSeed(): Promise<DemoDatabaseSnapshot> {
    const seeded = createInitialDemoSeed();
    await writeToIndexedDb(seeded);
    return seeded;
  }
}

export const demoRepository: IDemoRepository = new IndexedDbDemoRepository();
