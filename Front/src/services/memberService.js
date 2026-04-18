import api from "./api";

export async function getMembers(projectId) {
  const response = await api.get(`/projects/${projectId}/members`);
  return response.data;
}

export async function addMember(projectId, email, role) {
  const response = await api.post(`/projects/${projectId}/members`, { email, role });
  return response.data;
}

export async function updateMember(projectId, userId, role) {
  const response = await api.put(`/projects/${projectId}/members/${userId}`, { role });
  return response.data;
}

export async function removeMember(projectId, userId) {
  const response = await api.delete(`/projects/${projectId}/members/${userId}`);
  return response.data;
}
