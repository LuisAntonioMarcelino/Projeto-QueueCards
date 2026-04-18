import {
  createProject,
  deleteProject,
  findById,
  findAllByUser,
  updateProject,
} from "../repositories/projectRepository.js";
import { getUserRole } from "../repositories/memberRepository.js";

export async function getProjects(user_owner) {
  return await findAllByUser(user_owner);
}

export async function getProjectById(id, user_id) {
  const role = await getUserRole(id, user_id);
  if (!role) throw new Error("Acesso negado!");
  const project = await findById(id);
  if (!project) throw new Error("Projeto não localizado!");
  return project;
}

export async function createNewProject({ user_owner, name, description }) {
  const id = await createProject({ user_owner, name, description });
  return await findById(id);
}

export async function updateExistingProject(
  id,
  user_owner,
  { name, description },
) {
  await locateOwnerProject(id, user_owner);
  await updateProject(id, { name, description });
  return { id, user_owner, name, description };
}

export async function deleteExistingProject(id, user_owner) {
  await locateOwnerProject(id, user_owner);
  await deleteProject(id);
  return { message: `Projeto ${id} deletado com sucesso!` };
}

async function locateOwnerProject(id, user_owner) {
  const project = await findById(id);
  if (!project) throw new Error("Projeto não localizado!");
  if (project.user_owner != user_owner) throw new Error("Acesso negado!");
  return project;
}
