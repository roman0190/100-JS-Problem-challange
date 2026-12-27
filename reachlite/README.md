# ReachLite

**Offline-first and low-bandwidth request utilities for browser apps.**

ReachLite helps web applications stay useful on unreliable connections. It provides a small fetch-based client, browser response caching, a persistent offline mutation queue, and automatic queue replay when connectivity returns.

> Status: early development (0.1.0). Review the limitations below before production use.

## Why ReachLite?

Unreliable or expensive internet connections can make everyday web applications frustrating or unusable. ReachLite focuses on a practical part of that problem: keeping previously loaded data available and deferring supported requests until a connection returns.

## Features

- Cache successful GET responses with the browser Cache API.
- Read cached GET responses while offline.
- Queue non-GET requests while offline.
- Persist queued requests in IndexedDB.
- Replay queued requests in order after reconnecting.
- Dependency injection for fetch, cache, queue, and connectivity checks.
- Memory storage fallback for unsupported environments and tests.
- No runtime dependencies.

## Requirements

- Modern browser with Fetch, Request, and Response support.
- HTTPS (or localhost) for browser storage APIs.
- Node.js 18+ for running the test suite.

## Quick start

    import { createReachLite } from "reachlite";

    const api = createReachLite({
      baseURL: "https://api.example.com"
    });

    const response = await api.get("/products");
    const products = await response.json();

    const result = await api.post("/orders", {
      productId: 42,
      quantity: 1
    });

    if (result.status === 202) {
      console.log("Order request queued for sync.");
    }

For local development:

    git clone https://github.com/roman0190/100-JS-Problem-challange.git
    cd 100-JS-Problem-challange/reachlite
    npm test

## API

### createReachLite(options)

| Option | Default | Description |
| --- | --- | --- |
| baseURL | empty string | Base URL for relative endpoint paths. |
| fetcher | global fetch | Custom fetch implementation. |
| cacheStore | Browser Cache API store | Custom GET response cache. |
| queueStore | IndexedDB queue store | Custom persistent request store. |
| isOnline | navigator.onLine when available | Connectivity predicate. |
| syncOnReconnect | true | Replay queued requests on reconnect. |
| onSynced | no-op | Callback after a queued request succeeds. |

### Client methods

- api.request(input, init) — send a request.
- api.get(url, init) — send/cache a GET request.
- api.post(url, body, init) — send or queue a JSON POST request.
- api.sync() — manually replay queued requests.
- api.queue.list() — inspect pending requests.
- api.queue.size() — count pending requests.
- api.destroy() — remove the reconnect listener.

A queued request returns a synthetic Response with status **202 Accepted** and a JSON body containing queued=true and queueId. This means the request was saved locally; it does not mean the server processed it.

## Important limitations

- This is an early library, not a complete offline application framework.
- GET caching uses the full request URL as its cache key. Authentication-aware cache partitioning and expiration policies are not implemented yet.
- The queue replays requests sequentially and stops at the first network or non-2xx response.
- A queued request may be delivered more than once if the server processes it but the client loses the response. Use server-side idempotency keys for important mutations.
- Request bodies are stored as text. The queue is intended for JSON and text payloads; binary uploads and streaming bodies need a dedicated strategy.
- navigator.onLine is only a hint. Applications should still show pending and sync states.
- Browser storage can be cleared by users or evicted by the browser.
- Do not cache sensitive/private responses without an explicit data-protection and logout-clearing strategy.

## Development

    npm test

## Roadmap

- [x] GET response cache
- [x] Offline request queue
- [x] IndexedDB persistence
- [x] Reconnect synchronization
- [x] Automated core tests
- [ ] Cache expiration and size limits
- [ ] Authentication-aware cache policies
- [ ] Idempotency key helpers
- [ ] Upload queue support
- [ ] Service worker integration
- [ ] Bundle-size and real-device network benchmarks

## License

MIT
