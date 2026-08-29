import "../styles/SettingsPage.css";
import { useState, useEffect, useContext } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";

import { Save, Moon, Sun, Eye, EyeOff } from "lucide-react";

const NOTIFICATION_PREFS = [
  { key: "emailAlerts", label: "Email Alerts", note: "Get notified by email for new violations", defaultValue: true },
  { key: "smsAlerts", label: "SMS Alerts", note: "Receive text messages for urgent cases", defaultValue: false },
  { key: "weeklyDigest", label: "Weekly Digest", note: "Summary report every Monday morning", defaultValue: true },
];

function SettingsPage() {
  const { darkMode, setDarkMode, profile: authProfile, setProfile: setAuthProfile } = useContext(AuthContext);

  const [profile, setProfile] = useState(authProfile);

  const [passwordForm, setPasswordForm] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [prefs, setPrefs] = useState(() => {
    const stored = localStorage.getItem("notification_prefs");
    return stored
      ? JSON.parse(stored)
      : Object.fromEntries(NOTIFICATION_PREFS.map((p) => [p.key, p.defaultValue]));
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("notification_prefs", JSON.stringify(prefs));
  }, [prefs]);

  const handleProfileChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = () => {
    const confirmSave = window.confirm(
      "Save profile changes? Your login username will update if it has changed."
    );

    if (!confirmSave) {
      setMessage("Profile update cancelled.");
      return;
    }

    setAuthProfile(profile);
    setMessage("Profile information saved.");
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    const savedPassword = localStorage.getItem("admin_password") || "admin123";

    if (passwordForm.current !== savedPassword) {
      setMessage("Current password is incorrect.");
      return;
    }

    if (!passwordForm.newPassword) {
      setMessage("Enter a new password.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirm) {
      setMessage("New passwords do not match.");
      return;
    }

    localStorage.setItem("admin_password", passwordForm.newPassword);
    setPasswordForm({ current: "", newPassword: "", confirm: "" });
    setMessage("Password updated successfully.");
  };

  const togglePref = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    setMessage("Notification preferences updated.");
  };

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="main">
        <Header searchPlaceholder="Search settings..." />

        <section className="welcome">
          <h1>Settings</h1>
          <p>Manage your account, preferences, and system configuration.</p>
        </section>

        {message && (
          <div className="settings-message">
            {message}
          </div>
        )}

        <section className="settings-grid">
          <div className="settings-card">
            <h2>Profile Information</h2>
            <div className="form-row">
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={profile.username}
                  onChange={(e) => handleProfileChange("username", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <input type="text" value={profile.role} disabled />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleProfileChange("email", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Contact Number</label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => handleProfileChange("phone", e.target.value)}
                />
              </div>
            </div>
            <button className="save-btn" type="button" onClick={handleSaveProfile}>
              <Save size={16} /> Save Changes
            </button>
          </div>

          <div className="settings-card">
            <h2>Change Password</h2>
            <form onSubmit={handleUpdatePassword}>
              <div className="form-group password-container">
                <label>Current Password</label>
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  value={passwordForm.current}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, current: e.target.value }))
                  }
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="eye-button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                >
                  {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="form-row">
                <div className="form-group password-container">
                  <label>New Password</label>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                    }
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="eye-button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="form-group password-container">
                  <label>Confirm New Password</label>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={passwordForm.confirm}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({ ...prev, confirm: e.target.value }))
                    }
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="eye-button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button className="save-btn" type="submit">
                <Save size={16} /> Update Password
              </button>
            </form>
          </div>

          <div className="settings-card">
            <h2>Appearance</h2>
            <div className="toggle-row">
              <div>
                <strong>Theme</strong>
                <span>Switch between light and dark interface</span>
              </div>

              <button
                type="button"
                className={`theme-toggle ${darkMode ? "dark" : "light"}`}
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? <Moon size={14} /> : <Sun size={14} />}
                {darkMode ? "Dark" : "Light"}
              </button>
            </div>
          </div>

          <div className="settings-card">
            <h2>Notification Preferences</h2>
            {NOTIFICATION_PREFS.map((pref) => (
              <div className="toggle-row" key={pref.key}>
                <div>
                  <strong>{pref.label}</strong>
                  <span>{pref.note}</span>
                </div>

                <label className="switch">
                  <input
                    type="checkbox"
                    checked={prefs[pref.key]}
                    onChange={() => togglePref(pref.key)}
                  />
                  <span className="slider" />
                </label>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default SettingsPage;