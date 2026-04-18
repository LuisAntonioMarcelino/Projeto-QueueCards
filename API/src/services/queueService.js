import {
  findAllByProject,
  findById,
  createQueue,
  updateQueue,
  deleteQueue,
  getLastPosition,
  verifyQueueOwner,
  verifyQueueAccess,
} from "../repositories/queueRepository.js";
import { getUserRole } from "../repositories/memberRepository.js";
import { findById as findProjectById } from "../repositories/projectRepository.js";

export async function getQueues(project_id, user_id) {
  const role = await getUserRole(project_id, user_id);
  if (!role) throw new Error("Acesso negado!");
  return await findAllByProject(project_id);
}

export async function getQueueById(id, user_id) {
  const queue = await verifyQueueAccess(id, user_id);
  if (!queue) throw new Error("Acesso negado!");
  return queue;
}

export async function createNewQueue({ project_id, name }, user_id) {
  const role = await getUserRole(project_id, user_id);
  if (!role || role === "reader") throw new Error("Acesso negado!");

  const lastPosition = await getLastPosition(project_id);
  const position = lastPosition !== null ? lastPosition + 1 : 0;

  const id = await createQueue({ project_id, name, position });
  return { id, project_id, name, position };
}

export async function updateExistingQueue(id, user_id, { name }) {
  const queue = await verifyQueueOwner(id, user_id);
  if (!queue) throw new Error("Acesso negado!");
  await updateQueue(id, { name });
  return { id, name };
}

export async function deleteExistingQueue(id, user_id) {
  const queue = await verifyQueueOwner(id, user_id);
  if (!queue) throw new Error("Acesso negado!");
  await deleteQueue(id);
  return { message: `Fila ${id} deletada com sucesso!` };
}
