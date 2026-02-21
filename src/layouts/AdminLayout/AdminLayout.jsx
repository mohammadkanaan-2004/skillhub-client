import { Outlet } from "react-router-dom";
import AdminSidebar from "../../components/navigation/AdminSidebar/AdminSidebar";
import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="shellLayout">
      <AdminSidebar />
      <main className="shellMain">
        <div className="shellContent page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
