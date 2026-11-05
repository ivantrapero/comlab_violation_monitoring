import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useContext } from "react";

import "./styles/Dashboard.css";
import "./styles/Login.css";
import "./styles/Violations.css";
import "./styles/Rules.css";
import "./styles/Reports.css";
import "./styles/SettingsPage.css";
import "./styles/Notifications.css";

import { AuthContext } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Violations from "./pages/Violations";
import Rules from "./pages/Rules";
import Reports from "./pages/Reports";
import SettingsPage from "./pages/Settingspage";
import Notifications from "./pages/Notifications";

function RequireAuth({ children }) {
  const { authenticated } = useContext(AuthContext);
  const location = useLocation();

  return authenticated ? (
    children
  ) : (
    <Navigate to="/" replace state={{ from: location }} />
  );
}

function App() {
  const { authenticated } = useContext(AuthContext);

  return (
    <Routes>
      <Route
        path="/"
        element={authenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/violations"
        element={
          <RequireAuth>
            <Violations />
          </RequireAuth>
        }
      />
      <Route path="/rules" element={<Rules />} />
      <Route
        path="/reports"
        element={
          <RequireAuth>
            <Reports />
          </RequireAuth>
        }
      />
      <Route
        path="/settings"
        element={
          <RequireAuth>
            <SettingsPage />
          </RequireAuth>
        }
      />
      <Route
        path="/notifications"
        element={
          <RequireAuth>
            <Notifications />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;