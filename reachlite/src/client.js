import { BrowserCacheStore } from "./storage/cache-store.js";
import { IndexedDBQueueStore } from "./storage/indexeddb-queue.js";
import { RequestQueue } from "./request-queue.js";

function queuedResponse(item) {
  return new Response(JSON.stringify({
    queued: true,
    queueId: item.id,
    message: "Request saved and will sync when the connection returns."
  }), {
    status: 202,
    headers: { "content-type": "application/json" }
  });
}

export function createReachLite(options = {}) {
  const {
    baseURL = "",
    fetcher = globalThis.fetch?.bind(globalThis),
    cacheStore = new BrowserCacheStore(),
    queueStore = new IndexedDBQueueStore(),
    isOnline = () => typeof navigator === "undefined" || navigator.onLine,
    onSynced = () => {},
    syncOnReconnect = true
  } = options;

  if (typeof fetcher !== "function") {
    throw new Error("ReachLite requires a fetch implementation.");
  }

  const queue = new RequestQueue({ store: queueStore, fetcher, onSynced });
  const makeUrl = (input) => {
    const raw = input instanceof Request ? input.url : String(input);
    return baseURL && !/^https?:\/\//i.test(raw) ? new URL(raw, baseURL).toString() : raw;
  };

  async function request(input, init = {}) {
    const url = makeUrl(input);
    const requestObject = input instanceof Request && Object.keys(init).length === 0
      ? input
      : new Request(url, init);
    const isRead = requestObject.method === "GET";

    if (!isOnline()) {
      if (isRead) {
        const cached = await cacheStore.match(requestObject.url);
        if (cached) return cached;
        return new Response(JSON.stringify({ error: "offline", message: "No cached response is available." }), {
          status: 503,
          headers: { "content-type": "application/json" }
        });
      }
      return queuedResponse(await queue.enqueue(requestObject));
    }

    try {
      const response = await fetcher(requestObject.clone());
      if (isRead && response.ok) await cacheStore.put(requestObject.url, response.clone());
      return response;
    } catch (error) {
      if (!isRead) return queuedResponse(await queue.enqueue(requestObject));
      const cached = await cacheStore.match(requestObject.url);
      if (cached) return cached;
      throw error;
    }
  }

  const handleOnline = () => queue.sync().catch(() => {});
  const client = {
    request,
    get(url, init = {}) {
      return request(url, { ...init, method: "GET" });
    },
    post(url, body, init = {}) {
      return request(url, {
        ...init,
        method: "POST",
        headers: { "content-type": "application/json", ...init.headers },
        body: typeof body === "string" ? body : JSON.stringify(body)
      });
    },
    queue,
    sync: () => queue.sync(),
    async destroy() {
      if (typeof window !== "undefined") window.removeEventListener("online", handleOnline);
    }
  };

  if (syncOnReconnect && typeof window !== "undefined") window.addEventListener("online", handleOnline);
  if (syncOnReconnect && isOnline()) queue.sync().catch(() => {});
  return client;
}
