import { MemoryCacheStore } from "./memory-store.js";

export class BrowserCacheStore {
  constructor({ cacheName = "reachlite-v1", cachesImpl = globalThis.caches } = {}) {
    this.cacheName = cacheName;
    this.caches = cachesImpl;
    this.fallback = new MemoryCacheStore();
  }

  async #cache() {
    if (!this.caches?.open) return null;
    try {
      return await this.caches.open(this.cacheName);
    } catch {
      return null;
    }
  }

  async match(key) {
    const cache = await this.#cache();
    if (!cache) return this.fallback.match(key);
    return (await cache.match(key)) || undefined;
  }

  async put(key, response) {
    const cache = await this.#cache();
    if (!cache) return this.fallback.put(key, response);
    await cache.put(key, response.clone());
  }

  async clear() {
    if (this.caches?.delete) await this.caches.delete(this.cacheName);
    await this.fallback.clear();
  }
}
