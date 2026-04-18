import { body, validationResult } from "express-validator";

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res
      .status(400)
      .json({ message: errors.array()[0].msg });
  }
  next();
};

export const validateCardMove = [
  body("queue_id")
    .notEmpty().withMessage("Fila de destino é obrigatória!")
    .isInt({ min: 1 }).withMessage("Fila inválida!"),

  body("position")
    .notEmpty().withMessage("Posição é obrigatória!")
    .isInt({ min: 0 }).withMessage("Posição inválida!"),

  handleValidation,
];

export const validateCard = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Título do card é obrigatório!")
    .isLength({ max: 255 })
    .withMessage("Título deve ter no máximo 255 caracteres!"),

  body("description")
    .optional()
    .isLength({ max: 65000 })
    .withMessage("Descrição muito longa!"),

  handleValidation,
];
