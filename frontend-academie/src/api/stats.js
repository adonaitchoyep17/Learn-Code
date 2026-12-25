import { apiRequest } from "./client.js";

export function getSiteStats() {
  return apiRequest("/stats");
}
