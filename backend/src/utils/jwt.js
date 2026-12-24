import jwt from "jsonwebtoken";
import { env, assertJwtSecret } from "../config/env.js";

export function signToken(user) {
  assertJwtSecret();
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyToken(token) {
  assertJwtSecret();
  return jwt.verify(token, env.jwtSecret);
}
