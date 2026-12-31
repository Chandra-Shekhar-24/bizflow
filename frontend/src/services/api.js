import axios from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("bizflow_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("bizflow_token");
      localStorage.removeItem("bizflow_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    const data = error.response?.data || {};
    const err = new Error(data.message || error.message || "Something went wrong");
    if (data.fieldErrors) {
      err.fieldErrors = data.fieldErrors;
    }
    return Promise.reject(err);
  }
);

export default api;