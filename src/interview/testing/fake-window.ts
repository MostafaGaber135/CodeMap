// Tests only: a small in-memory `window.localStorage` for the storage tests, so they run in Node
// without starting a full browser environment (jsdom is slow to start on a busy machine).

class MemoryStorage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(key: string) {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, String(value));
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  clear() {
    this.map.clear();
  }
}

export class FakeStorageEvent extends Event {
  key: string | null;
  constructor(key: string | null) {
    super("storage");
    this.key = key;
  }
}

export interface FakeWindow extends EventTarget {
  localStorage: MemoryStorage;
}

/** Installs a fresh `window` with an empty localStorage, and returns it. */
export function installFakeWindow(): FakeWindow {
  const win = new EventTarget() as FakeWindow;
  win.localStorage = new MemoryStorage();
  (globalThis as unknown as { window: FakeWindow }).window = win;
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = win.localStorage;
  return win;
}
