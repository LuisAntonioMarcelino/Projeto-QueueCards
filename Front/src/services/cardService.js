import api from "./api";

export async function getCards(queue_id) {
  const response = await api.get("/cards", { params: { queue_id } });
  return response.data;
}

export async function createCard(data) {
  const response = await api.post("/cards", data);
  return response.data;
}

export async function updateCard(id, data) {
  const response = await api.put(`/cards/${id}`, data);
  return response.data;
}

export async function moveCard(id, { queue_id, position }) {
  const response = await api.patch(`/cards/${id}/move`, { queue_id, position });
  return response.data;
}

export async function deleteCard(id) {
  const response = await api.delete(`/cards/${id}`);
  return response.data;
}
