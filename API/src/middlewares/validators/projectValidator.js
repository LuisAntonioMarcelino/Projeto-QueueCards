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

export const validateProject = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Nome do projeto é obrigatório!")
    .isLength({ max: 255 })
    .withMessage("Nome deve ter no máximo 255 caracteres!"),

  body("description")
    .optional()
    .isLength({ max: 65000 })
    .withMessage("Descrição muito longa!"),

  handleValidation,
];
