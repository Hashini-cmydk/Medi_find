import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getApiErrorMessage } from "../services/apiClient.js";
import { getPharmacyDashboard } from "../services/pharmacyOwnerService.js";
import Icon from "../components/common/Icon.jsx";

function PharmacyStatus({ pharmacy }) {
  if (pharmacy.approvalStatus === "approved") return null;

  const rejected = pharmacy.approvalStatus === "rejected";
  return (
    <div
      className={`mb-7 rounded-2xl border p-4 sm:p-5 ${
        rejected
          ? "border-red-200 bg-red-50 text-red-900"
          : "border-amber-200 bg-amber-50 text-amber-950"
      }`}
      role="status"
    >
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 shrink-0" name={rejected ? "alert" : "clock"} size={20} />
        <div>
          <strong className="block">
            {rejected ? "Pharmacy application needs attention" : "Approval is pending"}
          </strong>
          <p className="mt-1 text-sm leading-6 opacity-90">
            {rejected
              ? pharmacy.rejectionReason || "Contact MediFind support to learn what needs to be updated."
              : "You can review your inventory, but changes will be available after your pharmacy is approved."}
          </p>
        </div>
      </div>
    </div>
  );
}

function DashboardLoadError({ error, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
      <h1 className="text-lg font-semibold text-red-900">Dashboard could not be loaded</h1>
      <p className="mt-2 text-sm leading-6 text-red-800">{error}</p>
      <button
        className="mt-4 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-red-900 shadow-sm"
        onClick={onRetry}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}

export function usePharmacyDashboard() {
  return useOutletContext();
}

export default function PharmacyLayout() {
  const { user, signOut } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (signal) => {
    setIsLoading(true);
    setError("");
    try {
      setDashboard(await getPharmacyDashboard({ signal }));
    } catch (requestError) {
      if (!signal?.aborted) setError(getApiErrorMessage(requestError));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
      isActive
        ? "bg-brand-50 text-brand-700"
        : "text-slate-600 hover:bg-slate-50 hover:text-ink"
    }`;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link className="flex items-center gap-3" to="/pharmacy/dashboard">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500 text-white">
              <Icon name="cross" size={24} />
            </span>
            <span>
              <strong className="block text-lg font-bold tracking-tight text-ink">
                Medi<span className="text-brand-500">Find</span>
              </strong>
              <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Pharmacy portal
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-slate-600 sm:inline">
              {user?.name}
            </span>
            <button
              aria-label="Log out"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 sm:px-4"
              onClick={signOut}
              type="button"
            >
              <Icon name="logout" size={17} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid min-w-0 max-w-[1440px] gap-6 px-4 py-5 sm:px-8 sm:py-8 lg:grid-cols-[245px_minmax(0,1fr)]">
        <aside className="h-fit min-w-0 rounded-2xl border border-slate-200 bg-white p-3 lg:sticky lg:top-6">
          <p className="px-3 pb-2 pt-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>
          <nav aria-label="Pharmacy dashboard" className="flex min-w-0 gap-2 overflow-x-auto lg:flex-col">
            <NavLink className={navClass} to="/pharmacy/dashboard">
              <Icon name="dashboard" size={19} />
              Dashboard
            </NavLink>
            <NavLink className={navClass} end to="/pharmacy/medicines">
              <Icon name="box" size={19} />
              Medicines
            </NavLink>
            <NavLink className={navClass} to="/pharmacy/medicines/add">
              <Icon name="plus" size={19} />
              Add medicine
            </NavLink>
          </nav>
          <div className="mt-4 hidden rounded-xl bg-brand-50 p-4 lg:block">
            <p className="text-xs font-semibold text-brand-900">Keep stock up to date</p>
            <p className="mt-1 text-xs leading-5 text-brand-700">
              Customers see the inventory and prices you list here.
            </p>
          </div>
        </aside>

        <main className="min-w-0">
          {isLoading ? (
            <div aria-label="Loading pharmacy dashboard" className="space-y-5" role="status">
              <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
              <div className="h-32 animate-pulse rounded-2xl bg-white" />
              <div className="h-52 animate-pulse rounded-2xl bg-white" />
            </div>
          ) : error ? (
            <DashboardLoadError error={error} onRetry={() => loadDashboard()} />
          ) : (
            <>
              <PharmacyStatus pharmacy={dashboard.pharmacy} />
              <Outlet context={{ dashboard, refreshDashboard: () => loadDashboard() }} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
