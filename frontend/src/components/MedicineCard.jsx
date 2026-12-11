import PharmacyCard from "./PharmacyCard.jsx";
import Icon from "./common/Icon.jsx";
import { formatCurrency } from "../utils/format.js";

export default function MedicineCard({
  medicine,
  pharmacies = [],
  availablePharmacyCount = pharmacies.length,
  stock,
  compact = false,
  userCoordinates = null,
}) {
  return (
    <article
      className={`rounded-3xl border border-slate-200 bg-white ${compact ? "p-5" : "p-6 sm:p-7"}`}
    >
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="flex min-w-0 gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <Icon name="pill" size={24} />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-ink">{medicine.name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {medicine.genericName}
              {medicine.brand ? ` · ${medicine.brand}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {medicine.strength && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {medicine.strength}
                </span>
              )}
              {medicine.dosageForm && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
                  {medicine.dosageForm}
                </span>
              )}
              {medicine.category && (
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                  {medicine.category}
                </span>
              )}
              {medicine.prescriptionRequired && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  Prescription required
                </span>
              )}
            </div>
          </div>
        </div>
        {stock ? (
          <div className="shrink-0 sm:text-right">
            <p className="text-xl font-semibold text-ink">
              {formatCurrency(stock.unitPrice)}
            </p>
            <p className="mt-1 text-sm font-medium text-emerald-700">
              {stock.quantity} in stock
            </p>
          </div>
        ) : (
          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-700">
            <Icon name="box" size={16} />
            {availablePharmacyCount} {availablePharmacyCount === 1 ? "pharmacy" : "pharmacies"}
          </span>
        )}
      </div>

      {!stock && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-700">
            Available nearby
          </h3>
          {pharmacies.length ? (
            <div className="grid gap-3 xl:grid-cols-2">
              {pharmacies.slice(0, 4).map((pharmacy) => (
                <PharmacyCard
                  key={`${medicine.id}-${pharmacy.id}`}
                  compact
                  pharmacy={pharmacy}
                  userCoordinates={userCoordinates}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-500">
              No nearby pharmacy currently lists this medicine in stock.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

