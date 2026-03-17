import { NavLink, useNavigate } from "react-router-dom";
import { clearSession, getEmail } from "../../../auth/session";
import "./AdminSidebar.css";

function AdminSidebar() {
  const navigate   = useNavigate();
  const adminEmail = getEmail();

  const linkClass = ({ isActive }) => (isActive ? "sideNavLink isActive" : "sideNavLink");

  function handleLogout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <div className="sidebarBrand">
        <div className="sidebarLogo">SkillHub</div>
        <div className="sidebarRole">Admin Portal</div>
      </div>

      <nav className="sidebarNav">
        <NavLink to="/admin/dashboard"   className={linkClass}>Admin Home</NavLink>
        <NavLink to="/admin/courses"     className={linkClass}>Courses</NavLink>
        <NavLink to="/admin/students"    className={linkClass}>Students</NavLink>
        <NavLink to="/admin/enrollments" className={linkClass}>Enrollments</NavLink>
      </nav>

      <div className="sidebarSpacer" />

      <div className="sidebarFooter">
        <div className="sidebarUser">
          <div className="sidebarAvatar">A</div>
          <div>
            <div className="sidebarUserName">{adminEmail || "Admin"}</div>
            <div className="sidebarUserRole">Administrator</div>
          </div>
        </div>
        <button type="button" className="logoutBtn" onClick={handleLogout}>Sign Out</button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
