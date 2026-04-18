import {
  getCards,
  getCardById,
  createNewCard,
  updateExistingCard,
  deleteExistingCard,
  moveExistingCard,
} from "../services/cardService.js";

export async function listCards(req, res) {
  try {
    const cards = await getCards(req.query.queue_id, req.user.id);
    res.status(200).json(cards);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function listCardById(req, res) {
  try {
    const card = await getCardById(req.params.id, req.user.id);
    res.status(200).json(card);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function createCard(req, res) {
  try {
    const card = await createNewCard(req.body, req.user.id);
    res.status(201).json(card);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function updateCard(req, res) {
  try {
    const card = await updateExistingCard(req.params.id, req.user.id, req.body);
    res.status(200).json(card);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function deleteCard(req, res) {
  try {
    const result = await deleteExistingCard(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function moveCard(req, res) {
  try {
    const result = await moveExistingCard(req.params.id, req.user.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
