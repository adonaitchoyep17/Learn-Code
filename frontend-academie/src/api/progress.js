import { apiRequest } from "./client.js";

export function getProgress() {
  return apiRequest("/me/progress", { auth: true });
}