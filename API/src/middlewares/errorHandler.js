import logger from "../config/logger.js";

export function errorHandler(err, req, res, next) {
  if (err.type === "entity.too.large") {
    logger.warn(`Payload muito grande - IP: ${req.ip} - Rota: ${req.path}`);
    return res.status(413).json({ message: "Acesso negado!" });
  }

  logger.error(`${err.message} - Rota: ${req.path}`);
  return res.status(500).json({ message: "Erro interno do servidor!" });
}
