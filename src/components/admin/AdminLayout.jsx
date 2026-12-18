import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Sidebar from "./Sidebar";
import { logoutAdmin } from "../../services/adminAuthService";
import "./AdminLayout.css";

const routeToSidebarPage = {
  "/admin": "Dashboard",
  "/admin/orders": "Order Management",
  "/admin/kitchen": "Kitchen Display",
  "/kitchen": "Kitchen Display",
  "/admin/menu": "Menu Management",
  "/admin/add-food": "Add Food",
  "/admin/analytics": "Analytics"
};

const sidebarPageToRoute = {
  Dashboard: "/admin",
  "Order Management": "/admin/orders",
  "Kitchen Display": "/admin/kitchen",
  "Menu Management": "/admin/menu",
  "Add Food": "/admin/add-food",
  Analytics: "/admin/analytics"
};

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activePage = routeToSidebarPage[location.pathname] || "Dashboard";

  const handleNavigate = (pageName) => {
    const targetRoute = sidebarPageToRoute[pageName];
    if (targetRoute) {
      navigate(targetRoute);
      setMobileNavOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };

  return (
    <div className="admin-shell">
      <div className="admin-mobile-bar">
        <span className="admin-mobile-title">MITEATRA ADMIN</span>
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setMobileNavOpen((open) => !open)}
          aria-label="Toggle admin sidebar"
        >
          {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`admin-sidebar-slot ${mobileNavOpen ? "open" : ""}`}>
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      </div>

      {mobileNavOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <div className="admin-main-slot">
        <Outlet />
      </div>
    </div>
  );
}

