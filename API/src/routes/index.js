import { Router } from "express";
import userRoutes from "./userRoutes.js";
import projectRoutes from "./projectRoutes.js";
import queueRoutes from "./queueRoutes.js";
import cardRoutes from "./cardRoutes.js";
import priorityRoutes from "./priorityRoutes.js";
import { authMiddleware } from "../middlewares/auth.js";

const router = Router();

router.use("/users", userRoutes);
router.use("/projects", authMiddleware, projectRoutes);
router.use("/queues", authMiddleware, queueRoutes);
router.use("/cards", authMiddleware, cardRoutes);
router.use("/priorities", authMiddleware, priorityRoutes);

export default router;
