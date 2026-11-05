import { createContext, useEffect, useRef, useState } from "react";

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
  const [authReady, setAuthReady] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [authError, setAuthError] = useState("");

  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme ? savedTheme === "dark" : true;
  });

  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem("admin_profile");
    return stored ? { ...DEFAULT_PROFILE, ...JSON.parse(stored) } : DEFAULT_PROFILE;
  });
  const legacyUsername = useRef(profile.username);

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        const auth = window.cmlb?.auth;
        if (!auth) {
          throw new Error("SQLite sign-in is available only in the CMLB desktop app.");
        }

        let status = await auth.status();
        if (!status.configured) {
          const legacyPassword = localStorage.getItem("admin_password");
          if (legacyPassword) {
            const migration = await auth.migrateLegacy({
              username: legacyUsername.current || "admin",
              password: legacyPassword,
            });
            if (migration.migrated) {
              localStorage.removeItem("admin_password");
              status = { configured: true, username: migration.username };
            } else {
              status = await auth.status();
            }
          }
        } else {
          localStorage.removeItem("admin_password");
        }

        if (active) {
          setSetupRequired(!status.configured);
          if (status.username) {
            setProfile((current) => ({ ...current, username: status.username }));
          }
        }
      } catch (error) {
        if (active) setAuthError(error.message || "Could not initialize SQLite sign-in.");
      } finally {
        if (active) setAuthReady(true);
      }
    }

    initializeAuth();
    return () => {
      active = false;
    };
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

  const signIn = async (username, password) => {
    const auth = window.cmlb?.auth;
    if (!auth) {
      throw new Error("SQLite sign-in is available only in the CMLB desktop app.");
    }

    const result = setupRequired
      ? await auth.setup({ username, password })
      : await auth.login({ username, password });

    if (!result.authenticated && !setupRequired) return result;

    setProfile((current) => ({ ...current, username: result.username }));
    setSetupRequired(false);
    setAuthError("");
    setAuthenticated(true);
    return { authenticated: true };
  };

  return (
    <AuthContext.Provider
      value={{
        authenticated,
        setAuthenticated,
        darkMode,
        setDarkMode,
        profile,
        setProfile,
        authReady,
        setupRequired,
        authError,
        signIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
