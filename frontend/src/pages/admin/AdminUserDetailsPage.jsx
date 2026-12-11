import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import { getAdminUser, updateAdminUserStatus } from "../../services/adminService.js";

function formatAddress(address) {
  return [
    address?.street,
    address?.city,
    address?.state,
    address?.postalCode,
    address?.country,
  ]
    .filter(Boolean)
    .join(", ");
}

function formatDate(value) {
  if (!value) return "Not available";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdminUserDetailsPage() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [pharmacy, setPharmacy] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    getAdminUser(userId, { signal: controller.signal })
      .then((data) => {
        setUser(data.user);
        setPharmacy(data.pharmacy);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [userId]);

  async function toggleStatus() {
    const nextStatus = user.status === "active" ? "disabled" : "active";
    if (
      nextStatus === "disabled" &&
      !window.confirm(`Disable access for ${user.name}?`)
    ) {
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      const updated = await updateAdminUserStatus(userId, nextStatus);
      setUser((current) => ({ ...current, ...updated }));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-700"
        to="/admin/users"
      >
        <Icon className="rotate-180" name="arrow" size={16} />
        Back to users
      </Link>

      {isLoading ? (
        <div aria-label="Loading user details" className="space-y-4" role="status">
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
          <div className="h-52 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : error && !user ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-semibold text-red-900">User details could not be loaded</h1>
          <p className="mt-2 text-sm text-red-800">{error}</p>
        </div>
      ) : user ? (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon name={user.role === "pharmacy" ? "cross" : "users"} size={23} />
                </span>
                <div>
                  <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1.5 text-xs font-semibold capitalize text-brand-700">
                    {user.role === "pharmacy" ? "Pharmacy owner" : "Customer"}
                  </span>
                  <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                    {user.name}
                  </h1>
                  <p className="mt-2 break-all text-sm text-slate-500">{user.email}</p>
                </div>
              </div>
              <button
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                  user.status === "active"
                    ? "border border-red-200 text-red-700 hover:bg-red-50"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}
                disabled={isSaving}
                onClick={toggleStatus}
                type="button"
              >
                <Icon name={user.status === "active" ? "close" : "check"} size={16} />
                {isSaving
                  ? "Saving…"
                  : user.status === "active"
                    ? "Disable account"
                    : "Enable account"}
              </button>
            </div>

            {error && (
              <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}

            <dl className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Account status
                </dt>
                <dd className={`mt-1.5 text-sm font-semibold capitalize ${
                  user.status === "active" ? "text-emerald-700" : "text-slate-600"
                }`}>
                  {user.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Phone
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-slate-700">
                  {user.phone || "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Joined
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-slate-700">
                  {formatDate(user.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Last updated
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-slate-700">
                  {formatDate(user.updatedAt)}
                </dd>
              </div>
            </dl>
          </section>

          {pharmacy && (
            <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-700">
                    Pharmacy profile
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-ink">{pharmacy.name}</h2>
                </div>
                <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-700">
                  {pharmacy.approvalStatus}
                </span>
              </div>
              <dl className="mt-5 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    License number
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-slate-700">
                    {pharmacy.licenseNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Pharmacy phone
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-slate-700">
                    {pharmacy.phone}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Address
                  </dt>
                  <dd className="mt-1.5 text-sm leading-6 text-slate-700">
                    {formatAddress(pharmacy.address)}
                  </dd>
                </div>
              </dl>
              {pharmacy.rejectionReason && (
                <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
                  {pharmacy.rejectionReason}
                </p>
              )}
              <Link
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-500"
                to={`/admin/pharmacies/${pharmacy.id}`}
              >
                View pharmacy registration
                <Icon name="arrow" size={16} />
              </Link>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}
