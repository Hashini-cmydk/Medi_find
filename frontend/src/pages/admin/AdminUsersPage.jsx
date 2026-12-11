import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import PaginationControls from "../../components/admin/PaginationControls.jsx";
import { useAdminDashboard } from "../../layouts/AdminLayout.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import {
  listAdminUsers,
  updateAdminUserStatus,
} from "../../services/adminService.js";

const roles = [
  ["all", "All accounts"],
  ["customer", "Customers"],
  ["pharmacy", "Pharmacy owners"],
];

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1.5 text-xs font-semibold capitalize ${
        status === "active"
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function AdminUsersPage() {
  const { refreshDashboard } = useAdminDashboard();
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ users: [], pagination: { page: 1, totalPages: 0, total: 0 } });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError("");
      try {
        setData(
          await listAdminUsers({
            role,
            status,
            q: search.trim() || undefined,
            page,
            signal: controller.signal,
          }),
        );
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, search ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [role, status, search, page, refreshKey]);

  async function changeStatus(user) {
    const nextStatus = user.status === "active" ? "disabled" : "active";
    if (
      nextStatus === "disabled" &&
      !window.confirm(`Disable access for ${user.name}?`)
    ) {
      return;
    }

    setBusyId(user.id);
    setActionError("");
    try {
      await updateAdminUserStatus(user.id, nextStatus);
      await refreshDashboard();
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
            Account management
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            Users
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            View customer and pharmacy-owner accounts and manage access.
          </p>
        </div>
        <span className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800">
          {data.pagination.total} accounts
        </span>
      </div>

      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {roles.map(([value, label]) => (
            <button
              aria-pressed={role === value}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                role === value
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700"
              }`}
              key={value}
              onClick={() => {
                setRole(value);
                setPage(1);
              }}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label>
            <span className="sr-only">Filter by account status</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100 sm:w-auto"
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              value={status}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </label>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">Search users</span>
            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" name="search" size={18} />
            <input
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search name or email"
              type="search"
              value={search}
            />
          </label>
        </div>
      </div>

      {actionError && (
        <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {actionError}
        </p>
      )}

      {isLoading ? (
        <div aria-label="Loading users" className="space-y-3" role="status">
          {[0, 1, 2].map((item) => (
            <div className="h-24 animate-pulse rounded-2xl bg-white" key={item} />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-900">User accounts could not be loaded</p>
          <p className="mt-2 text-sm text-red-800">{error}</p>
          <button
            className="mt-4 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-red-900"
            onClick={() => setRefreshKey((current) => current + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : data.users.length ? (
        <>
          <div className="space-y-3">
            {data.users.map((user) => (
              <article
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                key={user.id}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <Icon name={user.role === "pharmacy" ? "cross" : "users"} size={19} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-ink">{user.name}</h2>
                      <StatusBadge status={user.status} />
                    </div>
                    <p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>
                    <p className="mt-1 text-xs capitalize text-slate-400">
                      {user.role === "pharmacy" ? "Pharmacy owner" : "Customer"}
                      {user.pharmacy?.name ? ` · ${user.pharmacy.name}` : ""}
                      {user.pharmacy?.approvalStatus
                        ? ` · pharmacy ${user.pharmacy.approvalStatus}`
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    to={`/admin/users/${user.id}`}
                  >
                    View details
                    <Icon name="arrow" size={15} />
                  </Link>
                  <button
                    className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${
                      user.status === "active"
                        ? "border border-red-200 text-red-700 hover:bg-red-50"
                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                    disabled={busyId === user.id}
                    onClick={() => changeStatus(user)}
                    type="button"
                  >
                    {busyId === user.id
                      ? "Saving…"
                      : user.status === "active"
                        ? "Disable"
                        : "Enable"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <PaginationControls
            onChange={setPage}
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
          />
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Icon name="users" size={22} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">No users found</h2>
          <p className="mt-2 text-sm text-slate-500">
            Try a different role, status, or search term.
          </p>
        </div>
      )}
    </div>
  );
}
