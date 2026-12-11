import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Icon from "../../components/common/Icon.jsx";
import MedicineCard from "../../components/MedicineCard.jsx";
import PharmacyMap from "../../components/PharmacyMap.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import { getPharmacyDetails } from "../../services/pharmacyService.js";
import { formatDistance } from "../../utils/format.js";
import { getDirectionsUrl } from "../../utils/location.js";

function formatAddress(address) {
  return [address?.street, address?.city, address?.state, address?.postalCode, address?.country]
    .filter(Boolean)
    .join(", ");
}

function readCoordinates(searchParams) {
  const latitude = Number(searchParams.get("latitude"));
  const longitude = Number(searchParams.get("longitude"));
  if (!searchParams.has("latitude") || !searchParams.has("longitude")) return null;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
  return { lat: latitude, lng: longitude };
}

export default function PharmacyDetailsPage() {
  const { pharmacyId } = useParams();
  const [searchParams] = useSearchParams();
  const userLocation = useMemo(() => readCoordinates(searchParams), [searchParams]);
  const [pharmacy, setPharmacy] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [medicineFilter, setMedicineFilter] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    getPharmacyDetails(pharmacyId, { signal: controller.signal, coordinates: userLocation })
      .then(setPharmacy)
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [pharmacyId, userLocation]);

  const medicines = useMemo(() => {
    if (!pharmacy?.medicines) return [];
    const query = medicineFilter.trim().toLowerCase();
    if (!query) return pharmacy.medicines;
    return pharmacy.medicines.filter((medicine) =>
      [
        medicine.name,
        medicine.genericName,
        medicine.brand,
        medicine.strength,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [medicineFilter, pharmacy]);
  const pharmacyMapItems = useMemo(
    () => (pharmacy ? [pharmacy] : []),
    [pharmacy],
  );

  if (isLoading) {
    return (
      <main aria-label="Loading pharmacy details" className="mx-auto min-h-[70vh] max-w-7xl animate-pulse px-5 py-14 sm:px-8" role="status">
        <div className="h-7 w-48 rounded bg-slate-200" />
        <div className="mt-8 h-64 rounded-3xl bg-slate-100" />
        <div className="mt-6 h-48 rounded-3xl bg-slate-100" />
      </main>
    );
  }

  if (error || !pharmacy) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-7xl flex-col items-start justify-center px-5 py-16 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
          Pharmacy details
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">
          {error ? "Pharmacy could not be loaded" : "Pharmacy not found"}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
          {error || "This pharmacy may no longer be listed or has not been verified yet."}
        </p>
        <Link
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          to="/"
        >
          Return to MediFind
          <Icon name="arrow" size={16} />
        </Link>
      </main>
    );
  }

  const directionsUrl = getDirectionsUrl(pharmacy.location);

  return (
    <main className="min-h-[70vh] bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-7 flex items-center gap-2 text-sm text-slate-400">
          <Link className="transition hover:text-brand-700" to="/">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link className="transition hover:text-brand-700" to="/search?medicine=Paracetamol&location=Pune">
            Search medicines
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate font-medium text-slate-600">{pharmacy.name}</span>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="flex gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon name="cross" size={29} />
              </span>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-700">
                  <Icon name="shield" size={13} />
                  Verified pharmacy
                </span>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  {pharmacy.name}
                </h1>
                {Number.isFinite(pharmacy.distanceKm) && (
                  <p className="mt-2 text-sm font-semibold text-brand-700">
                    {formatDistance(pharmacy.distanceKm)} from your location
                  </p>
                )}
                <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-500 sm:text-base">
                  <Icon className="mt-0.5 shrink-0 text-brand-500" name="location" size={19} />
                  {formatAddress(pharmacy.address)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pl-[4.5rem] lg:pl-0">
              <a
                className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                href={`tel:${pharmacy.phone}`}
              >
                <Icon name="phone" size={17} />
                Call pharmacy
              </a>
              <a
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                href={directionsUrl}
                rel="noreferrer"
                target="_blank"
              >
                <Icon name="location" size={17} />
                Get directions
              </a>
            </div>
          </div>
          <div className="mt-7 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Contact
              </span>
              <a className="mt-2 inline-flex items-center gap-2 font-semibold text-ink hover:text-brand-700" href={`tel:${pharmacy.phone}`}>
                <Icon name="phone" size={16} />
                {pharmacy.phone}
              </a>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Location
              </span>
              <span className="mt-2 block text-sm font-semibold text-ink">
                {pharmacy.address.city}, {pharmacy.address.state}
              </span>
            </div>
          </div>
        </section>

        <div className="mt-7">
          <PharmacyMap pharmacies={pharmacyMapItems} userLocation={userLocation} />
        </div>

        <section className="mt-10">
          <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
                Live inventory
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Available medicines
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Availability and prices are provided by the pharmacy.
              </p>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Filter medicines</span>
              <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" name="search" size={18} />
              <input
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                onChange={(event) => setMedicineFilter(event.target.value)}
                placeholder="Filter medicines"
                type="search"
                value={medicineFilter}
              />
            </label>
          </div>

          {medicines.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {medicines.map((medicine) => (
                <MedicineCard
                  compact
                  key={medicine.id}
                  medicine={medicine}
                  stock={medicine}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="font-semibold text-ink">
                {pharmacy.medicines.length
                  ? "No medicines match that filter"
                  : "No available medicines are listed"}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Contact the pharmacy to confirm current availability.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

