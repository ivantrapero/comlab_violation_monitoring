import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useNotifications } from "../context/NotificationContext";
import { Bell, CheckCheck, Check, Trash2 } from "lucide-react";

function Notifications() {
  const [query, setQuery] = useState("");
  const {
    notifications,
    unreadCount,
    markAllRead,
    markRead,
    clearNotifications,
    storageError,
  } = useNotifications();
  const normalizedQuery = query.trim().toLowerCase();
  const filteredNotifications = notifications.filter((item) =>
    [item.title, item.message, item.category]
      .some((value) => String(value || "").toLowerCase().includes(normalizedQuery))
  );

  return (
    <div className="dashboard">
      <Sidebar />
      <main className="main">
        <Header
          showSearch
          searchPlaceholder="Search notifications..."
          searchLabel="Search notifications"
          searchValue={query}
          onSearchChange={setQuery}
        />
        <section className="welcome notifications-welcome">
          <div>
            <h1>Notifications</h1>
            <p>{unreadCount} unread update{unreadCount === 1 ? "" : "s"}.</p>
            {storageError && <p role="alert">{storageError}</p>}
          </div>
          <div className="notifications-actions">
            <button type="button" onClick={markAllRead} disabled={unreadCount === 0}>
              <CheckCheck size={17} /> Mark all read
            </button>
            <button
              type="button"
              className="notifications-clear"
              onClick={clearNotifications}
              disabled={notifications.length === 0}
            >
              <Trash2 size={17} /> Clear all
            </button>
          </div>
        </section>

        <section className="notifications-list" aria-live="polite">
          {filteredNotifications.map((item) => (
            <article
              className={`notifications-card ${item.read ? "read" : "unread"} notifications-${item.category}`}
              key={item.id}
            >
              <div className="notifications-card-icon" aria-hidden="true">
                <Bell size={20} />
              </div>
              <div className="notifications-card-content">
                <div className="notifications-card-heading">
                  <h2>{item.title}</h2>
                  {!item.read && <span className="notifications-status">New</span>}
                </div>
                <p>{item.message}</p>
                <div className="notifications-card-footer">
                  <span className="notifications-category">
                    {String(item.category || "system").replace(/([A-Z])/g, " $1")}
                  </span>
                  <time dateTime={item.createdAt}>
                    {new Date(item.createdAt).toLocaleString()}
                  </time>
                </div>
              </div>
              {!item.read && (
                <button
                  type="button"
                  className="notifications-mark-read"
                  onClick={() => markRead(item.id)}
                  aria-label={`Mark ${item.title} as read`}
                  title="Mark as read"
                >
                  <Check size={17} />
                </button>
              )}
            </article>
          ))}
          {notifications.length === 0 && (
            <div className="notifications-empty">
              <h2>You’re all caught up</h2>
              <p>New violation records, repeat cases, and settings updates will appear here.</p>
            </div>
          )}
          {notifications.length > 0 && filteredNotifications.length === 0 && (
            <div className="notifications-empty">
              <h2>No matching notifications</h2>
              <p>Try a different title, message, or category.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Notifications;
