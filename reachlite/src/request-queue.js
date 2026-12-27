function toHeadersObject(headers) {
  return Object.fromEntries(new Headers(headers).entries());
}

export class RequestQueue {
  constructor({ store, fetcher = globalThis.fetch, onSynced = () => {} }) {
    this.store = store;
    this.fetcher = fetcher;
    this.onSynced = onSynced;
    this.isSyncing = false;
  }

  async enqueue(request) {
    const copy = request.clone();
    const body = ["GET", "HEAD"].includes(copy.method) ? null : await copy.text();
    return this.store.add({
      url: copy.url,
      method: copy.method,
      headers: toHeadersObject(copy.headers),
      body,
      credentials: copy.credentials,
      createdAt: Date.now()
    });
  }

  async list() {
    return this.store.all();
  }

  async size() {
    return (await this.store.all()).length;
  }

  async sync() {
    if (this.isSyncing) return { synced: 0, remaining: await this.size() };
    this.isSyncing = true;
    let synced = 0;

    try {
      for (const item of await this.store.all()) {
        try {
          const response = await this.fetcher(item.url, {
            method: item.method,
            headers: item.headers,
            body: item.body,
            credentials: item.credentials
          });
          if (!response.ok) break;
          await this.store.delete(item.id);
          synced += 1;
          await this.onSynced(item, response.clone());
        } catch {
          break;
        }
      }
    } finally {
      this.isSyncing = false;
    }

    return { synced, remaining: await this.size() };
  }
}
