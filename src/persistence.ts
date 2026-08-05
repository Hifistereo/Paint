import { ArtworkScene, makeBlankScene, migrateArtworkScene } from './model';
import { childId } from './kmp';

const DB_NAME = 'little-fingers-paint';
const STORE = 'artwork';
const LEGACY_KEY = 'current';

/**
 * One painting per child.
 *
 * This app has no profiles of its own, so before the hub existed every child
 * on a tablet painted over the last one's picture. The record is now keyed by
 * the child chosen on kidmindpath.com; without a hub it stays at the original
 * key and nothing changes.
 */
const recordKey = (): string => {
  const id = childId();
  return id ? `${LEGACY_KEY}:${id}` : LEGACY_KEY;
};

const openDb = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export async function saveScene(scene: ArtworkScene): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.objectStore(STORE).put(scene, recordKey());
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
}

export async function loadScene(): Promise<ArtworkScene> {
  try {
    const db = await openDb();
    const key = recordKey();
    const get = (k: string) => new Promise<unknown>((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).get(k);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    let value = await get(key);

    // First load after this device gained a hub child: the painting is still
    // at the old un-keyed record. Adopt it rather than opening a blank canvas
    // on a child who left a drawing half-finished. Copy, don't move — if two
    // children are set up later, the first one to load simply claims it, and
    // no drawing is ever destroyed by this path.
    if (value === undefined && key !== LEGACY_KEY) {
      const legacy = await get(LEGACY_KEY);
      if (legacy !== undefined) {
        value = legacy;
        await new Promise<void>((resolve) => {
          const tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(legacy, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      }
    }

    db.close();
    return migrateArtworkScene(value) ?? makeBlankScene();
  } catch {
    return makeBlankScene();
  }
}
