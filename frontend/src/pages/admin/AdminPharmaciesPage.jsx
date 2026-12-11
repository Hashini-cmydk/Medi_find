import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import PaginationControls from "../../components/admin/PaginationControls.jsx";
import { useAdminDashboard } from "../../layouts/AdminLayout.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import { listAdminPharmacies, reviewAdminPharmacy } from "../../services/adminService.js";

const statuses = [
  ["all", "All registrations"],
  ["pending", "Pending"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
];

function StatusBadge({ status }) {
  const tone = {
    pending: "bg-amber-50 text-amber-800",
    approved: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
  }[status] || "bg-slate-100 text-slate-600";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1.5 text-xs font-semibold capitalize ${tone}`}>
      {status}
    </span>
  );
}

function formatAddress(address) {
  return [address?.city, address?.state].filter(Boolean).join(", ");
}

export default function AdminPharmaciesPage() {
  const { refreshDashboard } = useAdminDashboard();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryStatus = statuses.some(([value]) => value === searchParams.get("status"))
    ? searchParams.get("status")
    : "all";
  const [status, setStatus] = useState(queryStatus);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ pharmacies: [], pagination: { page: 1, totalPages: 0, total: 0 } });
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
          await listAdminPharmacies({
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
  }, [status, search, page, refreshKey]);

  function chooseStatus(value) {
    setStatus(value);
    setPage(1);
    setSearchParams(value === "all" ? {} : { status: value }, { replace: true });
  }

  async function approve(pharmacy) {
    if (!window.confirm(`Approve ${pharmacy.name} for the MediFind network?`)) return;
    setBusyId(pharmacy.id);
    setActionError("");
    try {
      await reviewAdminPharmacy(pharmacy.id, { status: "approved" });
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
            Network management
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            Pharmacy registrations
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review applications and see the status of every registered pharmacy.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          <Icon name="clock" size={17} />
          {data.pagination.total} shown for this filter
        </span>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {statuses.map(([value, label]) => (
          <button
            aria-pressed={status === value}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              status === value
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:text-brand-700"
            }`}
            key={value}
            onClick={() => chooseStatus(value)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>

      <label className="relative mb-5 block w-full sm:max-w-sm">
        <span className="sr-only">Search pharmacies</span>
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" name="search" size={18} />
        <input
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search name, license, or city"
          type="search"
          value={search}
        />
      </label>

      {actionError && (
        <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {actionError}
        </p>
      )}

      {isLoading ? (
        <div aria-label="Loading pharmacy registrations" className="space-y-3" role="status">
          {[0, 1, 2].map((item) => (
            <div className="h-28 animate-pulse rounded-2xl bg-white" key={item} />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-900">Pharmacy registrations could not be loaded</p>
          <p className="mt-2 text-sm text-red-800">{error}</p>
          <button
            className="mt-4 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-red-900"
            onClick={() => setRefreshKey((current) => current + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : data.pharmacies.length ? (
        <>
          <div className="space-y-3">
            {data.pharmacies.map((pharmacy) => (
              <article
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                key={pharmacy.id}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon name="cross" size={22} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-ink">{pharmacy.name}</h2>
                      <StatusBadge status={pharmacy.approvalStatus} />
                      {pharmacy.owner?.status === "disabled" && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                          Owner disabled
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {pharmacy.owner?.name || "Owner profile unavailable"}
                      {pharmacy.owner?.email ? ` · ${pharmacy.owner.email}` : ""}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      License {pharmacy.licenseNumber} · {formatAddress(pharmacy.address)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                  {pharmacy.approvalStatus === "pending" && (
                    <button
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      disabled={busyId === pharmacy.id}
                      onClick={() => approve(pharmacy)}
                      type="button"
                    >
                      <Icon name="check" size={15} />
                      {busyId === pharmacy.id ? "Approving…" : "Approve"}
                    </button>
                  )}
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    to={`/admin/pharmacies/${pharmacy.id}`}
                  >
                    View details
                    <Icon name="arrow" size={15} />
                  </Link>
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
            <Icon name="cross" size={22} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">No pharmacies found</h2>
          <p className="mt-2 text-sm text-slate-500">
            Try another status filter or search term.
          </p>
        </div>
      )}
    </div>
  );
}
