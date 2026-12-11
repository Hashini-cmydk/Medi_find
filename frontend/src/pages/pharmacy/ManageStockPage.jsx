import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { usePharmacyDashboard } from "../../layouts/PharmacyLayout.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import {
  listPharmacyMedicines,
  updatePharmacyStock,
} from "../../services/pharmacyOwnerService.js";
import { formatCurrency } from "../../utils/format.js";

export default function ManageStockPage() {
  const { medicineId } = useParams();
  const navigate = useNavigate();
  const { dashboard, refreshDashboard } = usePharmacyDashboard();
  const [medicine, setMedicine] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isApproved = dashboard.pharmacy.approvalStatus === "approved";

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    listPharmacyMedicines({ signal: controller.signal })
      .then((medicines) => {
        const listing = medicines.find((item) => item.id === medicineId);
        if (!listing) {
          setError("This medicine is not listed in your pharmacy inventory.");
          return;
        }
        setMedicine(listing);
        setQuantity(String(listing.quantity));
        setUnitPrice(String(listing.unitPrice));
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [medicineId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      await updatePharmacyStock(medicineId, {
        quantity: Number(quantity),
        unitPrice: Number(unitPrice),
      });
      await refreshDashboard();
      navigate("/pharmacy/medicines");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50";

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-700"
        to="/pharmacy/medicines"
      >
        <Icon className="rotate-180" name="arrow" size={16} />
        Back to medicines
      </Link>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
          Stock management
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
          Manage stock
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Update your current quantity and listed price.
        </p>
      </div>

      {isLoading ? (
        <div aria-label="Loading stock details" className="h-72 animate-pulse rounded-2xl bg-white" role="status" />
      ) : error && !medicine ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-900">Stock details could not be loaded</p>
          <p className="mt-2 text-sm text-red-800">{error}</p>
        </div>
      ) : (
        <form className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" onSubmit={handleSubmit}>
          <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon name="pill" size={21} />
            </span>
            <div>
              <h2 className="font-semibold text-ink">{medicine?.name}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {[medicine?.genericName, medicine?.strength, medicine?.dosageForm]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Current: {medicine?.quantity} units ·{" "}
                {formatCurrency(medicine?.unitPrice ?? 0)}
              </p>
            </div>
          </div>

          {!isApproved && (
            <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Stock changes are disabled until your pharmacy is approved.
            </p>
          )}

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700">
              Quantity in stock
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                min="0"
                onChange={(event) => setQuantity(event.target.value)}
                required
                step="1"
                type="number"
                value={quantity}
              />
              <span className="mt-1.5 block text-xs font-normal text-slate-400">
                Set to 0 to mark this medicine as unavailable.
              </span>
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Price per unit (LKR)
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                min="0"
                onChange={(event) => setUnitPrice(event.target.value)}
                required
                step="0.01"
                type="number"
                value={unitPrice}
              />
            </label>
          </div>

          {medicine && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <Icon
                className={Number(quantity) > 0 ? "text-emerald-600" : "text-slate-400"}
                name={Number(quantity) > 0 ? "check" : "box"}
                size={17}
              />
              Availability:{" "}
              <strong className="font-semibold text-ink">
                {Number(quantity) > 0 ? "Available to customers" : "Out of stock"}
              </strong>
            </div>
          )}

          {error && (
            <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="mt-7 flex justify-end border-t border-slate-100 pt-6">
            <button
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!isApproved || isSaving || !medicine}
              type="submit"
            >
              <Icon name="save" size={17} />
              {isSaving ? "Saving…" : "Save stock"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
