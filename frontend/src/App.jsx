import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import CustomerLayout from "./components/CustomerLayout.jsx";
import RequireAdminAuth from "./components/RequireAdminAuth.jsx";
import RequirePharmacyAuth from "./components/RequirePharmacyAuth.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import PharmacyLayout from "./layouts/PharmacyLayout.jsx";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage.jsx";
import AdminRegistrationPage from "./pages/admin/AdminRegistrationPage.jsx";
import AdminPharmacyDetailsPage from "./pages/admin/AdminPharmacyDetailsPage.jsx";
import AdminPharmaciesPage from "./pages/admin/AdminPharmaciesPage.jsx";
import AdminUserDetailsPage from "./pages/admin/AdminUserDetailsPage.jsx";
import AdminUsersPage from "./pages/admin/AdminUsersPage.jsx";
import AdminLoginPage from "./pages/admin/AdminLoginPage.jsx";
import HomePage from "./pages/customer/HomePage.jsx";
import PharmacyDetailsPage from "./pages/customer/PharmacyDetailsPage.jsx";
import SearchResultsPage from "./pages/customer/SearchResultsPage.jsx";
import ManageStockPage from "./pages/pharmacy/ManageStockPage.jsx";
import PharmacyDashboardPage from "./pages/pharmacy/PharmacyDashboardPage.jsx";
import PharmacyMedicineFormPage from "./pages/pharmacy/PharmacyMedicineFormPage.jsx";
import PharmacyMedicinesPage from "./pages/pharmacy/PharmacyMedicinesPage.jsx";
import PharmacyLoginPage from "./pages/pharmacy/PharmacyLoginPage.jsx";
import PharmacyRegistrationPage from "./pages/pharmacy/PharmacyRegistrationPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (hash) {
        document
          .getElementById(decodeURIComponent(hash.slice(1)))
          ?.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}

function AdminRegistrationAccess() {
  const { user } = useAuth();
  return user?.role === "admin" ? <AdminLayout /> : <Outlet />;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<CustomerLayout />} path="/">
          <Route element={<HomePage />} index />
          <Route element={<SearchResultsPage />} path="search" />
          <Route element={<PharmacyDetailsPage />} path="pharmacies/:pharmacyId" />
        </Route>
        <Route element={<PharmacyLoginPage />} path="/pharmacy/login" />
        <Route element={<PharmacyRegistrationPage />} path="/pharmacy/register" />
        <Route element={<AdminLoginPage />} path="/admin/login" />
        <Route element={<AdminRegistrationAccess />}>
          <Route element={<AdminRegistrationPage />} path="/admin/register" />
        </Route>
        <Route element={<RequireAdminAuth />}>
          <Route element={<AdminLayout />} path="/admin">
            <Route element={<Navigate replace to="/admin/dashboard" />} index />
            <Route element={<AdminDashboardPage />} path="dashboard" />
            <Route element={<AdminPharmaciesPage />} path="pharmacies" />
            <Route element={<AdminPharmacyDetailsPage />} path="pharmacies/:pharmacyId" />
            <Route element={<AdminUsersPage />} path="users" />
            <Route element={<AdminUserDetailsPage />} path="users/:userId" />
          </Route>
        </Route>
        <Route element={<RequirePharmacyAuth />}>
          <Route element={<PharmacyLayout />} path="/pharmacy">
            <Route element={<Navigate replace to="/pharmacy/dashboard" />} index />
            <Route element={<PharmacyDashboardPage />} path="dashboard" />
            <Route element={<PharmacyMedicinesPage />} path="medicines" />
            <Route element={<PharmacyMedicineFormPage />} path="medicines/add" />
            <Route element={<PharmacyMedicineFormPage />} path="medicines/:medicineId/edit" />
            <Route element={<ManageStockPage />} path="medicines/:medicineId/stock" />
          </Route>
        </Route>
        <Route element={<NotFoundPage />} path="*" />
      </Routes>
    </>
  );
}

