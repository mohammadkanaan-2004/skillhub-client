import { Navigate } from "react-router-dom";
import { getRole, getStudentId, isLoggedIn, clearSession } from "./session";

/* Protects routes by role — wraps pages that require 'admin' or 'student' */
function RequireRole({ role, children }) {
  const currentRole = String(getRole() || "").toLowerCase();

  if (!isLoggedIn() || !currentRole) {
    return <Navigate to="/login" replace />;
  }

  // Students must also have a studentId
  if (currentRole === "student" && !getStudentId()) {
    clearSession();
    return <Navigate to="/login" replace />;
  }

  // Redirect to correct dashboard if wrong role
  if (currentRole !== role) {
    if (currentRole === "admin")   return <Navigate to="/admin/dashboard"   replace />;
    if (currentRole === "student") return <Navigate to="/student/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default RequireRole;
