const KEY = "skillhub_session_v1";

/* Session shape: { token, userId, role: 'admin'|'student', studentId?, email } */

export function setSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session || {}));
}

export function getSession() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

export function getRole() {
  return String(getSession()?.role || "").toLowerCase();
}

export function getUserId() {
  const s = getSession();
  return s?.userId != null ? String(s.userId) : "";
}

/* studentId is the students.id (TEXT like "s_5"), NOT the users.id */
export function getStudentId() {
  return String(getSession()?.studentId || "");
}

export function getEmail() {
  return String(getSession()?.email || "");
}

export function isLoggedIn() {
  return !!getRole() && !!getUserId();
}

export function isStudentLoggedIn() {
  return getRole() === "student" && !!getUserId() && !!getStudentId();
}

export function isAdminLoggedIn() {
  return getRole() === "admin" && !!getUserId();
}
