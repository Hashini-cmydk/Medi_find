import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { usePharmacyDashboard } from "../../layouts/PharmacyLayout.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import {
  deletePharmacyMedicine,
  listPharmacyMedicines,
} from "../../services/pharmacyOwnerService.js";
import { formatCurrency } from "../../utils/format.js";

function AvailabilityBadge({ medicine }) {
  const available = medicine.availability === "available";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
        available
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      <Icon name={available ? "check" : "box"} size={14} />
      {available ? "Available" : "Unavailable"}
    </span>
  );
}

export default function PharmacyMedicinesPage() {
  const { dashboard, refreshDashboard } = usePharmacyDashboard();
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const isApproved = dashboard.pharmacy.approvalStatus === "approved";

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    listPharmacyMedicines({ signal: controller.signal })
      .then(setMedicines)
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const filteredMedicines = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return medicines;
    return medicines.filter((medicine) =>
      [medicine.name, medicine.genericName, medicine.brand, medicine.category]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [medicines, search]);

  async function handleDelete(medicine) {
    if (
      !window.confirm(
        `Remove ${medicine.name} from your pharmacy inventory? The shared medicine catalog entry will remain available to other pharmacies.`,
      )
    ) {
      return;
    }

    setDeletingId(medicine.id);
    setActionError("");
    try {
      await deletePharmacyMedicine(medicine.id);
      setMedicines((current) => current.filter((item) => item.id !== medicine.id));
      await refreshDashboard();
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
            Inventory
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            Medicines
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage the products, prices, and stock customers can find.
          </p>
        </div>
        <Link
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
            isApproved
              ? "bg-brand-500 text-white hover:bg-brand-700"
              : "pointer-events-none bg-slate-200 text-slate-500"
          }`}
          to="/pharmacy/medicines/add"
        >
          <Icon name="plus" size={18} />
          Add medicine
        </Link>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-slate-500">
          {medicines.length} {medicines.length === 1 ? "medicine" : "medicines"} listed
        </p>
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search inventory</span>
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" name="search" size={18} />
          <input
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search medicines"
            type="search"
            value={search}
          />
        </label>
      </div>

      {actionError && (
        <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {actionError}
        </p>
      )}

      {isLoading ? (
        <div aria-label="Loading medicines" className="space-y-3" role="status">
          {[0, 1, 2].map((item) => (
            <div className="h-24 animate-pulse rounded-2xl bg-white" key={item} />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-900">Inventory could not be loaded</p>
          <p className="mt-2 text-sm text-red-800">{error}</p>
          <button
            className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-red-900"
            onClick={() => window.location.reload()}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : filteredMedicines.length ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="hidden grid-cols-[minmax(0,1.8fr)_0.8fr_0.7fr_0.8fr_1.2fr] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-slate-400 lg:grid">
            <span>Medicine</span>
            <span>Price</span>
            <span>Quantity</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-slate-100">
            {filteredMedicines.map((medicine) => (
              <article
                className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.8fr)_0.8fr_0.7fr_0.8fr_1.2fr] lg:items-center"
                key={medicine.id}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon name="pill" size={20} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-ink">{medicine.name}</h2>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {[medicine.genericName, medicine.strength, medicine.dosageForm]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{medicine.category}</p>
                  </div>
                </div>
                <div>
                  <span className="text-[0.65rem] font-bold uppercase tracking-wide text-slate-400 lg:hidden">
                    Price{" "}
                  </span>
                  <span className="text-sm font-semibold text-ink">
                    {formatCurrency(medicine.unitPrice)}
                  </span>
                </div>
                <div>
                  <span className="text-[0.65rem] font-bold uppercase tracking-wide text-slate-400 lg:hidden">
                    Quantity{" "}
                  </span>
                  <span className="text-sm font-medium text-slate-700">
                    {medicine.quantity} units
                  </span>
                </div>
                <div>
                  <AvailabilityBadge medicine={medicine} />
                </div>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <Link
                    aria-label={`Manage stock for ${medicine.name}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                    to={`/pharmacy/medicines/${medicine.id}/stock`}
                  >
                    <Icon name="box" size={15} />
                    Stock
                  </Link>
                  <Link
                    aria-label={`Edit ${medicine.name}`}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold transition ${
                      isApproved
                        ? "text-slate-600 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                        : "pointer-events-none text-slate-400"
                    }`}
                    to={`/pharmacy/medicines/${medicine.id}/edit`}
                  >
                    <Icon name="edit" size={15} />
                    Edit
                  </Link>
                  <button
                    aria-label={`Delete ${medicine.name}`}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!isApproved || deletingId === medicine.id}
                    onClick={() => handleDelete(medicine)}
                    type="button"
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Icon name="pill" size={22} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">
            {search ? "No medicines match your search" : "Your inventory is empty"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {search
              ? "Try another medicine name, generic name, or category."
              : "Add your first medicine to start keeping your inventory up to date."}
          </p>
          {!search && isApproved && (
            <Link
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700"
              to="/pharmacy/medicines/add"
            >
              <Icon name="plus" size={17} />
              Add medicine
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
