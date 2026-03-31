import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true, 
});

let isRedirecting = false;

const clearSessionAndRedirect = () => {
  if (isRedirecting) return;
  isRedirecting = true;

  try {
    localStorage.removeItem("user");
    localStorage.removeItem("updatedUser");
  } catch (storageError) {
    // localStorage may not be available in certain environments
  }

  window.location.href = "/";
};

// Add a response interceptor
api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await api.get('/auth/refreshtoken');
        return api(originalRequest);
      } catch (refreshError) {
        clearSessionAndRedirect();
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 403) {
      clearSessionAndRedirect();
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
