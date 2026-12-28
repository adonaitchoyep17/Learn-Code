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

function readClientPrerenderStore() {
  if (typeof window === "undefined") return null;
  if (window.__ACADEMIE_DATA__ && typeof window.__ACADEMIE_DATA__ === "object") {
    return window.__ACADEMIE_DATA__;
  }
  const node = document.getElementById("academie-data");
  if (!node) return null;
  try {
    const parsed = JSON.parse(node.textContent || "null");
    if (parsed && typeof parsed === "object") {
      window.__ACADEMIE_DATA__ = parsed;
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export function readPrerenderData(key) {
  if (!key) return undefined;
  if (store?.has(key)) return store.get(key);
  const data = readClientPrerenderStore();
  if (data && Object.hasOwn(data, key)) {
    return data[key];
  }
  return undefined;
}
