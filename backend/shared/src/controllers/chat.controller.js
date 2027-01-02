import { env } from "../config/env.js";
import {
  chatDisplayName,
  inspectChatMessage,
  roomLabel,
  seriesKey,
} from "../chat/messagePolicy.js";
import {
  addBlock,
  countRecentSends,
  ensureRoom,
  findClassmate,
  findMessageById,
  insertMessage,
  insertModerationLog,
  insertReport,
  isBlocked,
  listBannedWords,
  listBlocks,
  listClassmates,
  listDirectMessages,
  listModerationLog,
  listOpenReports,
  listSuspendedStudents,
  listRoomMessages,
  markReportsReviewed,
  removeBlock,
  setMessageStatus,
  setSuspended,
} from "../models/chat.model.js";
import { findUserById } from "../models/user.model.js";
import { AppError, errors } from "../utils/errors.js";
import { toIso } from "../utils/serialize.js";

const RULES = [
  "Le chat est réservé aux élèves de ta classe. Reste poli.",
  "N'écris jamais ton nom complet, ton adresse, ton téléphone ou ton e-mail.",
  "Les liens, les images et les mots insultants sont refusés.",
  "Tu peux signaler un message et bloquer un élève qui t'importune.",
  "Un adulte modérateur peut masquer un message et suspendre un compte.",
];

function requireStudentClass(user) {
  if (user.role === "admin" && !user.grade) {
    throw errors.forbidden("Le salon est réservé aux élèves d'une classe.");
  }
  if (!user.grade) {
    throw errors.forbidden("Choisis ta classe pour accéder au chat.");
  }
  return { grade: user.grade, series: user.series || null };
}

function parseSince(value) {
  if (value === undefined || value === null || value === "") return 0;
  const since = Number(value);
  if (!Number.isInteger(since) || since < 0) {
    throw errors.validation("Le paramètre since est invalide.");
  }
  return since;
}

function parseId(value, label) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw errors.validation(`${label} est invalide.`);
  }
  return id;
}

function publicMessage(row, viewerId) {
  const hidden = row.status === "hidden";
  return {
    id: row.id,
    body: hidden ? "Message masqué par la modération." : row.body,
    hidden,
    mine: row.sender_id === viewerId,
    author: {
      id: row.sender_id,
      displayName: chatDisplayName(row.sender_name),
    },
    createdAt: toIso(row.created_at),
  };
}

async function assertCanSend(user) {
  if (user.suspendedAt) {
    throw errors.forbidden("Compte suspendu.");
  }
  const recent = await countRecentSends(user.id, env.chatRateLimitWindowMs);
  if (recent >= env.chatRateLimitMax) {
    throw new AppError(429, "RATE_LIMIT", "Tu envoies des messages trop vite. Attends un moment.");
  }
}

async function checkedBody(user, raw) {
  const bannedWords = await listBannedWords();
  const inspected = inspectChatMessage(raw, {
    maxLength: env.chatMessageMaxLength,
    bannedWords,
  });
  if (!inspected.ok) {
    if (inspected.reason === "banned") {
      await insertModerationLog({
        actorId: user.id,
        action: "filter_block",
        targetType: "user",
        targetId: user.id,
        detail: "mot interdit",
      });
    }
    throw errors.validation(inspected.message);
  }
  return inspected.body;
}

function canReadMessage(user, message) {
  if (user.role === "admin") return true;
  if (message.room_id) {
    return (
      message.room_grade === user.grade &&
      (message.room_series_key || "") === seriesKey(user.series)
    );
  }
  return message.sender_id === user.id || message.recipient_id === user.id;
}

export async function getChatRoom(req, res) {
  const place = requireStudentClass(req.user);
  const room = await ensureRoom(place.grade, seriesKey(place.series));
  res.json({
    room: {
      id: room.id,
      grade: place.grade,
      series: place.series,
      label: roomLabel(place.grade, place.series),
    },
    rules: RULES,
    pollMs: 4000,
    maxLength: env.chatMessageMaxLength,
  });
}

export async function getRoomMessages(req, res) {
  const place = requireStudentClass(req.user);
  const room = await ensureRoom(place.grade, seriesKey(place.series));
  const rows = await listRoomMessages(room.id, parseSince(req.query.since));
  res.json({ data: rows.map((row) => publicMessage(row, req.user.id)) });
}

export async function postRoomMessage(req, res) {
  const place = requireStudentClass(req.user);
  await assertCanSend(req.user);
  const body = await checkedBody(req.user, req.body?.body);
  const room = await ensureRoom(place.grade, seriesKey(place.series));
  const saved = await insertMessage({ roomId: room.id, senderId: req.user.id, body });
  res.status(201).json({ message: publicMessage(saved, req.user.id) });
}

export async function getPeers(req, res) {
  const place = requireStudentClass(req.user);
  const rows = await listClassmates(place.grade, place.series, req.user.id);
  const blocks = await listBlocks(req.user.id);
  const blocked = new Set(blocks.map((row) => row.id));
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      displayName: chatDisplayName(row.name),
      blocked: blocked.has(row.id),
    })),
  });
}

async function requirePeer(user, peerId) {
  const place = requireStudentClass(user);
  if (peerId === user.id) {
    throw errors.validation("Tu ne peux pas t'écrire à toi-même.");
  }
  const peer = await findClassmate(peerId, place.grade, place.series);
  if (!peer || peer.suspended_at) {
    throw errors.notFound("Élève introuvable dans ta classe.");
  }
  return peer;
}

export async function getDirectMessages(req, res) {
  const peerId = parseId(req.params.userId, "Élève");
  await requirePeer(req.user, peerId);
  const rows = await listDirectMessages(req.user.id, peerId, parseSince(req.query.since));
  res.json({ data: rows.map((row) => publicMessage(row, req.user.id)) });
}

export async function postDirectMessage(req, res) {
  const peerId = parseId(req.params.userId, "Élève");
  const peer = await requirePeer(req.user, peerId);
  await assertCanSend(req.user);
  if (await isBlocked(peer.id, req.user.id)) {
    throw errors.forbidden("Tu ne peux pas écrire à cet élève.");
  }
  if (await isBlocked(req.user.id, peer.id)) {
    throw errors.forbidden("Débloque cet élève avant de lui écrire.");
  }
  const body = await checkedBody(req.user, req.body?.body);
  const saved = await insertMessage({
    senderId: req.user.id,
    recipientId: peer.id,
    body,
  });
  res.status(201).json({ message: publicMessage(saved, req.user.id) });
}

export async function getBlocks(req, res) {
  requireStudentClass(req.user);
  const rows = await listBlocks(req.user.id);
  res.json({
    data: rows.map((row) => ({ id: row.id, displayName: chatDisplayName(row.name) })),
  });
}

export async function postBlock(req, res) {
  const peerId = parseId(req.body?.userId, "Élève");
  const peer = await requirePeer(req.user, peerId);
  await addBlock(req.user.id, peer.id);
  res.status(201).json({ ok: true });
}

export async function deleteBlock(req, res) {
  const peerId = parseId(req.params.userId, "Élève");
  await requirePeer(req.user, peerId);
  await removeBlock(req.user.id, peerId);
  res.json({ ok: true });
}

export async function postReport(req, res) {
  const messageId = parseId(req.params.id, "Message");
  const reason = String(req.body?.reason || "")
    .replace(/\s+/g, " ")
    .trim();
  if (reason.length < 3 || reason.length > 200) {
    throw errors.validation("Indique un motif de signalement (3 à 200 caractères).");
  }
  const message = await findMessageById(messageId);
  if (!message || message.status === "deleted" || !canReadMessage(req.user, message)) {
    throw errors.notFound("Message introuvable.");
  }
  if (message.sender_id === req.user.id) {
    throw errors.validation("Tu ne peux pas signaler ton propre message.");
  }
  try {
    await insertReport({ messageId, reporterId: req.user.id, reason });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw errors.conflict("Tu as déjà signalé ce message.");
    }
    throw error;
  }
  res.status(201).json({ ok: true });
}

export async function getAdminReports(_req, res) {
  const rows = await listOpenReports();
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      reason: row.reason,
      createdAt: toIso(row.created_at),
      reporterName: chatDisplayName(row.reporter_name),
      message: {
        id: row.message_id,
        body: row.message_status === "deleted" ? "" : row.body,
        status: row.message_status,
        senderId: row.sender_id,
        senderName: chatDisplayName(row.sender_name),
        roomId: row.room_id,
        recipientId: row.recipient_id,
      },
    })),
  });
}

export async function hideAdminMessage(req, res) {
  const messageId = parseId(req.params.id, "Message");
  const message = await findMessageById(messageId);
  if (!message || message.status === "deleted") {
    throw errors.notFound("Message introuvable.");
  }
  await setMessageStatus(messageId, "hidden");
  await markReportsReviewed(messageId);
  await insertModerationLog({
    actorId: req.user.id,
    action: "hide_message",
    targetType: "message",
    targetId: messageId,
    detail: "message masqué",
  });
  res.json({ ok: true });
}

export async function deleteAdminMessage(req, res) {
  const messageId = parseId(req.params.id, "Message");
  const message = await findMessageById(messageId);
  if (!message) {
    throw errors.notFound("Message introuvable.");
  }
  await setMessageStatus(messageId, "deleted", { clearBody: true });
  await markReportsReviewed(messageId);
  await insertModerationLog({
    actorId: req.user.id,
    action: "delete_message",
    targetType: "message",
    targetId: messageId,
    detail: "message supprimé",
  });
  res.json({ ok: true });
}

export async function suspendAdminUser(req, res) {
  const userId = parseId(req.params.id, "Compte");
  if (userId === req.user.id) {
    throw errors.validation("Tu ne peux pas suspendre ton propre compte.");
  }
  const target = await findUserById(userId);
  if (!target) throw errors.notFound("Compte introuvable.");
  if (target.role === "admin") {
    throw errors.forbidden("Un compte admin ne peut pas être suspendu ici.");
  }
  await setSuspended(userId, true);
  await insertModerationLog({
    actorId: req.user.id,
    action: "suspend_user",
    targetType: "user",
    targetId: userId,
    detail: "compte suspendu",
  });
  res.json({ ok: true });
}

export async function unsuspendAdminUser(req, res) {
  const userId = parseId(req.params.id, "Compte");
  const target = await findUserById(userId);
  if (!target) throw errors.notFound("Compte introuvable.");
  await setSuspended(userId, false);
  await insertModerationLog({
    actorId: req.user.id,
    action: "unsuspend_user",
    targetType: "user",
    targetId: userId,
    detail: "compte réactivé",
  });
  res.json({ ok: true });
}

export async function getAdminSuspended(_req, res) {
  const rows = await listSuspendedStudents();
  res.json({
    data: rows.map((row) => ({ id: row.id, displayName: chatDisplayName(row.name) })),
  });
}

export async function getAdminLog(_req, res) {
  const rows = await listModerationLog();
  res.json({
    data: rows.map((row) => ({
      id: row.id,
      action: row.action,
      targetType: row.target_type,
      targetId: row.target_id,
      detail: row.detail,
      actorName: row.actor_name ? chatDisplayName(row.actor_name) : "Système",
      createdAt: toIso(row.created_at),
    })),
  });
}
