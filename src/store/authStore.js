import { create } from "zustand";
import {
  clearAuthSession,
  getStoredAuthSession,
  normalizeRoleId,
  parseAuthResponse,
  persistAuthSession
} from "../services/authSession";

const initialSession = getStoredAuthSession();

const emptySession = {
  token: null,
  refreshToken: null,
  accessTokenExpiresAtUtc: null,
  roleId: null,
  roleName: null,
  fullName: null,
  email: null,
  userId: null
};

export const getSafeTokenFromStorage = () => {
  return getStoredAuthSession().accessToken;
};

export const clearAuthStorage = () => {
  clearAuthSession();
};

export const useAuthStore = create((set) => ({
  token: initialSession.accessToken ?? null,
  refreshToken: initialSession.refreshToken ?? null,
  accessTokenExpiresAtUtc: initialSession.accessTokenExpiresAtUtc ?? null,
  roleId: initialSession.roleId ?? null,
  roleName: initialSession.roleName ?? null,
  fullName: initialSession.fullName ?? null,
  email: initialSession.email ?? null,
  userId: initialSession.userId ?? null,

  login: (data) => {
    const session = parseAuthResponse(data);

    if (!session.accessToken) {
      return null;
    }

    persistAuthSession(session);

    set({
      token: session.accessToken,
      refreshToken: session.refreshToken ?? null,
      accessTokenExpiresAtUtc: session.accessTokenExpiresAtUtc ?? null,
      roleId: normalizeRoleId(session.roleId),
      roleName: session.roleName ?? null,
      fullName: session.fullName ?? null,
      email: session.email ?? null,
      userId: session.userId ?? null
    });

    return session;
  },

  logout: () => {
    clearAuthSession();

    set(emptySession);
  }
}));