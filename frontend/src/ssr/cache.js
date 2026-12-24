let store = null;

export function beginPrerenderCache() {
  store = new Map();
}

export function endPrerenderCache() {
  store = null;
}

export function snapshotPrerenderCache() {
  return store ? Object.fromEntries(store.entries()) : {};
}

export function setPrerenderData(key, value) {
  if (store) store.set(key, value);
}

export function readPrerenderData(key) {
  if (!key) return undefined;
  if (store?.has(key)) return store.get(key);
  if (typeof window !== "undefined" && window.__LC_DATA__ && Object.hasOwn(window.__LC_DATA__, key)) {
    return window.__LC_DATA__[key];
  }
  return undefined;
}
