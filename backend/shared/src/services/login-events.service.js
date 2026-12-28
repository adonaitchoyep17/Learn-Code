import { env } from "../config/env.js";
import { deleteExpiredLoginEvents } from "../models/session.model.js";

const PURGE_MIN_INTERVAL_MS = 60_000;
let lastPurgeAt = 0;
let inFlight = null;

export function loginEventRetentionDays() {
  return env.loginEventRetentionDays;
}

export async function purgeExpiredLoginEvents({ force = false } = {}) {
  const now = Date.now();
  if (!force && now - lastPurgeAt < PURGE_MIN_INTERVAL_MS) {
    return { deleted: 0, skipped: true, retentionDays: env.loginEventRetentionDays };
  }
  if (inFlight) {
    return inFlight;
  }

  inFlight = (async () => {
    const deleted = await deleteExpiredLoginEvents(env.loginEventRetentionDays);
    lastPurgeAt = Date.now();
    return { deleted, skipped: false, retentionDays: env.loginEventRetentionDays };
  })();

  try {
    return await inFlight;
  } finally {
    inFlight = null;
  }
}

export async function maybePurgeExpiredLoginEvents() {
  try {
    return await purgeExpiredLoginEvents();
  } catch (error) {
    console.error("Purge des journaux de connexion impossible :", error.message);
    return { deleted: 0, skipped: true, retentionDays: env.loginEventRetentionDays };
  }
}

export function resetLoginEventPurgeState() {
  lastPurgeAt = 0;
  inFlight = null;
}
