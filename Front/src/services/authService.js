import api from "./api";

export async function login(credentials) {
  const response = await api.post("/users/login", credentials);
  return response.data;
}

export async function register(data) {
  const response = await api.post("/users/register", data);
  return response.data;
}

export async function logout() {
  const response = await api.post("/users/logout");
  return response.data;
}

export async function getMe() {
  const response = await api.get("/users/me");
  return response.data;
}

export async function verifyEmail(email, code) {
  const response = await api.post("/users/verify", { email, code });
  return response.data;
}

export async function resendVerification(email) {
  const response = await api.post("/users/resend-verification", { email });
  return response.data;
}

export async function deleteAccount(email) {
  const response = await api.delete("/users/account", { data: { email } });
  return response.data;
}
