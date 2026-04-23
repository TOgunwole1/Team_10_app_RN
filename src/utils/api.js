import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "igm.accessToken";
const REFRESH_KEY = "igm.refreshToken";
const USER_ID_KEY = "igm.userId";

const extra = Constants.expoConfig?.extra || {};
export const API_BASE_URL =
  extra.apiBaseUrl ||
  process.env.EXPO_PUBLIC_API_URL ||
  "https://team-10-app-rn.onrender.com";

export const tokenStore = {
  async getAccess() {
    return SecureStore.getItemAsync(TOKEN_KEY);
  },
  async getRefresh() {
    return SecureStore.getItemAsync(REFRESH_KEY);
  },
  async getUserId() {
    return SecureStore.getItemAsync(USER_ID_KEY);
  },
  async setTokens({ accessToken, refreshToken, user, userId }) {
    if (accessToken) await SecureStore.setItemAsync(TOKEN_KEY, accessToken);
    if (refreshToken) await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
    const id = userId || user?.id;
    if (id) await SecureStore.setItemAsync(USER_ID_KEY, String(id));
  },
  async clear() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
    await SecureStore.deleteItemAsync(USER_ID_KEY);
  },
};

// Subscribers notified on forced logout (refresh token family reuse detected).
const forceLogoutSubscribers = new Set();
export function onForceLogout(fn) {
  forceLogoutSubscribers.add(fn);
  return () => forceLogoutSubscribers.delete(fn);
}
async function triggerForceLogout() {
  await tokenStore.clear();
  forceLogoutSubscribers.forEach((fn) => {
    try {
      fn();
    } catch {}
  });
}

async function refreshAccessToken() {
  const refreshToken = await tokenStore.getRefresh();
  const userId = await tokenStore.getUserId();
  if (!refreshToken || !userId) return null;
  const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken, userId }),
  });
  if (res.status === 401) {
    // Family-reuse detected — force logout.
    await triggerForceLogout();
    return null;
  }
  if (!res.ok) return null;
  const data = await res.json();
  if (data.accessToken) {
    await tokenStore.setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    return data.accessToken;
  }
  return null;
}

export async function apiFetch(
  path,
  { method = "GET", body, auth = true, headers = {} } = {},
) {
  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;
  const finalHeaders = { "Content-Type": "application/json", ...headers };

  if (auth) {
    const token = await tokenStore.getAccess();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let res = await fetch(url, {
    method,
    headers: finalHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      finalHeaders.Authorization = `Bearer ${newToken}`;
      res = await fetch(url, {
        method,
        headers: finalHeaders,
        body: body ? JSON.stringify(body) : undefined,
      });
    }
  }

  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const validatorMsg =
      data && Array.isArray(data.errors) && data.errors.length
        ? data.errors
            .map((e) => (e?.path ? `${e.path}: ${e.msg}` : e?.msg))
            .filter(Boolean)
            .join(", ")
        : null;
    const message =
      (data && (data.error || data.message)) ||
      validatorMsg ||
      `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const api = {
  get: (path, opts) => apiFetch(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => apiFetch(path, { ...opts, method: "POST", body }),
  put: (path, body, opts) => apiFetch(path, { ...opts, method: "PUT", body }),
  delete: (path, opts) => apiFetch(path, { ...opts, method: "DELETE" }),
};
