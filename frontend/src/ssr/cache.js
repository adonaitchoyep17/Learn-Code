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
  const data = readWindowData();
  if (data && Object.hasOwn(data, key)) {
    return data[key];
  }
  return undefined;
}

function readWindowData() {
  if (typeof window === "undefined") return null;
  if (window.__LC_DATA__) return window.__LC_DATA__;
  const node = document.getElementById("lc-data");
  if (!node?.textContent) return null;
  try {
    window.__LC_DATA__ = JSON.parse(node.textContent);
    return window.__LC_DATA__;
  } catch {
    return null;
  }
}
