import { createContext, useContext } from "react";

export const SeoContext = createContext(null);

export function useSeoBag() {
  return useContext(SeoContext);
}
