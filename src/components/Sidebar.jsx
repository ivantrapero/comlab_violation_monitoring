import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  FileBarChart,
  UserCog,
  Settings,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/violations", label: "Violations", icon: ShieldAlert },
  { to: "/reports", label: "Reports", icon: FileBarChart },
  { to: "/staff", label: "Working Staff", icon: UserCog },
  { to: "/settings", label: "Settings", icon: Settings },
];

function Sidebar() {
  const navigate = useNavigate();
  const { setAuthenticated, darkMode, setDarkMode } = useContext(AuthContext);

  const handleLogout = () => {
    setAuthenticated(false);
    localStorage.removeItem("authenticated");
    sessionStorage.removeItem("authenticated");
    navigate("/");
  };

  return (
    <aside className="sidebar">

      <div className="sidebar-top">
        <h2>CMLB</h2>
        <p>Admin Panel</p>
      </div>

      <ul className="menu">

        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (

          <li key={to}>
            <NavLink to={to}>
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          </li>

        ))}

      </ul>

      <button
        type="button"
        className="theme-toggle-btn"
        onClick={() => setDarkMode((prev) => !prev)}
        aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <button className="logout-btn" onClick={handleLogout}>
        <LogOut size={18} />
        Logout
      </button>

    </aside>
  );
}

export default Sidebar;