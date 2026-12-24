import { apiRequest } from "./client.js";

export function getProgress() {
  return apiRequest("/progress", { auth: true });
}
