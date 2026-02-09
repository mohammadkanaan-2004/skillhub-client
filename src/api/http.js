/* Central HTTP client — automatically handles Authorization header */

const BASE_URL = import.meta.env.VITE_API_BASE;
const SESSION_KEY = "skillhub_session_v1";

function getHeaders() {
  const headers = { "Content-Type": "application/json" };
  const sessionData = localStorage.getItem(SESSION_KEY);
  
  if (sessionData) {
    try {
      const { token } = JSON.parse(sessionData);
      if (token) headers["Authorization"] = `Bearer ${token}`;
    } catch (e) {
      console.error("Failed to parse session data", e);
    }
  }
  return headers;
}

async function safeJson(res) {
  const text = await res.text();
  try { return text ? JSON.parse(text) : null; }
  catch { return null; }
}

export async function httpGet(path) {
  const res  = await fetch(`${BASE_URL}${path}`, {
    headers: getHeaders()
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data?.error || "Request failed");
  return data;
}

export async function httpPost(path, body) {
  const res  = await fetch(`${BASE_URL}${path}`, {
    method:  "POST",
    headers: getHeaders(),
    body:    JSON.stringify(body || {}),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data?.error || "Request failed");
  return data;
}

export async function httpPut(path, body) {
  const res  = await fetch(`${BASE_URL}${path}`, {
    method:  "PUT",
    headers: getHeaders(),
    body:    JSON.stringify(body || {}),
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data?.error || "Request failed");
  return data;
}

export async function httpDelete(path) {
  const res  = await fetch(`${BASE_URL}${path}`, { 
    method: "DELETE",
    headers: getHeaders()
  });
  const data = await safeJson(res);
  if (!res.ok) throw new Error(data?.error || "Request failed");
  return data;
}
