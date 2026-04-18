import jwt from "jsonwebtoken";
import {
  addToBlacklist,
  isBlacklisted,
  cleanExpiredTokens,
} from "../repositories/tokenRepository.js";

export async function invalidateToken(token) {
  const decoded = jwt.decode(token);
  const expires_at = new Date(decoded.exp * 1000);
  await addToBlacklist(token, expires_at);
}

export async function isTokenBlacklisted(token) {
  return await isBlacklisted(token);
}

export async function purgeExpiredTokens() {
  await cleanExpiredTokens();
}
