import { useContext, useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search, UserCircle } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

function Header({
  searchPlaceholder = "Search students, violations...",
  searchValue,
  onSearchChange,
  adminName,
  adminRole,
}) {
  const { profile } = useContext(AuthContext);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const displayName = adminName || profile?.username || profile?.fullName || "Administrator";
  const displayRole = adminRole || profile?.role || "System Administrator";

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const handleAppNotification = (event) => {
      const detail = event.detail || {};
      const newItem = {
        title: detail.title || "Update",
        message: detail.message || "A new system update is available.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setNotifications((prev) => [newItem, ...prev].slice(0, 6));
      setUnreadCount((count) => count + 1);
    };

    window.addEventListener("app-notification", handleAppNotification);
    return () => window.removeEventListener("app-notification", handleAppNotification);
  }, []);

  return (
    <header className="header" ref={dropdownRef}>

      <div className="search">

        <Search size={18} />

        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
        />

      </div>

      <div className="header-right">

        <button
          type="button"
          className="notification-button"
          onClick={() => {
            setNotificationsOpen((prev) => {
              const nextOpen = !prev;
              if (nextOpen) {
                setUnreadCount(0);
              }
              return nextOpen;
            });
          }}
          aria-label="View notifications"
        >
          <Bell className="notification" />
          {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
        </button>

        {notificationsOpen && (
          <div className="notification-dropdown">
            <div className="notification-dropdown-header">Updates</div>
            {notifications.map((item, index) => (
              <div className="notification-item" key={index}>
                <strong>{item.title}</strong>
                <p>{item.message}</p>
              </div>
            ))}
          </div>
        )}

        <div className="profile">

          <UserCircle size={42} />

          <div>

            <h4>{displayName}</h4>

            <span>{displayRole}</span>

          </div>

        </div>

      </div>

    </header>
  );
}

export default Header;