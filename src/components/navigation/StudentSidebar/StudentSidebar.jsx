import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearSession, getEmail, getStudentId } from "../../../auth/session";
import { fetchStudentById } from "../../../api/students.api";
import "./StudentSidebar.css";

const NAV = [
  {
    to: "/student/dashboard",
    label: "Dashboard",
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    to: "/student/courses",
    label: "Catalog",
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
      </svg>
    ),
  },
  {
    to: "/student/my-courses",
    label: "My Courses",
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
      </svg>
    ),
  },
  {
    to: "/student/profile",
    label: "Profile",
    icon: (
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
      </svg>
    ),
  },
];

export default function StudentSidebar() {
  const navigate   = useNavigate();
  const email      = getEmail();
  const STUDENT_ID = getStudentId();
  const initial    = email ? email[0].toUpperCase() : "S";

  const [student,   setStudent]   = useState(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!STUDENT_ID) return;
    let isMounted = true;
    fetchStudentById(STUDENT_ID)
      .then((s) => { if (isMounted) setStudent(s); })
      .catch(() => {});
    return () => { isMounted = false; };
  }, [STUDENT_ID]);

  const displayName = student?.fullName || student?.name || email || "Student";
  const avatarUrl   = student?.avatarUrl;

  function handleLogout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebarBrand">
        <div className="sidebarLogo">SkillHub</div>
        <div className="sidebarTagline">Lifelong Learning</div>
      </div>

      {/* Nav */}
      <nav className="sidebarNav">
        {NAV.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sideNavLink${isActive ? " isActive" : ""}`}
          >
            <span className="sideNavIcon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebarSpacer" />

      {/* Footer */}
      <div className="sidebarFooter">
        <div className="sidebarUser">
          {avatarUrl && !imgFailed
            ? <img src={avatarUrl} alt="avatar" className="sidebarAvatarImg"
                onError={() => setImgFailed(true)}
              />
            : <div className="sidebarAvatar">{initial}</div>
          }
          <div className="sidebarUserInfo">
            <div className="sidebarUserName">{displayName}</div>
            <div className="sidebarUserRole">SkillHub Student</div>
          </div>
        </div>

        <NavLink to="/student/my-courses" className="goToClassroomBtn">
          Go to Classroom <span className="goArrow">→</span>
        </NavLink>

        <button type="button" className="logoutBtn" onClick={handleLogout}>Sign Out</button>
      </div>
    </aside>
  );
}
