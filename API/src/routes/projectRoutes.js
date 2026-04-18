import { Router } from "express";
import {
  listProjects,
  listProjectById,
  createProject,
  updateProject,
  deleteProject,
  getMyRole,
} from "../controllers/projectController.js";
import {
  listMembers,
  addMember,
  updateMember,
  deleteMember,
} from "../controllers/memberController.js";
import { validateProject } from "../middlewares/validators/projectValidator.js";
import { validateId } from "../middlewares/validators/idValidator.js";

const router = Router();

router.get("/", listProjects);
router.get("/:id/role", validateId, getMyRole);
router.get("/:id", validateId, listProjectById);
router.post("/", validateProject, createProject);
router.put("/:id", validateId, validateProject, updateProject);
router.delete("/:id", validateId, deleteProject);

// Membros
router.get("/:id/members", validateId, listMembers);
router.post("/:id/members", validateId, addMember);
router.put("/:id/members/:userId", validateId, updateMember);
router.delete("/:id/members/:userId", validateId, deleteMember);

export default router;
