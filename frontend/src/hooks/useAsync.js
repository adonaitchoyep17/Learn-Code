import { useEffect, useState } from "react";
import { readPrerenderData } from "../ssr/cache.js";

function initialState(cacheKey) {
  const cached = readPrerenderData(cacheKey);
  if (cached !== undefined) return { data: cached, error: null, loading: false };
  return { data: null, error: null, loading: true };
}

export function useAsync(factory, deps, cacheKey) {
  const [state, setState] = useState(() => initialState(cacheKey));

  useEffect(() => {
    const cached = readPrerenderData(cacheKey);
    if (cached !== undefined) {
      setState({ data: cached, error: null, loading: false });
      return undefined;
    }

    let active = true;
    setState({ data: null, error: null, loading: true });
    factory()
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (active) setState({ data: null, error, loading: false });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
