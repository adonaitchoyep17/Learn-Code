import bcrypt from "bcrypt";
import { env } from "../config/env.js";
import { consumeRecoveryCode } from "../models/recovery.model.js";
import {
  insertLoginEvent,
  revokeSession,
} from "../models/session.model.js";
import {
  createUser,
  findAuthUserById,
  findUserByEmail,
  recordFailedLogin,
  recordSuccessfulLogin,
} from "../models/user.model.js";
import { issueAuthSession } from "../services/auth-session.service.js";
import { maybePurgeExpiredLoginEvents } from "../services/login-events.service.js";
import { decryptSecret, sha256 } from "../utils/crypto.js";
import { errors } from "../utils/errors.js";
import { signTwoFactorToken, verifyToken } from "../utils/jwt.js";
import { getRequestMeta } from "../utils/requestMeta.js";
import { toPublicUser } from "../utils/serialize.js";
import { verifyTotp } from "../utils/totp.js";
import {
  parseEmail,
  parseLoginPassword,
  parseOptionalGrade,
  parsePassword,
  parseRequiredGrade,
  parseSeriesForGrade,
  parseTotpCode,
  requireString,
} from "../utils/validate.js";

const BCRYPT_ROUNDS = 12;
const DUMMY_HASH = bcrypt.hashSync("LearnCodeDummy1", BCRYPT_ROUNDS);

function isLocked(user) {
  return user.locked_until && new Date(user.locked_until).getTime() > Date.now();
}

async function failLogin(user, email, meta) {
  if (user) {
    await recordFailedLogin(user.id, {
      maxFailures: env.loginMaxFailures,
      lockMinutes: env.loginLockMinutes,
    });
  }
  await insertLoginEvent({
    userId: user?.id ?? null,
    email,
    success: false,
    ip: meta.ip,
    userAgent: meta.userAgent,
  });
  await maybePurgeExpiredLoginEvents();
}

export async function register(req, res) {
  const name = requireString(req.body?.name, "name", { min: 2, max: 120 });
  const email = parseEmail(req.body?.email);
  const password = parsePassword(req.body?.password);
  const grade =
    env.serviceId === "academie"
      ? parseRequiredGrade(req.body?.grade)
      : parseOptionalGrade(req.body?.grade);
  const series =
    env.serviceId === "academie"
      ? parseSeriesForGrade(grade, req.body?.series, { required: true })
      : null;

  const existing = await findUserByEmail(email);
  if (existing) {
    throw errors.conflict("Impossible de créer un compte avec ces informations.");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const userRow = await createUser({
    name,
    email,
    passwordHash,
    role: "student",
    grade,
    series,
  });
  const meta = getRequestMeta(req);
  await recordSuccessfulLogin(userRow.id);
  const fresh = await findAuthUserById(userRow.id);
  const session = await issueAuthSession(fresh, meta);
  await insertLoginEvent({
    userId: fresh.id,
    email,
    success: true,
    ip: meta.ip,
    userAgent: meta.userAgent,
  });
  await maybePurgeExpiredLoginEvents();

  res.status(201).json({ token: session.token, user: session.user });
}

export async function login(req, res) {
  const email = parseEmail(req.body?.email);
  const password = parseLoginPassword(req.body?.password);
  const meta = getRequestMeta(req);
  const userRow = await findUserByEmail(email);

  const matches = await bcrypt.compare(password, userRow?.password_hash || DUMMY_HASH);
  if (!userRow || !matches) {
    await failLogin(userRow, email, meta);
    throw errors.unauthorized("E-mail ou mot de passe incorrect.");
  }

  if (userRow.suspended_at) {
    throw errors.forbidden("Compte suspendu.");
  }

  if (isLocked(userRow)) {
    await insertLoginEvent({
      userId: userRow.id,
      email,
      success: false,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
    await maybePurgeExpiredLoginEvents();
    throw errors.unauthorized("Compte temporairement verrouillé. Réessaie plus tard.");
  }

  if (userRow.totp_enabled) {
    return res.json({
      requiresTwoFactor: true,
      twoFactorToken: signTwoFactorToken(userRow),
    });
  }

  await recordSuccessfulLogin(userRow.id);
  const fresh = await findAuthUserById(userRow.id);
  const session = await issueAuthSession(fresh, meta);
  await insertLoginEvent({
    userId: fresh.id,
    email,
    success: true,
    ip: meta.ip,
    userAgent: meta.userAgent,
  });
  await maybePurgeExpiredLoginEvents();

  res.json({ token: session.token, user: session.user });
}

export async function verifyTwoFactor(req, res) {
  const twoFactorToken = requireString(req.body?.twoFactorToken, "twoFactorToken", {
    min: 10,
    max: 2000,
  });
  const code = parseTotpCode(req.body?.code);
  const meta = getRequestMeta(req);

  let payload;
  try {
    payload = verifyToken(twoFactorToken);
  } catch {
    throw errors.unauthorized("Jeton 2FA invalide ou expiré.");
  }
  if (payload.typ !== "2fa") {
    throw errors.unauthorized("Jeton 2FA invalide ou expiré.");
  }

  const userRow = await findAuthUserById(Number(payload.sub));
  if (!userRow || !userRow.totp_enabled || !userRow.totp_secret_enc) {
    throw errors.unauthorized("Jeton 2FA invalide ou expiré.");
  }
  if (userRow.suspended_at) {
    throw errors.forbidden("Compte suspendu.");
  }
  if (isLocked(userRow)) {
    throw errors.unauthorized("Compte temporairement verrouillé. Réessaie plus tard.");
  }

  const secret = decryptSecret(userRow.totp_secret_enc);
  const totpOk = verifyTotp(secret, code);
  const recoveryOk = totpOk
    ? false
    : await consumeRecoveryCode(userRow.id, sha256(code.toUpperCase()));

  if (!totpOk && !recoveryOk) {
    await failLogin(userRow, userRow.email, meta);
    throw errors.unauthorized("Code de vérification incorrect.");
  }

  await recordSuccessfulLogin(userRow.id);
  const fresh = await findAuthUserById(userRow.id);
  const session = await issueAuthSession(fresh, meta);
  await insertLoginEvent({
    userId: fresh.id,
    email: fresh.email,
    success: true,
    ip: meta.ip,
    userAgent: meta.userAgent,
  });
  await maybePurgeExpiredLoginEvents();

  res.json({ token: session.token, user: session.user });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

export async function logout(req, res) {
  if (req.sessionId) {
    await revokeSession(req.sessionId, req.user.id);
  }
  res.json({ ok: true });
}

export { toPublicUser };
