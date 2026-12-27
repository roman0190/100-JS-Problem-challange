# ReachLite

**A lightweight JSX and offline-first JavaScript UI framework.**

ReachLite combines a small client-side JSX renderer with practical offline networking utilities. It is designed for web apps that need to remain useful on unreliable or expensive connections.

> Status: early development (0.2.0). The renderer is intentionally small and currently performs full DOM replacement on state updates. Review the limitations before production use.

## Features

### UI runtime

- JSX automatic runtime: `jsx`, `jsxs`, and `Fragment`.
- DOM mounting with `createRoot(container).render(node)`.
- Function components.
- Hooks: `useState`, `useEffect`, `useMemo`, and `useRef`.
- Event handlers, common attributes, inline styles, and element refs.
- TypeScript declaration files and JSX runtime exports.

### Offline networking

- Cache successful GET responses with the browser Cache API.
- Read cached GET responses while offline.
- Queue non-GET requests while offline.
- Persist queued requests in IndexedDB.
- Replay queued requests in order after reconnecting.
- `useOnlineStatus()` hook for reactive connectivity UI.
- Memory storage fallback for unsupported environments and tests.

## Requirements

- Modern browser with DOM, Fetch, Request, and Response support.
- HTTPS (or localhost) for browser storage APIs.
- Node.js 18+ for running the test suite.

## JSX setup

Install the package after it is published to npm, or use it as a local workspace package:

    npm install reachlite

Configure your JSX compiler (example for TypeScript or a compatible JSX compiler):

    {
      "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "reachlite",
        "module": "ESNext",
        "moduleResolution": "Bundler"
      }
    }

A minimal component:

    import { createRoot, useState } from "reachlite";

    function Counter() {
      const [count, setCount] = useState(0);

      return (
        <main>
          <h1>ReachLite</h1>
          <p>Count: {count}</p>
          <button onClick={() => setCount((value) => value + 1)}>
            Increase
          </button>
        </main>
      );
    }

    createRoot(document.getElementById("app")).render(<Counter />);

The JSX compiler automatically imports from `reachlite/jsx-runtime`. You do not need to import `jsx` or `jsxs` manually.

## Offline networking

    import { createReachLite, useOnlineStatus } from "reachlite";

    const api = createReachLite({
      baseURL: "https://api.example.com"
    });

    const response = await api.get("/products");
    const products = await response.json();

    // If offline, supported mutations are stored and return HTTP 202.
    const queued = await api.post("/orders", {
      productId: 42,
      quantity: 1
    });

    console.log(products, queued.status);

Use `useOnlineStatus()` inside a function component to react to browser online/offline events.

## API

### UI

- `createRoot(container)` — create or reuse a root for a DOM container.
- `root.render(node)` — render a JSX node.
- `root.unmount()` — clean up effects and clear the container.
- `Fragment` — group children without an extra DOM element.
- `useState(initialValue)` — component state.
- `useEffect(effect, dependencies)` — side effects and cleanup.
- `useMemo(factory, dependencies)` — memoize a computed value.
- `useRef(initialValue)` — stable mutable reference.
- `useOnlineStatus()` — reactive online/offline status.

### Network client

- `createReachLite(options)` — create an offline-aware fetch client.
- `api.request(input, init)` — send a request.
- `api.get(url, init)` — send/cache a GET request.
- `api.post(url, body, init)` — send or queue a JSON POST request.
- `api.sync()` — manually replay queued requests.
- `api.queue.list()` — inspect pending requests.
- `api.queue.size()` — count pending requests.
- `api.destroy()` — remove the reconnect listener.

A queued request returns a synthetic Response with status **202 Accepted**. It means the request was saved locally, not that the server processed it.

## Run the browser demo

    cd reachlite/examples
    npm install
    npm run dev

Open the local URL printed by Vite. The demo includes a counter and live online/offline status.

## Development and tests

    git clone https://github.com/roman0190/100-JS-Problem-challange.git
    cd 100-JS-Problem-challange
    git checkout reachlite-v0.1
    cd reachlite
    npm test

## Current limitations

- The renderer rebuilds the entire root DOM on each state update. Focus, selection, and DOM-local state may be lost. A keyed reconciliation engine is a planned next step.
- No server-side rendering, hydration, context, error boundaries, suspense, or concurrent rendering yet.
- `dangerouslySetInnerHTML` should never receive untrusted HTML.
- Hooks must be called unconditionally and in the same order on every component render.
- This is an early browser UI runtime, not a drop-in React replacement.
- GET cache keys currently use the full URL. Authentication-aware cache partitioning and expiration policies are not implemented.
- The offline queue stores request bodies as text; binary uploads and streaming bodies need a separate strategy.
- Queued requests can be delivered more than once if the server processes a request but the client loses the response. Use server-side idempotency keys for important mutations.
- Browser storage may be cleared or evicted. Do not cache sensitive responses without a deliberate security and logout-clearing strategy.

## Roadmap

- [x] JSX runtime and Fragment
- [x] DOM renderer and function components
- [x] State, effect, memo, and ref hooks
- [x] Online status hook
- [x] GET cache and offline mutation queue
- [ ] Keyed DOM reconciliation (preserve focus and DOM state)
- [ ] Context and component lifecycle improvements
- [ ] Cache expiration and size limits
- [ ] Authentication-aware cache policies
- [ ] Service worker integration
- [ ] SSR and hydration research
- [ ] Browser integration tests and real-device benchmarks

## License

MIT
