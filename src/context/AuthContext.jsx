import { createContext, useEffect, useState } from "react";

export const AuthContext = createContext(null);

const DEFAULT_PROFILE = {
  username: "admin",
  fullName: "Administrator",
  role: "System Administrator",
  email: "admin@cmlb.edu",
  phone: "0917-000-0000",
};

export function AuthProvider({ children }) {
  const [authenticated, setAuthenticated] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme ? savedTheme === "dark" : true;
  });

  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem("admin_profile");
    return stored ? { ...DEFAULT_PROFILE, ...JSON.parse(stored) } : DEFAULT_PROFILE;
  });

  useEffect(() => {
    if (!localStorage.getItem("admin_password")) {
      localStorage.setItem("admin_password", "admin123");
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("admin_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (!authenticated) {
      localStorage.removeItem("authenticated");
      sessionStorage.removeItem("authenticated");
    }
  }, [authenticated]);

  return (
    <AuthContext.Provider
      value={{ authenticated, setAuthenticated, darkMode, setDarkMode, profile, setProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}
