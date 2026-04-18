import api from "./api";

export async function getPriorities() {
  const response = await api.get("/priorities");
  return response.data;
}
