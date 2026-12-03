import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import axios from "axios";

const AuthContext = createContext();

function parseJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    if (!stored || stored === "undefined") return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [logoutTimerId, setLogoutTimerId] = useState(null);

  const isAuthenticated = Boolean(token);

  const handleResponse = useCallback(async (res) => {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error inesperado");
      return data;
    }
    if (!res.ok) throw new Error("Error de servidor");
    return {};
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    if (logoutTimerId) {
      clearTimeout(logoutTimerId);
      setLogoutTimerId(null);
    }
  }, [logoutTimerId]);

  const login = useCallback(
    async ({ email, password, captcha }) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, captcha }),
        });
        const data = await handleResponse(res);

        if (data.user) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
        }

        setToken(data.token);
        localStorage.setItem("token", data.token);

        const decoded = parseJwt(data.token);
        if (!decoded || typeof decoded.exp !== "number") {
          logout();
          return;
        }
        const expMs = decoded.exp * 1000;
        const now = Date.now();
        const timeLeft = expMs - now;

        if (timeLeft <= 0) {
          logout();
          return;
        }

        const timerId = setTimeout(() => {
          logout();
        }, timeLeft);
        setLogoutTimerId(timerId);
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleResponse, logout]
  );

  const register = useCallback(
    async ({ nombre, email, password, telefono, direccion, captcha }) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre,
            email,
            password,
            telefono,
            direccion,
            captcha,
          }),
        });
        const data = await handleResponse(res);

        if (data.user) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
        setToken(data.token);
        localStorage.setItem("token", data.token);

        if (data.token) {
          const decoded = parseJwt(data.token);
          if (!decoded || typeof decoded.exp !== "number") {
            logout();
          } else {
            const expMs = decoded.exp * 1000;
            const now = Date.now();
            const timeLeft = expMs - now;
            if (timeLeft > 0) {
              const timerId = setTimeout(() => {
                logout();
              }, timeLeft);
              setLogoutTimerId(timerId);
            } else {
              logout();
            }
          }
        }
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [handleResponse, logout]
  );

  const fetchProfile = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await handleResponse(res);
      if (data.user) {
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, handleResponse]);

  const updateProfile = useCallback(
    async (payload) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await handleResponse(res);
        if (data.user) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [token, handleResponse]
  );

  const uploadPhoto = useCallback(
    async (file) => {
      setLoading(true);
      setError(null);
      try {
        const form = new FormData();
        form.append("photo", file);
        const res = await fetch("/api/auth/profile/photo", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        });
        const data = await handleResponse(res);
        if (data.user) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [token, handleResponse]
  );

  useEffect(() => {
    if (!token) return;

    try {
      const decoded = parseJwt(token);
      if (!decoded || typeof decoded.exp !== "number") {
        logout();
        return;
      }

      const expMs = decoded.exp * 1000;
      const now = Date.now();

      if (expMs <= now) {
        logout();
        return;
      }

      if (!user) {
        const storedUser = localStorage.getItem("user");
        if (storedUser && storedUser !== "undefined") {
          setUser(JSON.parse(storedUser));
        }
      }

      const timeLeft = expMs - now;
      const timerId = setTimeout(() => {
        logout();
      }, timeLeft);
      setLogoutTimerId(timerId);
    } catch {
      logout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        error,
        login,
        register,
        fetchProfile,
        updateProfile,
        uploadPhoto,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
