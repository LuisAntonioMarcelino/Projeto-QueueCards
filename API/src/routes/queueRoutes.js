import { Router } from "express";
import {
  listQueues,
  listQueueById,
  createQueue,
  updateQueue,
  deleteQueue,
} from "../controllers/queueController.js";
import { validateQueue } from "../middlewares/validators/queueValidator.js";
import { validateId } from "../middlewares/validators/idValidator.js";

const router = Router();

router.get("/", listQueues);
router.get("/:id", validateId, listQueueById);
router.post("/", validateQueue, createQueue);
router.put("/:id", validateId, validateQueue, updateQueue);
router.delete("/:id", validateId, deleteQueue);

export default router;
