import bcrypt from "bcrypt";
import {
  countUnusedRecoveryCodes,
  deleteRecoveryCodes,
  replaceRecoveryCodes,
} from "../models/recovery.model.js";
import {
  listLoginEvents,
  listSessions,
  revokeAllSessions,
  revokeOtherSessions,
  revokeSession,
} from "../models/session.model.js";
import {
  bumpTokenVersion,
  disableTotp,
  enableTotp,
  findAuthUserById,
  findUserById,
  savePendingTotpSecret,
  updatePassword,
  updateUserProfile,
} from "../models/user.model.js";
import { withTransaction } from "../config/db.js";
import { listUserProgress } from "../models/progress.model.js";
import {
  decryptSecret,
  encryptSecret,
  randomRecoveryCode,
  sha256,
} from "../utils/crypto.js";
import { errors } from "../utils/errors.js";
import {
  toAccountUser,
  toLoginEvent,
  toSession,
} from "../utils/serialize.js";
import { buildOtpauthUrl, generateTotpSecret, verifyTotp } from "../utils/totp.js";
import { env } from "../config/env.js";
import {
  parseLoginPassword,
  parseOptionalGrade,
  parsePassword,
  parseRequiredGrade,
  parseSeriesForGrade,
  parseTotpCode,
  requireString,
} from "../utils/validate.js";

const BCRYPT_ROUNDS = 12;

async function requireCurrentPassword(userId, password) {
  const user = await findAuthUserById(userId);
  if (!user) throw errors.unauthorized("Authentification requise.");
  const matches = await bcrypt.compare(password, user.password_hash);
  if (!matches) {
    throw errors.unauthorized("Mot de passe actuel incorrect.");
  }
  return user;
}

export async function getAccount(req, res) {
  const userRow = await findUserById(req.user.id);
  if (!userRow) throw errors.notFound("Compte introuvable.");

  const [sessions, events, progress, recoveryCodesRemaining] = await Promise.all([
    listSessions(req.user.id),
    listLoginEvents(req.user.id, 10),
    listUserProgress(req.user.id),
    countUnusedRecoveryCodes(req.user.id),
  ]);

  res.json({
    user: toAccountUser(userRow),
    security: {
      twoFactorEnabled: Boolean(userRow.totp_enabled),
      recoveryCodesRemaining,
      passwordChangedAt: toAccountUser(userRow).passwordChangedAt,
      lastLoginAt: toAccountUser(userRow).lastLoginAt,
    },
    sessions: sessions.map((session) => toSession(session, req.sessionId)),
    recentLogins: events.map(toLoginEvent),
    progress,
  });
}

export async function updateAccount(req, res) {
  const current = await findUserById(req.user.id);
  if (!current) throw errors.notFound("Compte introuvable.");

  const name =
    req.body?.name === undefined
      ? current.name
      : requireString(req.body.name, "name", { min: 2, max: 120 });
  let grade = current.grade;
  if (req.body?.grade !== undefined) {
    if (env.serviceId === "academie" && current.role === "student") {
      grade = parseRequiredGrade(req.body.grade);
    } else {
      grade = parseOptionalGrade(req.body.grade);
    }
  }
  let series = current.series ?? null;
  if (env.serviceId === "academie") {
    const seriesProvided = req.body?.series !== undefined;
    series = parseSeriesForGrade(grade, seriesProvided ? req.body.series : series, {
      required: current.role === "student" && (req.body?.grade !== undefined || seriesProvided),
    });
  } else {
    series = null;
  }

  const updated = await updateUserProfile(req.user.id, { name, grade, series });
  res.json({ user: toAccountUser(updated) });
}

export async function deleteAccount(req, res) {
  const password = parseLoginPassword(req.body?.password);
  const user = await requireCurrentPassword(req.user.id, password);

  await withTransaction(async (connection) => {
    await connection.execute(
      "DELETE FROM login_events WHERE user_id = ? OR email = ?",
      [user.id, user.email],
    );
    await connection.execute("DELETE FROM users WHERE id = ?", [user.id]);
  });

  res.json({
    ok: true,
    message: "Compte et données associées supprimés.",
  });
}

export async function changePassword(req, res) {
  const currentPassword = parsePassword(req.body?.currentPassword);
  const newPassword = parsePassword(req.body?.newPassword);
  if (currentPassword === newPassword) {
    throw errors.validation("Le nouveau mot de passe doit être différent de l'actuel.");
  }

  await requireCurrentPassword(req.user.id, currentPassword);
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await updatePassword(req.user.id, passwordHash);
  await revokeAllSessions(req.user.id);

  res.json({
    ok: true,
    message: "Mot de passe mis à jour. Reconnecte-toi sur tes autres appareils.",
  });
}

export async function getSessions(req, res) {
  const sessions = await listSessions(req.user.id);
  res.json({
    sessions: sessions.map((session) => toSession(session, req.sessionId)),
  });
}

export async function deleteSession(req, res) {
  const sessionId = requireString(req.params.id, "id", { min: 8, max: 36 });
  const revoked = await revokeSession(sessionId, req.user.id);
  if (!revoked) throw errors.notFound("Session introuvable.");
  res.json({ ok: true });
}

export async function revokeOthers(req, res) {
  if (!req.sessionId) {
    await bumpTokenVersion(req.user.id);
    await revokeAllSessions(req.user.id);
  } else {
    await revokeOtherSessions(req.user.id, req.sessionId);
  }
  res.json({ ok: true });
}

export async function setupTwoFactor(req, res) {
  const user = await findAuthUserById(req.user.id);
  if (!user) throw errors.notFound("Compte introuvable.");
  if (user.totp_enabled) {
    throw errors.conflict("La double authentification est déjà activée.");
  }

  const secret = generateTotpSecret();
  await savePendingTotpSecret(user.id, encryptSecret(secret));

  res.json({
    secret,
    otpauthUrl: buildOtpauthUrl({ secret, email: user.email, issuer: env.totpIssuer }),
  });
}

export async function enableTwoFactor(req, res) {
  const code = parseTotpCode(req.body?.code);
  const user = await findAuthUserById(req.user.id);
  if (!user) throw errors.notFound("Compte introuvable.");
  if (user.totp_enabled) {
    throw errors.conflict("La double authentification est déjà activée.");
  }
  if (!user.totp_pending_secret_enc) {
    throw errors.validation("Commence par générer un secret 2FA.");
  }

  const secret = decryptSecret(user.totp_pending_secret_enc);
  if (!verifyTotp(secret, code)) {
    throw errors.unauthorized("Code de vérification incorrect.");
  }

  const recoveryCodes = Array.from({ length: 8 }, () => randomRecoveryCode());
  await enableTotp(user.id, encryptSecret(secret));
  await replaceRecoveryCodes(
    user.id,
    recoveryCodes.map((item) => sha256(item)),
  );

  res.json({
    enabled: true,
    recoveryCodes,
  });
}

export async function disableTwoFactor(req, res) {
  const password = parsePassword(req.body?.password);
  const code = parseTotpCode(req.body?.code);
  const user = await requireCurrentPassword(req.user.id, password);
  if (!user.totp_enabled || !user.totp_secret_enc) {
    throw errors.validation("La double authentification n'est pas activée.");
  }

  const secret = decryptSecret(user.totp_secret_enc);
  if (!verifyTotp(secret, code)) {
    throw errors.unauthorized("Code de vérification incorrect.");
  }

  await disableTotp(user.id);
  await deleteRecoveryCodes(user.id);
  await revokeAllSessions(user.id);

  res.json({ enabled: false });
}

export async function regenerateRecoveryCodes(req, res) {
  const password = parsePassword(req.body?.password);
  const code = parseTotpCode(req.body?.code);
  const user = await requireCurrentPassword(req.user.id, password);
  if (!user.totp_enabled || !user.totp_secret_enc) {
    throw errors.validation("La double authentification n'est pas activée.");
  }

  const secret = decryptSecret(user.totp_secret_enc);
  if (!verifyTotp(secret, code)) {
    throw errors.unauthorized("Code de vérification incorrect.");
  }

  const recoveryCodes = Array.from({ length: 8 }, () => randomRecoveryCode());
  await replaceRecoveryCodes(
    user.id,
    recoveryCodes.map((item) => sha256(item)),
  );

  res.json({ recoveryCodes });
}
