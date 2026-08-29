import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useContext } from "react";

import "./styles/Dashboard.css";

import { AuthContext } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Violations from "./pages/Violations";
import Rules from "./pages/Rules";
import Reports from "./pages/Reports";
import Staff from "./pages/Staff";
import SettingsPage from "./pages/SettingsPage";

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
        path="/staff"
        element={
          <RequireAuth>
            <Staff />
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
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;