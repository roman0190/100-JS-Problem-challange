import { MemoryQueueStore } from "./memory-store.js";

const STORE_NAME = "requests";

export class IndexedDBQueueStore {
  constructor({ databaseName = "reachlite", indexedDBImpl = globalThis.indexedDB } = {}) {
    this.databaseName = databaseName;
    this.indexedDB = indexedDBImpl;
    this.fallback = new MemoryQueueStore();
    this.databasePromise = null;
  }

  async #database() {
    if (!this.indexedDB) return null;
    if (!this.databasePromise) {
      this.databasePromise = new Promise((resolve) => {
        const request = this.indexedDB.open(this.databaseName, 1);
        request.onupgradeneeded = () => {
          const database = request.result;
          if (!database.objectStoreNames.contains(STORE_NAME)) {
            database.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      });
    }
    return this.databasePromise;
  }

  async add(item) {
    const database = await this.#database();
    if (!database) return this.fallback.add(item);
    return new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, "readwrite").objectStore(STORE_NAME).add(item);
      request.onsuccess = () => resolve({ ...item, id: request.result });
      request.onerror = () => reject(request.error);
    });
  }

  async all() {
    const database = await this.#database();
    if (!database) return this.fallback.all();
    return new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(id) {
    const database = await this.#database();
    if (!database) return this.fallback.delete(id);
    return new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, "readwrite").objectStore(STORE_NAME).delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clear() {
    const database = await this.#database();
    if (!database) return this.fallback.clear();
    return new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, "readwrite").objectStore(STORE_NAME).clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}
