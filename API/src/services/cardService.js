import {
  findAllByQueue,
  findById,
  getLastPosition,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
  verifyCardOwner,
  verifyCardAccess,
} from "../repositories/cardRepository.js";

import { verifyQueueOwner, verifyQueueAccess } from "../repositories/queueRepository.js";

export async function getCards(queue_id, user_id) {
  const queue = await verifyQueueAccess(queue_id, user_id);
  if (!queue) throw new Error("Acesso negado!");
  return await findAllByQueue(queue_id);
}

export async function getCardById(id, user_id) {
  const card = await verifyCardAccess(id, user_id);
  if (!card) throw new Error("Acesso negado!");
  return card;
}

export async function createNewCard(
  { queue_id, title, description, priority_id },
  user_owner,
) {
  const queue = await verifyQueueOwner(queue_id, user_owner);
  if (!queue) {
    throw new Error("Acesso negado!");
  }

  const lastPosition = await getLastPosition(queue_id);
  const position = lastPosition !== null ? lastPosition + 1 : 0;

  const id = await createCard({ queue_id, title, description, priority_id, position });
  const card = await findById(id);
  return card;
}

export async function updateExistingCard(
  id,
  user_owner,
  { title, description, priority_id },
) {
  await locateCardById(id, user_owner);
  await updateCard(id, { title, description, priority_id });
  const card = await findById(id);
  return card;
}

export async function deleteExistingCard(id, user_owner) {
  await locateCardById(id, user_owner);
  await deleteCard(id);
  return { message: `Card ${id} deletado com sucesso!` };
}

export async function moveExistingCard(id, user_owner, { queue_id, position }) {
  await locateCardById(id, user_owner);
  const targetQueue = await verifyQueueOwner(queue_id, user_owner);
  if (!targetQueue) throw new Error("Acesso negado!");
  await moveCard(id, { queue_id, position });
  return { id, queue_id, position };
}

async function locateCardById(id, user_owner) {
  const card = await verifyCardOwner(id, user_owner);
  if (!card) {
    throw new Error("Acesso negado!");
  }
  return card;
}
