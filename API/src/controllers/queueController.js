import {
  getQueues,
  getQueueById,
  createNewQueue,
  updateExistingQueue,
  deleteExistingQueue,
} from "../services/queueService.js";

export async function listQueues(req, res) {
  try {
    const queues = await getQueues(req.query.project_id, req.user.id);
    res.status(200).json(queues);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function listQueueById(req, res) {
  try {
    const queue = await getQueueById(req.params.id, req.user.id);
    res.status(200).json(queue);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function createQueue(req, res) {
  try {
    const queue = await createNewQueue(req.body, req.user.id);
    res.status(201).json(queue);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function updateQueue(req, res) {
  try {
    const queue = await updateExistingQueue(
      req.params.id,
      req.user.id,
      req.body,
    );
    res.status(200).json(queue);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

export async function deleteQueue(req, res) {
  try {
    const result = await deleteExistingQueue(req.params.id, req.user.id);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}
