const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";
const TOKEN_KEY = "silverguard.clinic.token";

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const url = `${API_BASE}${path}`;
  const method = init?.method || "GET";
  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch (error) {
    console.error(`[Network Error / CORS] ${method} ${url}`, {
      requestBody: init?.body,
      error,
    });
    throw error;
  }

  if (!response.ok) {
    const text = await response.text();
    console.error(`[API Error] ${init?.method || "GET"} ${API_BASE}${path}`, {
      status: response.status,
      statusText: response.statusText,
      body: text,
    });
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
