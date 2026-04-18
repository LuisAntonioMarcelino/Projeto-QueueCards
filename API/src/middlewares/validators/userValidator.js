import { body, validationResult } from "express-validator";

export const validateRegister = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Nome é obrigatório!")
    .isLength({ max: 255 })
    .withMessage("Nome deve ter no máximo 255 caracteres!"),

  body("password")
    .notEmpty()
    .withMessage("Senha é obrigatória!")
    .isLength({ min: 6, max: 60 })
    .withMessage("Senha deve ter entre 6 e 60 caracteres!"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email é obrigatório!")
    .isEmail()
    .withMessage("Email inválido!")
    .isLength({ max: 255 })
    .withMessage("Email deve ter no máximo 255 caracteres!"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ message: errors.array()[0].msg });
    }
    next();
  },
];

export const validateLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email é obrigatório!")
    .isEmail()
    .withMessage("Email inválido!")
    .isLength({ max: 255 })
    .withMessage("Email deve ter no máximo 255 caracteres!"),

  body("password").notEmpty().withMessage("Senha é obrigatória!"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .json({ message: errors.array()[0].msg });
    }
    next();
  },
];
