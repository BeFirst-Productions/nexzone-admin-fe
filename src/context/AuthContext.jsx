import { createContext, useContext, useState, useEffect } from "react";
import axiosInstance from "@/api/axiosInstance";
import { useNavigate } from "react-router-dom";
import { signIn } from "@/api/apis";
import { 
  setAccessToken as setGlobalAccessToken, 
  clearAccessToken, 
  setRefreshToken, 
  getRefreshToken, 
  clearRefreshToken 
} from "@/api/tokenService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate()

  // ✅ Keep global token in sync with state
  useEffect(() => {
    if (accessToken) {
      setGlobalAccessToken(accessToken);
    } else {
      clearAccessToken();
    }
  }, [accessToken]);

  // ✅ AUTO LOGIN ON PAGE REFRESH
  useEffect(() => {
    const refresh = async () => {
      const storedRefreshToken = getRefreshToken();
      
      if (!storedRefreshToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await axiosInstance.post("/admin/auth/refresh", { 
          refreshToken: storedRefreshToken 
        });
        const payload = res.data;

        const token = payload.accessToken ||
          payload.token ||
          (payload.data && (payload.data.accessToken || payload.data.token));

        // Note: The refresh endpoint might not return user data, 
        // if so we might need a separate endpoint to get current user info.
        // For now, let's see what the backend returns.
        const userData = payload.user ||
          payload.userData ||
          payload.admin ||
          (payload.data && (payload.data.user || payload.data.userData || payload.data.admin));

        if (token) {
          setAccessToken(token);
          if (userData) {
            setUser(userData);
          }
        } else {
          setUser(null);
          setAccessToken(null);
          clearRefreshToken();
        }
      } catch (err) {
        console.error("Refresh failed on auto-login:", err);
        setUser(null);
        setAccessToken(null);
        clearRefreshToken();
      } finally {
        setLoading(false);
      }
    };

    refresh();
  }, []);

  // ✅ LOGIN
  const logIn = async (userData) => {
    try {
      const res = await signIn(userData);
      console.log("Login full response payload:", res);

      // Check for token in multiple possible locations and keys
      const token = res.accessToken ||
        res.token ||
        (res.data && (res.data.accessToken || res.data.token));

      const refreshToken = res.refreshToken ||
        (res.data && res.data.refreshToken);

      // Check for user in multiple possible locations and keys
      const user = res.user ||
        res.userData ||
        res.admin ||
        (res.data && (res.data.user || res.data.userData || res.data.admin));

      if (token && user) {
        setAccessToken(token);
        setUser(user);
        if (refreshToken) {
          setRefreshToken(refreshToken);
        }
        navigate("/");
        return { success: true };
      } else {
        return { success: false, message: "Invalid response from server" };
      }

    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || "An error occurred during login"
      };
    }
  };

  // ✅ LOGOUT
  const logout = async () => {
    try {
      await axiosInstance.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setAccessToken(null);
      clearRefreshToken();
      navigate("/login");
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, accessToken, logIn, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
