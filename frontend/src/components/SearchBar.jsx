import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Icon from "./common/Icon.jsx";

export default function SearchBar({
  initialMedicine = "",
  initialLocation = "Downtown, Pune",
  initialCoordinates = null,
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [medicine, setMedicine] = useState(initialMedicine);
  const [location, setLocation] = useState(initialLocation);
  const [coordinates, setCoordinates] = useState(initialCoordinates);
  const [locationError, setLocationError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => setMedicine(initialMedicine), [initialMedicine]);
  useEffect(() => setLocation(initialLocation), [initialLocation]);
  useEffect(() => setCoordinates(initialCoordinates), [initialCoordinates]);

  function handleLocationChange(event) {
    setLocation(event.target.value);
    setCoordinates(null);
    setLocationError("");
  }

  function useCurrentLocation() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Location access is not available in this browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({ lat: coords.latitude, lng: coords.longitude });
        setLocation("Current location");
        setIsLocating(false);
      },
      (error) => {
        const messages = {
          1: "Allow location access in your browser, or enter an area manually.",
          2: "Your location could not be determined. Try entering an area.",
          3: "Location lookup took too long. Try again or enter an area.",
        };
        setLocationError(messages[error.code] || "Location could not be determined.");
        setIsLocating(false);
      },
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 },
    );
  }

  function submitSearch(event) {
    event.preventDefault();
    const searchTerm = medicine.trim();
    if (!searchTerm) {
      setSearchError("Enter a medicine name to search.");
      return;
    }

    const params = new URLSearchParams(searchParams);
    params.set("medicine", searchTerm);
    params.set("location", location.trim());
    params.delete("name");
    params.delete("q");
    if (coordinates) {
      params.set("lat", String(coordinates.lat));
      params.set("lng", String(coordinates.lng));
      params.delete("latitude");
      params.delete("longitude");
    } else {
      params.delete("lat");
      params.delete("lng");
      params.delete("latitude");
      params.delete("longitude");
    }
    navigate(`/search?${params.toString()}`);
  }

  return (
    <div>
      <form
        className="grid overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white p-2 shadow-[0_14px_45px_rgba(27,62,86,0.10)] md:grid-cols-[1.2fr_0.85fr_auto]"
        onSubmit={submitSearch}
        role="search"
      >
        <label className="flex min-h-[76px] items-center gap-4 px-4 md:border-r md:border-slate-200 md:px-5">
          <Icon className="shrink-0 text-brand-500" name="search" size={23} />
          <span className="min-w-0 flex-1">
            <span className="block text-[0.68rem] font-bold uppercase tracking-[0.13em] text-slate-400">
              Medicine name
            </span>
            <input
              autoComplete="off"
              className="mt-1.5 w-full bg-transparent text-[0.95rem] font-medium text-ink outline-none placeholder:font-normal placeholder:text-slate-400"
              onChange={(event) => {
                setMedicine(event.target.value);
                setSearchError("");
              }}
              placeholder="Search medicine or generic name"
              type="search"
              value={medicine}
            />
          </span>
        </label>

        <label className="flex min-h-[76px] items-center gap-4 border-t border-slate-100 px-4 md:border-0 md:px-5">
          <Icon className="shrink-0 text-brand-500" name="location" size={23} />
          <span className="min-w-0 flex-1">
            <span className="block text-[0.68rem] font-bold uppercase tracking-[0.13em] text-slate-400">
              Your location
            </span>
            <input
              autoComplete="address-level2"
              className="mt-1.5 w-full bg-transparent text-[0.95rem] font-medium text-ink outline-none placeholder:font-normal placeholder:text-slate-400"
              onChange={handleLocationChange}
              placeholder="Enter an area or city"
              type="text"
              value={location}
            />
          </span>
        </label>

        <button
          className="mt-2 inline-flex min-h-[64px] items-center justify-center gap-3 rounded-[1.1rem] bg-brand-500 px-7 text-base font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-100 md:mt-0 md:min-w-[220px]"
          type="submit"
        >
          <Icon name="search" size={21} />
          Find medicine
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-sm">
        <button
          className="inline-flex items-center gap-2 font-medium text-brand-700 transition hover:text-brand-500 disabled:cursor-wait disabled:opacity-60"
          disabled={isLocating}
          onClick={useCurrentLocation}
          type="button"
        >
          <Icon name="location" size={17} />
          {isLocating ? "Finding your location…" : "Use my current location"}
        </button>
        <span className="text-xs text-slate-400">Results from verified pharmacies</span>
      </div>
      {searchError && (
        <p className="mt-2 px-1 text-sm text-red-600" role="alert">
          {searchError}
        </p>
      )}
      {locationError && (
        <p className="mt-2 px-1 text-sm text-amber-700" role="status">
          {locationError}
        </p>
      )}
    </div>
  );
}

