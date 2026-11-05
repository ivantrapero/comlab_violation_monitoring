import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "lab_violations";
const CHANGE_EVENT = "lab-violations-updated";

function readLocalViolations() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  const violations = JSON.parse(stored);
  if (!Array.isArray(violations)) {
    throw new TypeError("Saved violations must be an array.");
  }
  return violations;
}

function writeLocalViolations(violations) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(violations));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useViolations() {
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const database = window.cmlb?.violations;
      if (database) {
        const legacyData = localStorage.getItem(STORAGE_KEY);
        const legacyViolations = legacyData ? JSON.parse(legacyData) : [];
        if (!Array.isArray(legacyViolations)) {
          throw new TypeError("Saved violations must be an array.");
        }

        await database.importLegacy(legacyViolations);
        if (legacyData !== null) localStorage.removeItem(STORAGE_KEY);
        setViolations(await database.list());
      } else {
        setViolations(readLocalViolations());
      }
      setError("");
    } catch (loadError) {
      setError(`Could not load violations: ${loadError.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleChange = () => {
      if (!window.cmlb?.violations) {
        try {
          setViolations(readLocalViolations());
          setError("");
        } catch (loadError) {
          setError(`Could not load violations: ${loadError.message}`);
        }
      }
    };
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) handleChange();
    };

    window.addEventListener(CHANGE_EVENT, handleChange);
    window.addEventListener("storage", handleStorage);
    void Promise.resolve().then(refresh);

    return () => {
      window.removeEventListener(CHANGE_EVENT, handleChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [refresh]);

  const addViolation = useCallback(async (violation) => {
    const database = window.cmlb?.violations;
    if (database) {
      setViolations(await database.add(violation));
    } else {
      const updated = [violation, ...readLocalViolations()];
      writeLocalViolations(updated);
      setViolations(updated);
    }
  }, []);

  const resolveViolation = useCallback(async (id) => {
    const database = window.cmlb?.violations;
    if (database) {
      setViolations(await database.resolve(id));
    } else {
      const updated = readLocalViolations().map((violation) =>
        violation.id === id ? { ...violation, status: "Resolved" } : violation
      );
      writeLocalViolations(updated);
      setViolations(updated);
    }
  }, []);

  return { violations, loading, error, addViolation, resolveViolation };
}
