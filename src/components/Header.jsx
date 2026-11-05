import { useContext, useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search, X } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";

function Header({
  showSearch = false,
  searchPlaceholder = "Search...",
  searchLabel = "Search",
  searchValue,
  onSearchChange,
  adminName,
  adminRole,
}) {
  const { profile } = useContext(AuthContext);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const query = searchValue === undefined ? localSearch : searchValue;
  const displayName = adminName || profile?.fullName || profile?.username || "Administrator";
  const displayRole = adminRole || profile?.role || "System Administrator";

  const handleSearchChange = (value) => {
    if (onSearchChange) onSearchChange(value);
    else setLocalSearch(value);
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <header className="header" ref={dropdownRef}>

      {showSearch && (
        <form className="search" role="search" onSubmit={(event) => event.preventDefault()}>
          <Search size={18} />
          <input
            type="search"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(event) => handleSearchChange(event.target.value)}
            aria-label={searchLabel}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => handleSearchChange("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </form>
      )}

      <div className="header-right">

        <button
          type="button"
          className="notification-button"
          onClick={() => {
            setNotificationsOpen((prev) => !prev);
          }}
          aria-label="View notifications"
        >
          <Bell className="notification" />
          {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
        </button>

        {notificationsOpen && (
          <div className="notification-dropdown">
            <div className="notification-dropdown-header">
              <span>Updates</span>
              <button type="button" onClick={markAllRead}>Mark all read</button>
            </div>
            <div className="notification-dropdown-list">
              {notifications.slice(0, 5).map((item) => (
                <article className={`notification-item ${item.read ? "" : "unread"}`} key={item.id}>
                  <div className="notification-item-heading">
                    <strong>{item.title}</strong>
                    {!item.read && <span className="notification-unread-dot" aria-label="Unread" />}
                  </div>
                  <p>{item.message}</p>
                  <time dateTime={item.createdAt}>
                    {new Date(item.createdAt).toLocaleString()}
                  </time>
                </article>
              ))}
              {notifications.length === 0 && (
                <div className="notification-item notification-empty">No notifications yet.</div>
              )}
            </div>
            <button
              type="button"
              className="notification-view-all"
              onClick={() => {
                setNotificationsOpen(false);
                markAllRead();
                navigate("/notifications");
              }}
            >
              Open notification center
            </button>
          </div>
        )}

        <div className="profile">
          <span className="sidebar-account-avatar" aria-hidden="true">
            {displayName.trim().charAt(0).toUpperCase()}
          </span>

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