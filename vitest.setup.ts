// 测试环境 localStorage 垫片：zustand persist 依赖它。
const store: Record<string, string> = {};

const localStorageShim: Storage = {
  getItem: (key: string) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null),
  setItem: (key: string, value: string) => {
    store[key] = String(value);
  },
  removeItem: (key: string) => {
    delete store[key];
  },
  clear: () => {
    for (const key of Object.keys(store)) delete store[key];
  },
  key: (index: number) => Object.keys(store)[index] ?? null,
  get length() {
    return Object.keys(store).length;
  },
};

(globalThis as unknown as { localStorage: Storage }).localStorage = localStorageShim;
