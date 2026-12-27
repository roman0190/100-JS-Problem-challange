import test from "node:test";
import assert from "node:assert/strict";
import { createReachLite, MemoryCacheStore, MemoryQueueStore } from "../src/index.js";

test("returns a cached GET response while offline", async () => {
  let online = true;
  const client = createReachLite({
    isOnline: () => online,
    fetcher: async () => new Response("saved data", { status: 200 }),
    cacheStore: new MemoryCacheStore(),
    queueStore: new MemoryQueueStore(),
    syncOnReconnect: false
  });

  const first = await client.get("https://example.test/data");
  assert.equal(await first.text(), "saved data");
  online = false;
  const second = await client.get("https://example.test/data");
  assert.equal(await second.text(), "saved data");
  await client.destroy();
});

test("queues POST requests offline and syncs them later", async () => {
  let online = false;
  const sent = [];
  const client = createReachLite({
    isOnline: () => online,
    fetcher: async (input, init) => {
      sent.push({ input, init });
      return new Response(null, { status: 201 });
    },
    cacheStore: new MemoryCacheStore(),
    queueStore: new MemoryQueueStore(),
    syncOnReconnect: false
  });

  const queued = await client.post("https://example.test/orders", { item: "book" });
  assert.equal(queued.status, 202);
  assert.equal(await client.queue.size(), 1);
  assert.equal(sent.length, 0);
  online = true;
  const result = await client.sync();
  assert.deepEqual(result, { synced: 1, remaining: 0 });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].init.method, "POST");
  assert.equal(sent[0].init.body, JSON.stringify({ item: "book" }));
  await client.destroy();
});

test("keeps queued requests when the server responds with an error", async () => {
  const client = createReachLite({
    isOnline: () => true,
    fetcher: async () => new Response("temporary failure", { status: 503 }),
    cacheStore: new MemoryCacheStore(),
    queueStore: new MemoryQueueStore(),
    syncOnReconnect: false
  });

  await client.queue.enqueue(new Request("https://example.test/action", { method: "POST", body: "payload" }));
  const result = await client.sync();
  assert.deepEqual(result, { synced: 0, remaining: 1 });
  await client.destroy();
});
