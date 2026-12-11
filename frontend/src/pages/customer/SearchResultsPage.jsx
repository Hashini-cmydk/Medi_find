import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdvancedSearchPanel from "../../components/AdvancedSearchPanel.jsx";
import Icon from "../../components/common/Icon.jsx";
import MedicineCard from "../../components/MedicineCard.jsx";
import PharmacyMap from "../../components/PharmacyMap.jsx";
import SearchBar from "../../components/SearchBar.jsx";
import { getApiErrorMessage } from "../../services/apiClient.js";
import { searchMedicines } from "../../services/medicineService.js";

function readCoordinates(searchParams) {
  const latValue = searchParams.get("latitude") ?? searchParams.get("lat");
  const lngValue = searchParams.get("longitude") ?? searchParams.get("lng");
  if (latValue === null || lngValue === null) return null;
  const lat = Number(latValue);
  const lng = Number(lngValue);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const medicine =
    searchParams.get("medicine")?.trim() ||
    searchParams.get("name")?.trim() ||
    searchParams.get("q")?.trim() ||
    "";
  const category = searchParams.get("category")?.trim() ?? "";
  const location = searchParams.get("location")?.trim() || "Keppetipola";
  const availability = searchParams.get("availability") || "all";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const radiusKm = Number(searchParams.get("radiusKm") || 10);
  const coordinates = useMemo(
    () => readCoordinates(searchParams),
    [searchParams],
  );
  const hasSearchCriteria = Boolean(medicine || category);
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(hasSearchCriteria);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hasSearchCriteria) {
      setResults([]);
      setIsLoading(false);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError("");

    searchMedicines({
      name: medicine || undefined,
      category,
      minPrice,
      maxPrice,
      availability,
      radiusKm,
      location,
      coordinates,
      signal: controller.signal,
    })
      .then((data) => setResults(data.results))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(requestError));
          setResults([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [
    medicine,
    category,
    minPrice,
    maxPrice,
    availability,
    radiusKm,
    location,
    coordinates,
    hasSearchCriteria,
  ]);

  const pharmacies = useMemo(() => {
    const uniquePharmacies = new Map();
    for (const result of results) {
      for (const pharmacy of result.pharmacies) {
        if (!uniquePharmacies.has(pharmacy.id)) {
          uniquePharmacies.set(pharmacy.id, pharmacy);
        }
      }
    }
    return [...uniquePharmacies.values()];
  }, [results]);

  function applyFilters(filters) {
    const params = new URLSearchParams(searchParams);
    if (filters.category) params.set("category", filters.category);
    else params.delete("category");

    if (filters.availability === "all") params.delete("availability");
    else params.set("availability", filters.availability);

    if (filters.minPrice !== "") params.set("minPrice", filters.minPrice);
    else params.delete("minPrice");
    if (filters.maxPrice !== "") params.set("maxPrice", filters.maxPrice);
    else params.delete("maxPrice");

    if (coordinates) params.set("radiusKm", String(filters.radiusKm));
    else params.delete("radiusKm");

    setSearchParams(params);
  }

  return (
    <main className="min-h-[70vh] bg-surface">
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-7xl px-5 pb-9 pt-8 sm:px-8 sm:pb-12">
          <div className="mb-6 flex items-center gap-2 text-sm text-slate-400">
            <Link className="transition hover:text-brand-700" to="/">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-600">Search results</span>
          </div>
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
              Advanced medicine search
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Find medicines near you
            </h1>
            <p className="mt-3 text-base text-slate-500">
              Compare live stock and listed prices at verified local pharmacies.
            </p>
          </div>
          <SearchBar initialMedicine={medicine} initialLocation={location} initialCoordinates={coordinates} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <AdvancedSearchPanel
          hasCoordinates={Boolean(coordinates)}
          initialAvailability={availability}
          initialCategory={category}
          initialMaxPrice={maxPrice}
          initialMinPrice={minPrice}
          initialRadiusKm={Number.isFinite(radiusKm) ? radiusKm : 10}
          onApply={applyFilters}
        />

        {hasSearchCriteria && (
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              {medicine ? (
                <>
                  Results for{" "}
                  <strong className="font-semibold text-ink">“{medicine}”</strong>
                </>
              ) : (
                <>
                  Category:{" "}
                  <strong className="font-semibold text-ink">“{category}”</strong>
                </>
              )}
              {category && medicine && (
                <>
                  <span className="mx-2 text-slate-300">·</span>
                  {category}
                </>
              )}
              <span className="mx-2 text-slate-300">·</span>
              {coordinates ? "Using your current location" : `Near ${location}`}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <Icon name="shield" size={14} />
              Verified pharmacies only
            </span>
          </div>
        )}

        {!hasSearchCriteria ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <Icon name="search" size={25} />
            </span>
            <h2 className="mt-5 text-xl font-semibold text-ink">
              Search by medicine or category
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter a name above, or apply a category filter to browse matching medicines.
            </p>
          </div>
        ) : isLoading ? (
          <div aria-label="Loading medicine results" className="space-y-5" role="status">
            {[0, 1, 2].map((item) => (
              <div className="h-64 animate-pulse rounded-3xl bg-white" key={item} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <p className="font-semibold text-amber-900">Search is temporarily unavailable</p>
            <p className="mt-2 text-sm leading-6 text-amber-800">{error}</p>
            <button
              className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-amber-900 shadow-sm"
              onClick={() => window.location.reload()}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : results.length ? (
          <>
            <p className="mb-4 text-sm text-slate-500">
              {results.length} medicine {results.length === 1 ? "match" : "matches"} on this page
            </p>
            {(pharmacies.length > 0 || coordinates) && (
              <PharmacyMap pharmacies={pharmacies} userLocation={coordinates} />
            )}
            <div className="space-y-5">
              {results.map((result) => (
                <MedicineCard
                  availablePharmacyCount={result.availablePharmacyCount}
                  key={result.medicine.id}
                  medicine={result.medicine}
                  pharmacies={result.pharmacies}
                  userCoordinates={coordinates}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <Icon name="pill" size={25} />
            </span>
            <h2 className="mt-5 text-xl font-semibold text-ink">
              No matching medicines found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Try a different name or category, or widen the distance and price filters.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

