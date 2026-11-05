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

  const handleSaveProfile = (event) => {
    event.preventDefault();
    const savedProfile = {
      ...profile,
      fullName: profile.fullName.trim(),
      email: profile.email.trim(),
      phone: profile.phone.trim(),
    };

    if (!savedProfile.fullName) {
      setMessage("Please enter your name.");
      return;
    }

    setProfile(savedProfile);
    setAuthProfile(savedProfile);
    setMessage("Profile information saved.");
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword.length < 12) {
      setMessage("New password must be at least 12 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirm) {
      setMessage("New passwords do not match.");
      return;
    }

    const auth = window.cmlb?.auth;
    if (!auth) {
      setMessage("SQLite password changes are available only in the CMLB desktop app.");
      return;
    }

    try {
      await auth.update({
        currentPassword: passwordForm.current,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ current: "", newPassword: "", confirm: "" });
      setMessage("Password updated successfully.");
    } catch (error) {
      setMessage(error.message || "Could not update password.");
    }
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
            <form onSubmit={handleSaveProfile}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="settings-profile-name">Name</label>
                  <input
                    id="settings-profile-name"
                    type="text"
                    value={profile.fullName}
                    maxLength={80}
                    autoComplete="name"
                    onChange={(e) => handleProfileChange("fullName", e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="settings-profile-role">Role</label>
                  <input id="settings-profile-role" type="text" value={profile.role} disabled />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="settings-profile-email">Email Address</label>
                  <input
                    id="settings-profile-email"
                    type="email"
                    value={profile.email}
                    autoComplete="email"
                    onChange={(e) => handleProfileChange("email", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="settings-profile-phone">Contact Number</label>
                  <input
                    id="settings-profile-phone"
                    type="tel"
                    value={profile.phone}
                    autoComplete="tel"
                    onChange={(e) => handleProfileChange("phone", e.target.value)}
                  />
                </div>
              </div>
              <button className="save-btn" type="submit">
                <Save size={16} /> Save Changes
              </button>
            </form>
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