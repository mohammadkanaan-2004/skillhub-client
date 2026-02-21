import { Outlet, Link, useNavigate } from "react-router-dom";
import { clearSession } from "../../auth/session";
import "./CourseViewLayout.css";

function CourseViewLayout() {
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="cvLayout">
      {/* Top navigation bar */}
      <header className="cvTopNav">
        <div className="cvNavLogo">SkillHub</div>
        <nav className="cvNavLinks">
          <Link to="/student/courses" className="cvNavLink">Browse Courses</Link>
          <a href="#features"  className="cvNavLink">Features</a>
          <a href="#pricing"   className="cvNavLink">Pricing</a>
          <a href="#support"   className="cvNavLink">Support</a>
        </nav>
        <div className="cvNavActions">
          <button type="button" className="cvNavBtnOutline" onClick={() => navigate("/student/dashboard")}>
            Dashboard
          </button>
          <button type="button" className="cvNavBtnFilled" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Page content */}
      <div className="cvContent">
        <Outlet />
      </div>
    </div>
  );
}

export default CourseViewLayout;
