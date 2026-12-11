import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RequirePharmacyAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user || user.role !== "pharmacy") {
    return (
      <Navigate
        replace
        state={{
          from: location,
          reason: user ? "role" : undefined,
        }}
        to="/pharmacy/login"
      />
    );
  }

  return <Outlet />;
}
