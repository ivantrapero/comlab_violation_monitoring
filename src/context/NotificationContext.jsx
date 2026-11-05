import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const NotificationContext = createContext(null);
const NOTIFICATIONS_KEY = "app_notifications";
const PREFERENCES_KEY = "notification_prefs";
const DEFAULT_PREFERENCES = {
  newViolation: true,
  repeatViolation: true,
  caseResolved: true,
};

function readStoredArray(key) {
  const stored = localStorage.getItem(key);
  if (stored === null) return [];
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed)) {
    throw new TypeError(`${key} must contain a JSON array.`);
  }
  return parsed;
}

function readPreferences() {
  const stored = localStorage.getItem(PREFERENCES_KEY);
  if (stored === null) return DEFAULT_PREFERENCES;
  const parsed = JSON.parse(stored);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new TypeError("Notification preferences must be a JSON object.");
  }
  return { ...DEFAULT_PREFERENCES, ...parsed };
}

function isPopupEnabled(category, preferences) {
  const preferenceByCategory = {
    violation: "newViolation",
    repeatViolation: "repeatViolation",
    caseResolved: "caseResolved",
  };
  const key = preferenceByCategory[category];
  return key ? preferences[key] !== false : true;
}

export function dispatchAppNotification(detail) {
  window.dispatchEvent(new CustomEvent("app-notification", { detail }));
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() =>
    readStoredArray(NOTIFICATIONS_KEY)
  );
  const [preferences, setPreferences] = useState(readPreferences);
  const [toast, setToast] = useState(null);
  const [storageErrors, setStorageErrors] = useState({ notifications: "", preferences: "" });
  const notificationsRef = useRef(notifications);
  const preferencesRef = useRef(preferences);

  const updateNotifications = useCallback((update) => {
    const next = typeof update === "function" ? update(notificationsRef.current) : update;
    notificationsRef.current = next;
    setNotifications(next);
    try {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next));
      setStorageErrors((current) => ({ ...current, notifications: "" }));
      return "";
    } catch (error) {
      const message = `Could not save notifications: ${error.message}`;
      setStorageErrors((current) => ({ ...current, notifications: message }));
      return message;
    }
  }, []);

  const updatePreferences = useCallback((update) => {
    const next = typeof update === "function" ? update(preferencesRef.current) : update;
    preferencesRef.current = next;
    setPreferences(next);
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
      setStorageErrors((current) => ({ ...current, preferences: "" }));
      return "";
    } catch (error) {
      const message = `Could not save notification preferences: ${error.message}`;
      setStorageErrors((current) => ({ ...current, preferences: message }));
      return message;
    }
  }, []);

  useEffect(() => {
    const handleNotification = (event) => {
      const detail = event.detail || {};
      const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        title: detail.title || "System update",
        message: detail.message || "A system change was made.",
        category: detail.category || "system",
        createdAt: new Date().toISOString(),
        read: false,
      };

      updateNotifications((current) => [item, ...current].slice(0, 200));
      if (isPopupEnabled(item.category, preferences)) {
        setToast(item);
      }
    };

    window.addEventListener("app-notification", handleNotification);
    return () => window.removeEventListener("app-notification", handleNotification);
  }, [preferences, updateNotifications]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const markRead = useCallback((id) => {
    updateNotifications((current) =>
      current.map((item) => item.id === id ? { ...item, read: true } : item)
    );
  }, [updateNotifications]);

  const markAllRead = useCallback(() => {
    updateNotifications((current) =>
      current.map((item) => item.read ? item : { ...item, read: true })
    );
  }, [updateNotifications]);

  const clearNotifications = useCallback(() => updateNotifications([]), [updateNotifications]);

  const updatePreference = useCallback((key, value) => {
    return updatePreferences((current) => ({ ...current, [key]: value }));
  }, [updatePreferences]);

  const unreadCount = notifications.filter((item) => !item.read).length;
  const storageError = Object.values(storageErrors).filter(Boolean).join(" ");
  const value = {
    notifications,
    unreadCount,
    preferences,
    updatePreference,
    markRead,
    markAllRead,
    clearNotifications,
    storageError,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`app-toast app-toast-${toast.category}`} role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <p>{toast.message}</p>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
            ×
          </button>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider.");
  }
  return context;
}
