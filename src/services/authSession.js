const STORAGE_KEYS = {
  token: "token",
  refreshToken: "refreshToken",
  accessTokenExpiresAtUtc: "accessTokenExpiresAtUtc",
  roleId: "roleId",
  roleName: "roleName",
  fullName: "fullName",
  email: "email"
};

const ROLE_NAMES = {
  1: "Admin",
  2: "Donor",
  3: "Charity",
  4: "Volunteer"
};

const ROLE_PATHS = {
  1: "/admin/dashboard",
  2: "/donor",
  3: "/charity",
  4: "/volunteer"
};

const JWT_ROLE_CLAIMS = [
  "role",
  "roles",
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
];

const JWT_NAME_CLAIMS = [
  "name",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
];

const JWT_EMAIL_CLAIMS = ["email", "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"];

const JWT_NAME_IDENTIFIER_CLAIMS = [
  "sub",
  "nameid",
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier",
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"
];

const readStorage = () => {
  if (typeof window === "undefined" || !window.localStorage) {
    return null;
  }

  return window.localStorage;
};

const base64UrlDecode = (segment) => {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  if (typeof window !== "undefined" && typeof window.atob === "function") {
    return window.atob(`${normalized}${padding}`);
  }

  if (typeof atob === "function") {
    return atob(`${normalized}${padding}`);
  }

  return Buffer.from(`${normalized}${padding}`, "base64").toString("binary");
};

const getClaimValue = (payload, keys) => {
  if (!payload) {
    return null;
  }

  for (const key of keys) {
    const value = payload[key];
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return null;
};

export const decodeJwtPayload = (token) => {
  if (!token) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length < 2) {
    return null;
  }

  try {
    return JSON.parse(base64UrlDecode(parts[1]));
  } catch {
    return null;
  }
};

export const normalizeRoleId = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const numericValue = Number(value);
  if (Number.isInteger(numericValue) && numericValue >= 1 && numericValue <= 4) {
    return numericValue;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (normalized === "admin") return 1;
    if (normalized === "donor") return 2;
    if (normalized === "charity") return 3;
    if (normalized === "volunteer") return 4;
  }

  return null;
};

export const getRoleName = (roleId) => ROLE_NAMES[Number(roleId)] ?? null;

export const getRolePath = (roleId) => ROLE_PATHS[Number(roleId)] ?? "/";

export const parseAuthResponse = (data) => {
  const payload = data?.Value ?? data?.value ?? data ?? {};
  const accessToken = payload.accessToken ?? payload.AccessToken ?? payload.token ?? payload.Token ?? null;
  const refreshToken = payload.refreshToken ?? payload.RefreshToken ?? null;
  const accessTokenExpiresAtUtc =
    payload.accessTokenExpiresAtUtc ?? payload.AccessTokenExpiresAtUtc ?? payload.expiresAtUtc ?? null;
  const decodedToken = decodeJwtPayload(accessToken);

  const roleId =
    normalizeRoleId(payload.roleId ?? payload.RoleId ?? getClaimValue(decodedToken, JWT_ROLE_CLAIMS)) ?? null;
  const roleName = payload.roleName ?? payload.RoleName ?? getRoleName(roleId) ?? null;
  const fullName = payload.fullName ?? payload.FullName ?? getClaimValue(decodedToken, JWT_NAME_CLAIMS) ?? null;
  const email = payload.email ?? payload.Email ?? getClaimValue(decodedToken, JWT_EMAIL_CLAIMS) ?? null;
  const userId = payload.userId ?? payload.UserId ?? getClaimValue(decodedToken, JWT_NAME_IDENTIFIER_CLAIMS) ?? null;

  return {
    accessToken,
    refreshToken,
    accessTokenExpiresAtUtc,
    roleId,
    roleName,
    fullName,
    email,
    userId
  };
};

export const getStoredAuthSession = () => {
  const storage = readStorage();
  if (!storage) {
    return {
      accessToken: null,
      refreshToken: null,
      accessTokenExpiresAtUtc: null,
      roleId: null,
      roleName: null,
      fullName: null,
      email: null,
      userId: null
    };
  }

  const accessToken = storage.getItem(STORAGE_KEYS.token);
  const refreshToken = storage.getItem(STORAGE_KEYS.refreshToken);
  const accessTokenExpiresAtUtc = storage.getItem(STORAGE_KEYS.accessTokenExpiresAtUtc);
  const storedRoleId = normalizeRoleId(storage.getItem(STORAGE_KEYS.roleId));
  const storedRoleName = storage.getItem(STORAGE_KEYS.roleName);
  const storedFullName = storage.getItem(STORAGE_KEYS.fullName);
  const storedEmail = storage.getItem(STORAGE_KEYS.email);
  const decodedToken = decodeJwtPayload(accessToken);

  const roleId = storedRoleId ?? normalizeRoleId(getClaimValue(decodedToken, JWT_ROLE_CLAIMS));
  const roleName = storedRoleName ?? getRoleName(roleId);
  const fullName = storedFullName ?? getClaimValue(decodedToken, JWT_NAME_CLAIMS);
  const email = storedEmail ?? getClaimValue(decodedToken, JWT_EMAIL_CLAIMS);
  const userId = getClaimValue(decodedToken, JWT_NAME_IDENTIFIER_CLAIMS);

  return {
    accessToken,
    refreshToken,
    accessTokenExpiresAtUtc,
    roleId,
    roleName,
    fullName,
    email,
    userId
  };
};

export const persistAuthSession = (session) => {
  const storage = readStorage();
  if (!storage || !session?.accessToken) {
    return;
  }

  const writes = [
    [STORAGE_KEYS.token, session.accessToken],
    [STORAGE_KEYS.refreshToken, session.refreshToken],
    [STORAGE_KEYS.accessTokenExpiresAtUtc, session.accessTokenExpiresAtUtc],
    [STORAGE_KEYS.roleId, session.roleId],
    [STORAGE_KEYS.roleName, session.roleName],
    [STORAGE_KEYS.fullName, session.fullName],
    [STORAGE_KEYS.email, session.email]
  ];

  for (const [key, value] of writes) {
    if (value === null || value === undefined || value === "") {
      storage.removeItem(key);
    } else {
      storage.setItem(key, String(value));
    }
  }
};

export const clearAuthSession = () => {
  const storage = readStorage();
  if (!storage) {
    return;
  }

  Object.values(STORAGE_KEYS).forEach((key) => storage.removeItem(key));
};

export const getApiErrorMessage = (error, fallbackMessage = "Request failed.") => {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data?.message) {
    return data.message;
  }

  if (data?.Message) {
    return data.Message;
  }

  if (data?.value?.message) {
    return data.value.message;
  }

  if (data?.error) {
    return data.error;
  }

  return fallbackMessage;
};
