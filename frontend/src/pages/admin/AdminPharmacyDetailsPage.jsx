import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { useAdminDashboard } from "../../layouts/AdminLayout.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import { getAdminPharmacy, reviewAdminPharmacy } from "../../services/adminService.js";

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

function StatusBadge({ status }) {
  const tone = {
    pending: "bg-amber-50 text-amber-800",
    approved: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
  }[status] || "bg-slate-100 text-slate-600";

  return (
    <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${tone}`}>
      {status}
    </span>
  );
}

export default function AdminPharmacyDetailsPage() {
  const { pharmacyId } = useParams();
  const navigate = useNavigate();
  const { refreshDashboard } = useAdminDashboard();
  const [pharmacy, setPharmacy] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    getAdminPharmacy(pharmacyId, { signal: controller.signal })
      .then((data) => {
        setPharmacy(data.pharmacy);
        setInventory(data.inventory);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [pharmacyId]);

  async function review(status) {
    if (
      status === "approved" &&
      !window.confirm(`Approve ${pharmacy.name} for the MediFind network?`)
    ) {
      return;
    }

    setIsSubmitting(true);
    setError("");
    try {
      await reviewAdminPharmacy(pharmacyId, {
        status,
        ...(status === "rejected" ? { rejectionReason: rejectionReason.trim() } : {}),
      });
      await refreshDashboard();
      navigate(`/admin/pharmacies?status=${status === "approved" ? "approved" : "rejected"}`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  const coordinates = pharmacy?.location?.coordinates;
  const directionsUrl =
    coordinates?.length === 2
      ? `https://www.google.com/maps/dir/?api=1&destination=${coordinates[1]},${coordinates[0]}`
      : null;

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-700"
        to="/admin/pharmacies"
      >
        <Icon className="rotate-180" name="arrow" size={16} />
        Back to pharmacies
      </Link>

      {isLoading ? (
        <div aria-label="Loading pharmacy details" className="space-y-4" role="status">
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : error && !pharmacy ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-semibold text-red-900">Pharmacy details could not be loaded</h1>
          <p className="mt-2 text-sm text-red-800">{error}</p>
        </div>
      ) : pharmacy ? (
        <>
          <div className="mb-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-start sm:p-7">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon name="cross" size={24} />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={pharmacy.approvalStatus} />
                  {pharmacy.owner?.status === "disabled" && (
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      Owner account disabled
                    </span>
                  )}
                </div>
                <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {pharmacy.name}
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Submitted {formatDate(pharmacy.submittedAt)}
                </p>
              </div>
            </div>
            {pharmacy.approvalStatus === "pending" && (
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  disabled={isSubmitting}
                  onClick={() => review("approved")}
                  type="button"
                >
                  <Icon name="check" size={17} />
                  Approve
                </button>
                <button
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                  disabled={isSubmitting}
                  onClick={() => setShowRejectForm((visible) => !visible)}
                  type="button"
                >
                  <Icon name="close" size={17} />
                  Reject
                </button>
              </div>
            )}
          </div>

          {error && (
            <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}

          {showRejectForm && pharmacy.approvalStatus === "pending" && (
            <form
              className="mb-6 rounded-2xl border border-red-200 bg-red-50/60 p-5"
              onSubmit={(event) => {
                event.preventDefault();
                review("rejected");
              }}
            >
              <label className="block text-sm font-semibold text-red-950">
                Reason for rejection
                <textarea
                  className="mt-2 min-h-24 w-full rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-normal text-ink outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
                  maxLength={500}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  required
                  value={rejectionReason}
                />
              </label>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-white"
                  onClick={() => setShowRejectForm(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                  disabled={isSubmitting || !rejectionReason.trim()}
                  type="submit"
                >
                  {isSubmitting ? "Submitting…" : "Confirm rejection"}
                </button>
              </div>
            </form>
          )}

          {pharmacy.approvalStatus === "rejected" && pharmacy.rejectionReason && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5">
              <h2 className="text-sm font-semibold text-red-900">Rejection reason</h2>
              <p className="mt-2 text-sm leading-6 text-red-800">{pharmacy.rejectionReason}</p>
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-700">
                Registration details
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">Pharmacy and owner</h2>
              <dl className="mt-5 grid gap-5 sm:grid-cols-2">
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
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Owner name
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium text-slate-700">
                    {pharmacy.owner?.name || "Not available"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Owner email
                  </dt>
                  <dd className="mt-1.5 break-all text-sm font-medium text-slate-700">
                    {pharmacy.owner?.email || "Not available"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Owner account
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium capitalize text-slate-700">
                    {pharmacy.owner?.status || "Not available"}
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
              {directionsUrl && (
                <a
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-500"
                  href={directionsUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <Icon name="location" size={17} />
                  Open location in Maps
                </a>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-700">
                Inventory
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">Listing summary</h2>
              <dl className="mt-5 space-y-4">
                {[
                  ["Medicine listings", inventory?.totalMedicineListings ?? 0],
                  ["Available listings", inventory?.availableMedicineListings ?? 0],
                  ["Units in stock", inventory?.totalStockUnits ?? 0],
                ].map(([label, value]) => (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3" key={label}>
                    <dt className="text-sm text-slate-500">{label}</dt>
                    <dd className="text-sm font-semibold text-ink">
                      {value.toLocaleString("en-IN")}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-700">Review history</p>
                <p className="mt-2 text-sm text-slate-500">
                  {pharmacy.reviewedBy?.name
                    ? `Reviewed by ${pharmacy.reviewedBy.name}`
                    : "No review recorded"}
                </p>
                {pharmacy.reviewedAt && (
                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(pharmacy.reviewedAt)}
                  </p>
                )}
              </div>
              {pharmacy.owner?.id && (
                <Link
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-500"
                  to={`/admin/users/${pharmacy.owner.id}`}
                >
                  View owner account
                  <Icon name="arrow" size={16} />
                </Link>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
