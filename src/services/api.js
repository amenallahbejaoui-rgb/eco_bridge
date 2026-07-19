import axios from "axios";
import { clearAuthSession, getStoredAuthSession } from "./authSession";
import { useAuthStore } from "../store/authStore";

export const api = axios.create({
  baseURL: "http://ecobridge.runasp.net"
});

api.interceptors.request.use((config) => {
  const token = getStoredAuthSession().accessToken;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshPromise = null;

const refreshSession = async () => {
  if (!refreshPromise) {
    const session = getStoredAuthSession();

    if (!session.accessToken || !session.refreshToken) {
      throw new Error("Missing stored auth session.");
    }

    refreshPromise = api
      .post(
        "/api/auth/refresh-token",
        {
          AccessToken: session.accessToken,
          RefreshToken: session.refreshToken
        },
        {
          skipAuthRefresh: true
        }
      )
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.skipAuthRefresh &&
      !String(originalRequest.url ?? "").includes("/api/auth/refresh-token")
    ) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await refreshSession();
        useAuthStore.getState().login(refreshResponse.data);

        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${getStoredAuthSession().accessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        clearAuthSession();
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);