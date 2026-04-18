import { Router } from "express";
import { listPriorities } from "../controllers/priorityController.js";

const router = Router();

router.get("/", listPriorities);

export default router;
