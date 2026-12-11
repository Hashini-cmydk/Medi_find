import { Link } from "react-router-dom";
import { formatCurrency, formatDistance } from "../utils/format.js";
import Icon from "./common/Icon.jsx";

function formatAddress(address) {
  return [address?.street, address?.city, address?.state]
    .filter(Boolean)
    .join(", ");
}

export default function PharmacyCard({
  pharmacy,
  compact = false,
  userCoordinates = null,
}) {
  const quantity = pharmacy.quantity;
  const hasStock = Number.isFinite(quantity);
  const detailsUrl = userCoordinates
    ? `/pharmacies/${pharmacy.id}?latitude=${userCoordinates.lat}&longitude=${userCoordinates.lng}`
    : `/pharmacies/${pharmacy.id}`;

  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white transition hover:border-brand-200 hover:shadow-[0_12px_30px_rgba(31,83,115,0.08)] ${compact ? "p-4" : "p-5"}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-700">
            <Icon name="shield" size={13} />
            Verified
          </span>
          <h3 className="mt-3 truncate text-lg font-semibold text-ink">
            {pharmacy.name}
          </h3>
        </div>
        {pharmacy.distanceKm !== undefined && (
          <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
            {formatDistance(pharmacy.distanceKm)}
          </span>
        )}
      </div>

      <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-500">
        <Icon className="mt-0.5 shrink-0 text-slate-400" name="location" size={17} />
        <span>{formatAddress(pharmacy.address) || "Address not available"}</span>
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {hasStock ? (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
              quantity > 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <Icon name={quantity > 0 ? "check" : "box"} size={14} />
            {quantity > 0 ? `${quantity} in stock` : "Out of stock"}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            <Icon name="box" size={14} />
            Stock varies by medicine
          </span>
        )}
        {Number.isFinite(pharmacy.unitPrice) && (
          <span className="text-sm font-semibold text-ink">
            {formatCurrency(pharmacy.unitPrice)}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
        <Link
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-100"
          to={detailsUrl}
        >
          View pharmacy
          <Icon name="arrow" size={16} />
        </Link>
        {pharmacy.phone && (
          <a
            aria-label={`Call ${pharmacy.name}`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            href={`tel:${pharmacy.phone}`}
          >
            <Icon name="phone" size={18} />
          </a>
        )}
      </div>
    </article>
  );
}

