import api from "./axiosInstance";

export const loginApi = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const getCurrentUserApi = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const activateAccountApi = async (credentials) => {
  const response = await api.post("/auth/activate", credentials);
  return response.data;
};
