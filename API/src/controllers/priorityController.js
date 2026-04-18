import { findAll } from "../repositories/priorityRepository.js";

export async function listPriorities(req, res) {
  try {
    const priorities = await findAll();
    res.status(200).json(priorities);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
