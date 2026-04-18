import api from "./api";

export async function getQueues(project_id) {
  const response = await api.get("/queues", { params: { project_id } });
  return response.data;
}

export async function createQueue(data) {
  const response = await api.post("/queues", data);
  return response.data;
}

export async function updateQueue(id, data) {
  const response = await api.put(`/queues/${id}`, data);
  return response.data;
}

export async function deleteQueue(id) {
  const response = await api.delete(`/queues/${id}`);
  return response.data;
}
