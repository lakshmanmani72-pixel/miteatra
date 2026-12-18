
import {
  LayoutDashboard,
  ShoppingBag,
  ChefHat,
  UtensilsCrossed,
  ChartNoAxesCombined,
  LogOut,
  Store,
  PlusCircle,
} from "lucide-react";

import "./Sidebar.css";

function Sidebar({
  activePage = "Dashboard",
  onNavigate = () => {},
  onLogout = () => {},
}) {
  const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Order Management",
      icon: ShoppingBag,
    },
    {
      name: "Kitchen Display",
      icon: ChefHat,
    },
    {
      name: "Menu Management",
      icon: UtensilsCrossed,
    },
    {
      name: "Add Food",
      icon: PlusCircle,
    },
    {
      name: "Analytics",
      icon: ChartNoAxesCombined,
    },
  ];

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmed) {
      onLogout();
    }
  };

  return (
    <aside className="miteatra-sidebar">
      {/* Logo */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Store size={25} />
        </div>

        <div className="brand-text">
          <h2>MITEATRA</h2>
          <span>ADMIN PANEL</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-menu">
        <p className="sidebar-label">MAIN MENU</p>

        <nav aria-label="Admin navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                type="button"
                className={`sidebar-link ${
                  isActive ? "active" : ""
                }`}
                onClick={() => onNavigate(item.name)}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={19} strokeWidth={2} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        <div className="sidebar-status">
          <span className="status-indicator"></span>
          <span>Canteen is Open</span>
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

        <div className="sidebar-footer">
          MITEATRA © 2026
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
