import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";

/* Auth */
import RequireRole from "../auth/RequireRole";
import { clearSession } from "../auth/session";

/* Layouts */
import AdminLayout      from "../layouts/AdminLayout/AdminLayout";
import StudentLayout    from "../layouts/StudentLayout/StudentLayout";
import CourseViewLayout from "../layouts/CourseViewLayout/CourseViewLayout";

/* Landing */
import LandingPage from "../pages/landing/LandingPage";

/* Auth pages */
import Login  from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";

/* Admin pages */
import AdminDashboard      from "../pages/admin/Dashboard/AdminDashboard";
import AdminCourses        from "../pages/admin/Courses/AdminCourses";
import AdminCourseForm     from "../pages/admin/Courses/AdminCourseForm";
import AdminCourseDetails  from "../pages/admin/CourseDetails/AdminCourseDetails";
import AdminStudents       from "../pages/admin/Students/AdminStudents";
import AdminStudentDetails from "../pages/admin/Students/AdminStudentDetails";
import AdminEnrollments    from "../pages/admin/Enrollments/AdminEnrollments";

/* Student pages */
import StudentDashboard  from "../pages/student/Dashboard/StudentDashboard";
import StudentCourses    from "../pages/student/Courses/StudentCourses";
import StudentMyCourses  from "../pages/student/MyCourses/StudentMyCourses";
import StudentCourseView from "../pages/student/CourseView/StudentCourseView";
import StudentProfile      from "../pages/student/Profile/StudentProfile";
import StudentProfileSetup from "../pages/student/ProfileSetup/StudentProfileSetup";

/* Logout helper — clears session then redirects */
function LogoutRoute() {
  const navigate = useNavigate();
  useEffect(() => {
    clearSession();
    navigate("/login", { replace: true });
  }, [navigate]);
  return null;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/"       element={<LandingPage />} />
        <Route path="/login"  element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/logout" element={<LogoutRoute />} />

        {/* Profile setup — shown once after signup (protected, student only) */}
        <Route
          path="/student/setup-profile"
          element={
            <RequireRole role="student">
              <StudentProfileSetup />
            </RequireRole>
          }
        />

        {/* ── Admin routes (protected) ── */}
        <Route
          path="/admin/*"
          element={
            <RequireRole role="admin">
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"              element={<AdminDashboard />} />
          <Route path="courses"                element={<AdminCourses />} />
          <Route path="courses/new"            element={<AdminCourseForm />} />
          <Route path="courses/:courseId/edit" element={<AdminCourseForm />} />
          <Route path="courses/:courseId"      element={<AdminCourseDetails />} />
          <Route path="students"               element={<AdminStudents />} />
          <Route path="students/:studentId"    element={<AdminStudentDetails />} />
          <Route path="enrollments"            element={<AdminEnrollments />} />
        </Route>

        {/* ── Immersive course view (no sidebar) ── */}
        <Route
          path="/student/learn/:courseId"
          element={
            <RequireRole role="student">
              <CourseViewLayout />
            </RequireRole>
          }
        >
          <Route index element={<StudentCourseView />} />
        </Route>

        {/* ── Student routes (protected) ── */}
        <Route
          path="/student/*"
          element={
            <RequireRole role="student">
              <StudentLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"            element={<StudentDashboard />} />
          <Route path="courses"              element={<StudentCourses />} />
          <Route path="my-courses"           element={<StudentMyCourses />} />
          <Route path="my-courses/:courseId" element={<StudentCourseView />} />
          <Route path="profile"              element={<StudentProfile />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
