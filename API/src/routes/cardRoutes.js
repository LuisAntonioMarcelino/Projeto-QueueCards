import { Router } from "express";
import {
  listCards,
  listCardById,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
} from "../controllers/cardController.js";
import { validateCard, validateCardMove } from "../middlewares/validators/cardValidator.js";
import { validateId } from "../middlewares/validators/idValidator.js";

const router = Router();

router.get("/", listCards);
router.get("/:id", validateId, listCardById);
router.post("/", validateCard, createCard);
router.put("/:id", validateId, validateCard, updateCard);
router.patch("/:id/move", validateId, validateCardMove, moveCard);
router.delete("/:id", validateId, deleteCard);

export default router;
