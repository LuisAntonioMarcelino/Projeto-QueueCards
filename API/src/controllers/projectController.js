import {
  getProjects,
  getProjectById,
  createNewProject,
  updateExistingProject,
  deleteExistingProject,
} from "../services/projectService.js";
import { getUserRole } from "../repositories/memberRepository.js";

export async function listProjects(req, res) {
  try {
    const projects = await getProjects(req.user.id);
    res.status(200).json(projects);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function listProjectById(req, res) {
  try {
    const project = await getProjectById(req.params.id, req.user.id);
    res.status(200).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function createProject(req, res) {
  try {
    const project = await createNewProject({
      ...req.body,
      user_owner: req.user.id,
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function updateProject(req, res) {
  try {
    const project = await updateExistingProject(
      req.params.id,
      req.user.id,
      req.body,
    );
    res.status(200).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function deleteProject(req, res) {
  try {
    const result = await deleteExistingProject(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function getMyRole(req, res) {
  try {
    const role = await getUserRole(req.params.id, req.user.id);
    res.status(200).json({ role: role || null });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
