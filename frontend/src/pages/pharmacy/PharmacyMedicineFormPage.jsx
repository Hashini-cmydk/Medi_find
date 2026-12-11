import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import { usePharmacyDashboard } from "../../layouts/PharmacyLayout.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import {
  addPharmacyMedicine,
  listPharmacyMedicines,
  updatePharmacyMedicine,
} from "../../services/pharmacyOwnerService.js";

const emptyForm = {
  name: "",
  genericName: "",
  brand: "",
  strength: "",
  dosageForm: "",
  category: "",
  description: "",
  prescriptionRequired: false,
  unitPrice: "",
  quantity: "",
};

function medicineToForm(medicine) {
  return {
    name: medicine.name,
    genericName: medicine.genericName,
    brand: medicine.brand || "",
    strength: medicine.strength,
    dosageForm: medicine.dosageForm,
    category: medicine.category || "",
    description: medicine.description || "",
    prescriptionRequired: Boolean(medicine.prescriptionRequired),
    unitPrice: String(medicine.unitPrice),
    quantity: String(medicine.quantity),
  };
}

export default function PharmacyMedicineFormPage() {
  const { medicineId } = useParams();
  const navigate = useNavigate();
  const { dashboard, refreshDashboard } = usePharmacyDashboard();
  const [form, setForm] = useState(emptyForm);
  const [isLoading, setIsLoading] = useState(Boolean(medicineId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isApproved = dashboard.pharmacy.approvalStatus === "approved";

  useEffect(() => {
    if (!medicineId) {
      setForm(emptyForm);
      setIsLoading(false);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    listPharmacyMedicines({ signal: controller.signal })
      .then((medicines) => {
        const medicine = medicines.find((item) => item.id === medicineId);
        if (!medicine) {
          setError("This medicine is not listed in your pharmacy inventory.");
          return;
        }
        setForm(medicineToForm(medicine));
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [medicineId]);

  function updateField(event) {
    const { name, type, value, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    const payload = {
      ...form,
      unitPrice: Number(form.unitPrice),
      quantity: Number(form.quantity),
    };

    try {
      if (medicineId) {
        await updatePharmacyMedicine(medicineId, payload);
      } else {
        await addPharmacyMedicine(payload);
      }
      await refreshDashboard();
      navigate("/pharmacy/medicines");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-500";
  const editing = Boolean(medicineId);

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-700"
        to="/pharmacy/medicines"
      >
        <Icon className="rotate-180" name="arrow" size={16} />
        Back to medicines
      </Link>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.17em] text-brand-700">
          Inventory management
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
          {editing ? "Update medicine" : "Add medicine"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Enter accurate catalog details, pricing, and current stock quantity.
        </p>
      </div>

      {isLoading ? (
        <div aria-label="Loading medicine" className="h-96 animate-pulse rounded-2xl bg-white" role="status" />
      ) : error && editing ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-900">Medicine could not be loaded</p>
          <p className="mt-2 text-sm leading-6 text-red-800">{error}</p>
        </div>
      ) : (
        <form
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
          onSubmit={handleSubmit}
        >
          {!isApproved && (
            <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
              Inventory changes are disabled until your pharmacy is approved.
            </p>
          )}

          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700">
              Medicine name
              <input
                autoComplete="off"
                className={inputClass}
                disabled={!isApproved || isSaving}
                maxLength={160}
                name="name"
                onChange={updateField}
                required
                value={form.name}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Generic name
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                maxLength={160}
                name="genericName"
                onChange={updateField}
                required
                value={form.genericName}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Brand
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                maxLength={120}
                name="brand"
                onChange={updateField}
                value={form.brand}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Strength
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                maxLength={80}
                name="strength"
                onChange={updateField}
                placeholder="e.g. 500 mg"
                required
                value={form.strength}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Dosage form
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                maxLength={60}
                name="dosageForm"
                onChange={updateField}
                placeholder="e.g. tablet, capsule, syrup"
                required
                value={form.dosageForm}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Category
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                maxLength={100}
                name="category"
                onChange={updateField}
                placeholder="e.g. Pain relief"
                required
                value={form.category}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Price per unit (LKR)
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                min="0"
                name="unitPrice"
                onChange={updateField}
                required
                step="0.01"
                type="number"
                value={form.unitPrice}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Quantity in stock
              <input
                className={inputClass}
                disabled={!isApproved || isSaving}
                min="0"
                name="quantity"
                onChange={updateField}
                required
                step="1"
                type="number"
                value={form.quantity}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
              Description
              <textarea
                className={`${inputClass} min-h-28 resize-y`}
                disabled={!isApproved || isSaving}
                maxLength={2000}
                name="description"
                onChange={updateField}
                rows={4}
                value={form.description}
              />
            </label>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
            <input
              checked={form.prescriptionRequired}
              className="mt-0.5 size-4 accent-brand-500"
              disabled={!isApproved || isSaving}
              name="prescriptionRequired"
              onChange={updateField}
              type="checkbox"
            />
            <span>
              <strong className="block text-sm text-slate-700">
                Prescription required
              </strong>
              <span className="mt-1 block text-xs leading-5 text-slate-500">
                Mark this medicine if customers need a prescription to purchase it.
              </span>
            </span>
          </label>

          <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <Icon
              className={Number(form.quantity) > 0 ? "text-emerald-600" : "text-slate-400"}
              name={Number(form.quantity) > 0 ? "check" : "box"}
              size={18}
            />
            <span className="text-sm text-slate-600">
              Availability:{" "}
              <strong className="font-semibold text-ink">
                {Number(form.quantity) > 0 ? "Available to customers" : "Out of stock"}
              </strong>
            </span>
          </div>

          {error && (
            <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="mt-7 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              to="/pharmacy/medicines"
            >
              Cancel
            </Link>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!isApproved || isSaving}
              type="submit"
            >
              <Icon name="save" size={17} />
              {isSaving
                ? "Saving…"
                : editing
                  ? "Save changes"
                  : "Add to inventory"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
