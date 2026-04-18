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

export const validateQueue = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Nome da fila é obrigatório!")
    .isLength({ max: 255 })
    .withMessage("Nome deve ter no máximo 255 caracteres!"),

  handleValidation,
];
