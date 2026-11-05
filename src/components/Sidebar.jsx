import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import {
  LayoutDashboard,
  ShieldAlert,
  FileBarChart,
  Bell,
  Settings,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/violations", label: "Violations", icon: ShieldAlert },
  { to: "/reports", label: "Reports", icon: FileBarChart },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

function Sidebar() {
  const navigate = useNavigate();
  const { setAuthenticated, darkMode, setDarkMode, profile } = useContext(AuthContext);
  const { unreadCount } = useNotifications();
  const displayName = String(profile?.fullName || profile?.username || "Administrator").trim()
    || "Administrator";
  const displayRole = profile?.role || "System Administrator";

  const handleLogout = () => {
    setAuthenticated(false);
    localStorage.removeItem("authenticated");
    sessionStorage.removeItem("authenticated");
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon" aria-hidden="true">
            <span>C</span>
          </div>
          <div>
            <h2>CMLB</h2>
            <p>Admin Panel</p>
          </div>
        </div>
      </div>

      <p className="sidebar-admin-label">MENU</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        <ul className="menu">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={to === "/notifications" ? "sidebar-notifications-link" : undefined}
              >
                <Icon size={20} />
                <span>{label}</span>
                {to === "/notifications" && unreadCount > 0 && (
                  <span className="sidebar-notification-badge" aria-label={`${unreadCount} unread`}>
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-account">
          <span className="sidebar-account-avatar" aria-hidden="true">
            {displayName.charAt(0).toUpperCase()}
          </span>
          <div className="sidebar-account-details">
            <strong>{displayName}</strong>
            <small>{displayRole}</small>
          </div>
        </div>
        <div className="sidebar-footer-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;