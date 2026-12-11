import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RequireAdminAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user || user.role !== "admin") {
    return (
      <Navigate
        replace
        state={{
          from: location,
          reason: user ? "role" : undefined,
        }}
        to="/admin/login"
      />
    );
  }

  return <Outlet />;
}
