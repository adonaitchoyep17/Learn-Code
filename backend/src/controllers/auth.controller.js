import bcrypt from "bcrypt";
import { createUser, findUserByEmail } from "../models/user.model.js";
import { errors } from "../utils/errors.js";
import { signToken } from "../utils/jwt.js";
import { toPublicUser } from "../utils/serialize.js";
import {
  parseEmail,
  parseOptionalGrade,
  parsePassword,
  requireString,
} from "../utils/validate.js";

const BCRYPT_ROUNDS = 10;

export async function register(req, res) {
  const name = requireString(req.body?.name, "name", { min: 2, max: 120 });
  const email = parseEmail(req.body?.email);
  const password = parsePassword(req.body?.password);
  const grade = parseOptionalGrade(req.body?.grade);

  const existing = await findUserByEmail(email);
  if (existing) {
    throw errors.conflict("Un compte existe déjà avec cette adresse e-mail.");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const userRow = await createUser({
    name,
    email,
    passwordHash,
    role: "student",
    grade,
  });
  const user = toPublicUser(userRow);
  const token = signToken(user);

  res.status(201).json({ token, user });
}

export async function login(req, res) {
  const email = parseEmail(req.body?.email);
  const password = parsePassword(req.body?.password);

  const userRow = await findUserByEmail(email);
  if (!userRow) {
    throw errors.unauthorized("E-mail ou mot de passe incorrect.");
  }

  const matches = await bcrypt.compare(password, userRow.password_hash);
  if (!matches) {
    throw errors.unauthorized("E-mail ou mot de passe incorrect.");
  }

  const user = toPublicUser(userRow);
  const token = signToken(user);
  res.json({ token, user });
}

export async function me(req, res) {
  res.json({ user: req.user });
}
