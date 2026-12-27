export type ReachLiteNode = {
  type: string | symbol | ((props: Record<string, unknown>) => ReachLiteNode);
  props: Record<string, unknown>;
  key: string | number | null;
} | string | number | null | boolean | ReachLiteNode[];

export type StateSetter<T> = (value: T | ((previous: T) => T)) => void;

export function createRoot(container: Element): {
  render(node: ReachLiteNode): void;
  unmount(): void;
};

export function createElement(type: string | symbol | Function, props?: Record<string, unknown> | null, ...children: unknown[]): ReachLiteNode;
export const Fragment: unique symbol;
export function jsx(type: string | symbol | Function, props: Record<string, unknown>, key?: string | number): ReachLiteNode;
export function jsxs(type: string | symbol | Function, props: Record<string, unknown>, key?: string | number): ReachLiteNode;

export function useState<T>(initialValue: T | (() => T)): [T, StateSetter<T>];
export function useEffect(effect: () => void | (() => void), dependencies?: unknown[]): void;
export function useMemo<T>(factory: () => T, dependencies?: unknown[]): T;
export function useRef<T>(initialValue: T): { current: T };
export function useOnlineStatus(): boolean;

export interface ReachLiteOptions {
  baseURL?: string;
  fetcher?: typeof fetch;
  cacheStore?: {
    match(key: string): Promise<Response | undefined>;
    put(key: string, response: Response): Promise<void>;
    clear?(): Promise<void>;
  };
  queueStore?: {
    add(item: Record<string, unknown>): Promise<Record<string, unknown>>;
    all(): Promise<Record<string, unknown>[]>;
    delete(id: number): Promise<void>;
    clear?(): Promise<void>;
  };
  isOnline?: () => boolean;
  onSynced?: (item: Record<string, unknown>, response: Response) => void | Promise<void>;
  syncOnReconnect?: boolean;
}

export function createReachLite(options?: ReachLiteOptions): {
  request(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
  get(url: string, init?: RequestInit): Promise<Response>;
  post(url: string, body: unknown, init?: RequestInit): Promise<Response>;
  sync(): Promise<{ synced: number; remaining: number }>;
  queue: {
    list(): Promise<Record<string, unknown>[]>;
    size(): Promise<number>;
  };
  destroy(): Promise<void>;
};

export class RequestQueue {
  constructor(options: { store: ReachLiteOptions["queueStore"]; fetcher?: typeof fetch; onSynced?: ReachLiteOptions["onSynced"] });
  enqueue(request: Request): Promise<Record<string, unknown>>;
  list(): Promise<Record<string, unknown>[]>;
  size(): Promise<number>;
  sync(): Promise<{ synced: number; remaining: number }>;
}

export class BrowserCacheStore {
  constructor(options?: { cacheName?: string; cachesImpl?: CacheStorage });
  match(key: string): Promise<Response | undefined>;
  put(key: string, response: Response): Promise<void>;
  clear(): Promise<void>;
}

export class IndexedDBQueueStore {
  constructor(options?: { databaseName?: string; indexedDBImpl?: IDBFactory });
  add(item: Record<string, unknown>): Promise<Record<string, unknown>>;
  all(): Promise<Record<string, unknown>[]>;
  delete(id: number): Promise<void>;
  clear(): Promise<void>;
}

export class MemoryCacheStore {
  match(key: string): Promise<Response | undefined>;
  put(key: string, response: Response): Promise<void>;
  clear(): Promise<void>;
}

export class MemoryQueueStore {
  add(item: Record<string, unknown>): Promise<Record<string, unknown>>;
  all(): Promise<Record<string, unknown>[]>;
  delete(id: number): Promise<void>;
  clear(): Promise<void>;
}

declare global {
  namespace JSX {
    type Element = ReachLiteNode;
    interface IntrinsicElements {
      [elementName: string]: Record<string, unknown>;
    }
  }
}
