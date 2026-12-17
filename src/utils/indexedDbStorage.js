// IndexedDB persistent storage engine with offline support and localStorage dual-write fallback

const DB_NAME = 'MacroPulseDB';
const DB_VERSION = 1;
const STORES = {
  DAYS: 'days',
  SETTINGS: 'settings',
  CUSTOM_FOODS: 'customFoods',
  FAVORITES: 'favorites'
};

let dbPromise = null;

function getDB() {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.resolve(null);
  }

  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORES.DAYS)) {
          db.createObjectStore(STORES.DAYS, { keyPath: 'date' });
        }
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORES.CUSTOM_FOODS)) {
          db.createObjectStore(STORES.CUSTOM_FOODS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.FAVORITES)) {
          db.createObjectStore(STORES.FAVORITES, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => {
        console.warn('IndexedDB failed to open, falling back to localStorage', e);
        resolve(null);
      };
    });
  }
  return dbPromise;
}

export async function idbSet(storeName, data) {
  try {
    const db = await getDB();
    if (!db) return;
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(data);
  } catch (err) {
    console.warn(`IndexedDB put error on ${storeName}:`, err);
  }
}

export async function idbGet(storeName, key) {
  try {
    const db = await getDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn(`IndexedDB get error on ${storeName}:`, err);
    return null;
  }
}

export async function idbGetAll(storeName) {
  try {
    const db = await getDB();
    if (!db) return [];
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  } catch (err) {
    console.warn(`IndexedDB getAll error on ${storeName}:`, err);
    return [];
  }
}

export async function idbDelete(storeName, key) {
  try {
    const db = await getDB();
    if (!db) return;
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.delete(key);
  } catch (err) {
    console.warn(`IndexedDB delete error on ${storeName}:`, err);
  }
}

export async function idbClearAll() {
  try {
    const db = await getDB();
    if (!db) return;
    const storeNames = Object.values(STORES);
    const tx = db.transaction(storeNames, 'readwrite');
    storeNames.forEach((name) => {
      if (db.objectStoreNames.contains(name)) {
        tx.objectStore(name).clear();
      }
    });
  } catch (err) {
    console.warn('IndexedDB clear error:', err);
  }
}

export { STORES };
