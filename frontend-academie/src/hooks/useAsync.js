import { useEffect, useState } from "react";
import { ApiError } from "../api/client.js";
import { boot } from "../ssr/boot.js";
import { readPrerenderData } from "../ssr/cache.js";

function notFoundError() {
  return new ApiError("Page introuvable.", "NOT_FOUND", 404);
}

function initialState(cacheKey) {
  const cached = readPrerenderData(cacheKey);
  if (cached !== undefined) return { data: cached, error: null, loading: false };
  // Document servi comme 404.html : aligner l'état initial sur NotFoundPage.
  if (boot.notFoundShell) {
    return { data: null, error: notFoundError(), loading: false };
  }
  return { data: null, error: null, loading: true };
}

export function useAsync(factory, deps, cacheKey) {
  const [state, setState] = useState(() => initialState(cacheKey));

  useEffect(() => {
    const cached = readPrerenderData(cacheKey);
    if (cached !== undefined) {
      setState({ data: cached, error: null, loading: false });
    } else if (boot.notFoundShell) {
      setState({ data: null, error: notFoundError(), loading: false });
      return undefined;
    }

    let active = true;
    if (cached === undefined) {
      setState({ data: null, error: null, loading: true });
    }
    factory()
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (!active) return;
        if (cached !== undefined) return;
        setState({ data: null, error, loading: false });
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
