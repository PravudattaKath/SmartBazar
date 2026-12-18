import { createContext, useContext, useState } from "react";
import { adminAuthService } from "../services/adminService";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => {
    const raw = localStorage.getItem("sb_admin_user");
    return raw ? JSON.parse(raw) : null;
  });

  const login = async (username, password) => {
    const data = await adminAuthService.login(username, password);
    localStorage.setItem("sb_admin_access_token", data.tokens.access);
    localStorage.setItem("sb_admin_refresh_token", data.tokens.refresh);
    localStorage.setItem("sb_admin_user", JSON.stringify(data.user));
    setAdminUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("sb_admin_access_token");
    localStorage.removeItem("sb_admin_refresh_token");
    localStorage.removeItem("sb_admin_user");
    setAdminUser(null);
  };

  return (
    <AdminAuthContext.Provider value={{ adminUser, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => useContext(AdminAuthContext);
