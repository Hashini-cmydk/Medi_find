import { useEffect, useState } from "react";
import Icon from "./common/Icon.jsx";
import MedicineFilter from "./MedicineFilter.jsx";

const distanceOptions = [1, 5, 10, 25, 50, 100];

export default function AdvancedSearchPanel({
  initialCategory = "",
  initialAvailability = "all",
  initialMinPrice = "",
  initialMaxPrice = "",
  initialRadiusKm = 10,
  hasCoordinates = false,
  onApply,
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [category, setCategory] = useState(initialCategory);
  const [availability, setAvailability] = useState(initialAvailability);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [radiusKm, setRadiusKm] = useState(String(initialRadiusKm));
  const [error, setError] = useState("");

  useEffect(() => {
    setCategory(initialCategory);
    setAvailability(initialAvailability);
    setMinPrice(initialMinPrice);
    setMaxPrice(initialMaxPrice);
    setRadiusKm(String(initialRadiusKm));
  }, [
    initialCategory,
    initialAvailability,
    initialMinPrice,
    initialMaxPrice,
    initialRadiusKm,
  ]);

  function changeAvailability(value) {
    setAvailability(value);
    setError("");
    if (value === "unavailable") {
      setMinPrice("");
      setMaxPrice("");
    }
  }

  function submit(event) {
    event.preventDefault();
    setError("");
    if (minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice)) {
      setError("Minimum price cannot be greater than maximum price.");
      return;
    }

    onApply({
      category: category.trim(),
      availability,
      minPrice,
      maxPrice,
      radiusKm: Number(radiusKm),
    });
  }

  function reset() {
    setCategory("");
    setAvailability("all");
    setMinPrice("");
    setMaxPrice("");
    setRadiusKm("10");
    setError("");
    onApply({
      category: "",
      availability: "all",
      minPrice: "",
      maxPrice: "",
      radiusKm: 10,
    });
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-400";

  return (
    <section className="mb-7 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <button
        aria-controls="advanced-search-panel"
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        <span className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Icon name="filter" size={18} />
          </span>
          <span>
            <strong className="block text-sm text-ink">Advanced search</strong>
            <span className="mt-1 block text-xs text-slate-500">
              Category, availability, distance, and price
            </span>
          </span>
        </span>
        <Icon className={`transition-transform ${isOpen ? "rotate-180" : ""}`} name="chevron" size={19} />
      </button>

      {isOpen && (
        <form
          className="grid gap-4 border-t border-slate-100 p-5 sm:grid-cols-2 xl:grid-cols-3"
          id="advanced-search-panel"
          onSubmit={submit}
        >
          <MedicineFilter
            availability={availability}
            category={category}
            onAvailabilityChange={changeAvailability}
            onCategoryChange={setCategory}
          />
          <label className="block text-sm font-semibold text-slate-700">
            Minimum price (LKR)
            <input
              className={inputClass}
              disabled={availability === "unavailable"}
              min="0"
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="Any"
              step="0.01"
              type="number"
              value={minPrice}
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Maximum price (LKR)
            <input
              className={inputClass}
              disabled={availability === "unavailable"}
              min="0"
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Any"
              step="0.01"
              type="number"
              value={maxPrice}
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Pharmacy distance
            <select
              className={inputClass}
              disabled={!hasCoordinates}
              onChange={(event) => setRadiusKm(event.target.value)}
              value={radiusKm}
            >
              {distanceOptions.map((distance) => (
                <option key={distance} value={distance}>
                  Within {distance} km
                </option>
              ))}
            </select>
            {!hasCoordinates && (
              <span className="mt-1.5 block text-xs font-normal text-slate-400">
                Use your current location to filter by distance.
              </span>
            )}
          </label>
          <div className="flex flex-col justify-end gap-2 sm:col-span-2 xl:flex-row xl:items-end xl:justify-end">
            {error && (
              <p className="mr-auto self-center text-sm text-red-700" role="alert">
                {error}
              </p>
            )}
            <button
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              onClick={reset}
              type="button"
            >
              Reset filters
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              type="submit"
            >
              <Icon name="filter" size={17} />
              Apply filters
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
