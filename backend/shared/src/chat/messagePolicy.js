const LINK_OR_CONTACT =
  /(https?:\/\/|www\.|[\w.+-]+@[\w-]+\.[a-z]{2,}|\b\d(?:[\s.-]*\d){7,}\b)/i;

export function normalizeChatText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export function chatDisplayName(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "Élève";
  if (parts.length === 1) return parts[0].slice(0, 40);
  const initial = parts[parts.length - 1].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 40)} ${initial}.`;
}

const GRADE_LABELS = {
  "6e": "6e",
  "5e": "5e",
  "4e": "4e",
  "3e": "3e",
  "2nde": "2nde",
  "1ere": "1ère",
  terminale: "Terminale",
};

export function roomLabel(grade, series) {
  if (!grade) return "Classe";
  const label = GRADE_LABELS[grade] || grade;
  if (!series) return label;
  return `${label} ${String(series).toUpperCase()}`;
}

export function seriesKey(series) {
  return series ? String(series) : "";
}

function hasBannedWord(normalizedBody, word) {
  const needle = normalizeChatText(word).trim();
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(normalizedBody);
}

export function inspectChatMessage(raw, { maxLength, bannedWords }) {
  const body = String(raw ?? "")
    .replace(/\s+/g, " ")
    .trim();

  if (!body) {
    return { ok: false, reason: "empty", message: "Écris un message avant de l'envoyer." };
  }
  if (body.length > maxLength) {
    return {
      ok: false,
      reason: "too_long",
      message: `Le message ne peut pas dépasser ${maxLength} caractères.`,
    };
  }
  if (LINK_OR_CONTACT.test(body)) {
    return {
      ok: false,
      reason: "link",
      message: "Les liens, e-mails et numéros de téléphone ne sont pas autorisés dans le chat.",
    };
  }

  const normalized = normalizeChatText(body);
  const hit = (bannedWords || []).find((word) => hasBannedWord(normalized, word));
  if (hit) {
    return {
      ok: false,
      reason: "banned",
      message: "Ce message contient un mot interdit. Il n'a pas été envoyé.",
      word: hit,
    };
  }

  return { ok: true, body };
}
