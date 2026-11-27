import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import API from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("virar-token")
  );
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      try {
        API.defaults.headers.common.Authorization = `Bearer ${token}`;

        const { data } = await API.get("/auth/me");
        setUser(data.user);
        localStorage.setItem("virar-user", JSON.stringify(data.user));
      } catch (error) {
        localStorage.removeItem("virar-token");
        localStorage.removeItem("virar-user");
        delete API.defaults.headers.common.Authorization;
        setToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, [token]);

  const saveSession = (data) => {
    localStorage.setItem("virar-token", data.token);
    localStorage.setItem("virar-user", JSON.stringify(data.user));

    API.defaults.headers.common.Authorization =
      `Bearer ${data.token}`;

    setToken(data.token);
    setUser(data.user);
  };

  const login = async (credentials, expectedRole = "customer") => {
    const { data } = await API.post("/auth/login", {
      ...credentials,
      expectedRole,
    });

    saveSession(data);
    return data;
  };

  const register = async (formData) => {
    const { data } = await API.post("/auth/register", formData);
    saveSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("virar-token");
    localStorage.removeItem("virar-user");

    delete API.defaults.headers.common.Authorization;

    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    authLoading,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === "admin",
    isSales: user?.role === "sales",
    isCustomer: user?.role === "customer",
    login,
    register,
    logout,
    setUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
