import { createContext, useContext, useMemo, useState } from "react";
import { login as loginRequest } from "../services/authService.js";

const AuthContext = createContext(null);

function getStoredUser() {
  const id = sessionStorage.getItem("medifind_user_id");
  const name = sessionStorage.getItem("medifind_user_name");
  const email = sessionStorage.getItem("medifind_user_email");
  const role = sessionStorage.getItem("medifind_user_role");

  return id && name && email && role ? { id, name, email, role } : null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  async function signIn(credentials, requiredRole) {
    const data = await loginRequest(credentials);
    if (requiredRole && data.user.role !== requiredRole) {
      throw Object.assign(new Error("This account does not have the required role."), {
        code: "ROLE_MISMATCH",
      });
    }

    sessionStorage.setItem("medifind_token", data.token);
    sessionStorage.setItem("medifind_user_id", data.user.id);
    sessionStorage.setItem("medifind_user_name", data.user.name);
    sessionStorage.setItem("medifind_user_email", data.user.email);
    sessionStorage.setItem("medifind_user_role", data.user.role);
    setUser(data.user);
    return data.user;
  }

  function signOut() {
    for (const key of [
      "medifind_token",
      "medifind_user_id",
      "medifind_user_name",
      "medifind_user_email",
      "medifind_user_role",
    ]) {
      sessionStorage.removeItem(key);
    }
    setUser(null);
  }

  const value = useMemo(() => ({ user, signIn, signOut }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}

