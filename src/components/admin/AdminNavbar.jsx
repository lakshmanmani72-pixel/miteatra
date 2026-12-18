
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { logoutAdmin } from "../../services/adminAuthService";

import {
  Bell,
  Search,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import "./AdminNavbar.css";

function AdminNavbar({
  title = "Dashboard",
  subtitle = "Welcome back! Here's what's happening today.",
  onSearch = () => {},
  onLogout,
}) {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchText(value);
    onSearch(value);
  };

  // Supabase Logout
  const handleLogout = async () => {
    setShowProfileMenu(false);

    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed || isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logoutAdmin();

      if (onLogout) {
        onLogout();
      } else {
        navigate("/admin/login", { replace: true });
      }
    } catch (error) {
      alert("Logout failed: " + (error?.message || "Something went wrong."));
      console.error("Logout error:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="miteatra-navbar">

      {/* Page Heading */}
      <div className="navbar-heading">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      {/* Navbar Actions */}
      <div className="navbar-actions">

        {/* Search */}
        <div className="navbar-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search anything..."
            aria-label="Search"
            value={searchText}
            onChange={handleSearch}
          />
        </div>

        {/* Notifications */}
        <div className="navbar-notification-wrapper">
          <button
            type="button"
            className="navbar-icon-button"
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() =>
              setShowNotifications(!showNotifications)
            }
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          {showNotifications && (
            <div className="navbar-dropdown notification-dropdown">
              <h3>Notifications</h3>
              <p>You are all caught up!</p>
            </div>
          )}
        </div>

        {/* Admin Profile */}
        <div className="navbar-profile-wrapper">
          <button
            type="button"
            className="navbar-profile"
            aria-expanded={showProfileMenu}
            onClick={() =>
              setShowProfileMenu(!showProfileMenu)
            }
          >
            <div className="profile-avatar">A</div>

            <div className="profile-info">
              <strong>Admin</strong>
              <span>Canteen Manager</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfileMenu && (
            <div className="navbar-dropdown profile-dropdown">

              <button type="button">
                <User size={16} />
                My Profile
              </button>

              <button type="button">
                <Settings size={16} />
                Settings
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut size={16} />
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>

            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default AdminNavbar;
