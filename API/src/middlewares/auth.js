import jwt from "jsonwebtoken";
import { isTokenBlacklisted } from "../services/tokenService.js";
import logger from "../config/logger.js";

export async function authMiddleware(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    logger.warn(`Acesso sem token - IP: ${req.ip} - Rota: ${req.path}`);
    return res.status(401).json({ message: "Acesso negado!" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const blacklisted = await isTokenBlacklisted(token);
    if (blacklisted) {
      logger.warn(`Token blacklistado - IP: ${req.ip} - Rota: ${req.path}`);
      return res.status(401).json({ message: "Acesso negado!" });
    }

    req.user = decoded;
    next();
  } catch (err) {
    logger.warn(`Token inválido - IP: ${req.ip} - Rota: ${req.path}`);
    return res.status(401).json({ message: "Acesso negado!" });
  }
}
