import { Outlet } from "react-router-dom";
import StudentSidebar from "../../components/navigation/StudentSidebar/StudentSidebar";
import "./StudentLayout.css";

function StudentLayout() {
  return (
    <div className="shellLayout">
      <StudentSidebar />
      <main className="shellMain">
        <div className="shellContent page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default StudentLayout;
