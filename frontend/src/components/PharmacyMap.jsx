import { useEffect, useRef, useState } from "react";
import { formatDistance } from "../utils/format.js";
import Icon from "./common/Icon.jsx";

let googleMapsPromise;

function loadGoogleMaps(apiKey) {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const callbackName = `medifindMapsReady${Date.now()}`;
    const script = document.createElement("script");
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&callback=${callbackName}&v=weekly`;

    window[callbackName] = () => {
      delete window[callbackName];
      resolve(window.google.maps);
    };
    script.onerror = () => {
      delete window[callbackName];
      script.remove();
      reject(new Error("Google Maps could not be loaded. Check the API key and network connection."));
    };
    document.head.appendChild(script);
  }).catch((error) => {
    googleMapsPromise = undefined;
    throw error;
  });

  return googleMapsPromise;
}

function coordinatesFor(pharmacy) {
  const latitude =
    pharmacy.latitude ?? pharmacy.lat ?? pharmacy.location?.coordinates?.[1];
  const longitude =
    pharmacy.longitude ?? pharmacy.lng ?? pharmacy.location?.coordinates?.[0];
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return null;
  }
  return { lat: latitude, lng: longitude };
}

function directionsUrl(point) {
  return `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`;
}

export default function PharmacyMap({ pharmacies = [], userLocation = null }) {
  const mapElement = useRef(null);
  const [mapError, setMapError] = useState("");
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    const locations = pharmacies
      .map((pharmacy) => ({ pharmacy, point: coordinatesFor(pharmacy) }))
      .filter((entry) => entry.point);
    const validUserLocation = userLocation && coordinatesFor(userLocation);
    if (locations.length === 0 && !validUserLocation) {
      setMapError("");
      return undefined;
    }

    if (!apiKey) {
      setMapError("Add VITE_GOOGLE_MAPS_API_KEY to the frontend environment to enable the interactive map.");
      return undefined;
    }

    let cancelled = false;
    let markers = [];
    setMapError("");

    loadGoogleMaps(apiKey)
      .then((maps) => {
        if (cancelled || !mapElement.current) return;

        const fallbackPoint = locations[0]?.point ?? validUserLocation;
        const map = new maps.Map(mapElement.current, {
          center: fallbackPoint,
          zoom: 12,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          clickableIcons: false,
        });
        const bounds = new maps.LatLngBounds();
        const infoWindow = new maps.InfoWindow();

        for (const { pharmacy, point } of locations) {
          const marker = new maps.Marker({
            map,
            position: point,
            title: pharmacy.name,
          });
          marker.addListener("click", () => {
            const content = document.createElement("div");
            const name = document.createElement("strong");
            name.textContent = pharmacy.name;
            content.append(name);
            if (Number.isFinite(pharmacy.distanceKm)) {
              const distance = document.createElement("div");
              distance.textContent = formatDistance(pharmacy.distanceKm);
              content.append(distance);
            }
            const directions = document.createElement("a");
            directions.className = "mt-2 inline-block font-semibold text-sky-700";
            directions.href = directionsUrl(point);
            directions.rel = "noreferrer";
            directions.target = "_blank";
            directions.textContent = "Get directions";
            content.append(directions);
            infoWindow.setContent(content);
            infoWindow.open({ map, anchor: marker });
          });
          markers.push(marker);
          bounds.extend(point);
        }

        if (validUserLocation) {
          const userMarker = new maps.Marker({
            map,
            position: validUserLocation,
            title: "Your location",
            label: { text: "You", color: "#176cae", fontWeight: "700" },
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#258fe4",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          });
          markers.push(userMarker);
          bounds.extend(validUserLocation);
        }

        if (locations.length + (validUserLocation ? 1 : 0) > 1) {
          map.fitBounds(bounds, 48);
        }
      })
      .catch((error) => {
        if (!cancelled) setMapError(error.message);
      });

    return () => {
      cancelled = true;
      markers.forEach((marker) => marker.setMap(null));
      mapElement.current?.replaceChildren();
    };
  }, [apiKey, pharmacies, userLocation]);

  const mappedPharmacies = pharmacies
    .map((pharmacy) => ({ pharmacy, point: coordinatesFor(pharmacy) }))
    .filter((entry) => entry.point);

  if (mappedPharmacies.length === 0 && !userLocation) return null;

  return (
    <section className="mb-7 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-ink">Nearby pharmacy map</h2>
          <p className="mt-1 text-xs text-slate-500">
            {mappedPharmacies.length} pharmacy{" "}
            {mappedPharmacies.length === 1 ? "location" : "locations"}
            {userLocation ? " and your current location" : ""}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="size-2.5 rounded-full bg-brand-500" />
          Your location
          <span className="ml-2 size-2.5 rounded-full bg-red-500" />
          Pharmacies
        </span>
      </div>

      {mapError ? (
        <div className="bg-slate-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <Icon className="mt-0.5 shrink-0 text-brand-700" name="location" size={20} />
            <div>
              <p className="text-sm font-semibold text-ink">Map unavailable</p>
              <p className="mt-1 text-sm leading-6 text-slate-500">{mapError}</p>
            </div>
          </div>
          {mappedPharmacies.length > 0 && (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {mappedPharmacies.map(({ pharmacy, point }) => (
                <li
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
                  key={pharmacy.id}
                >
                  <span className="min-w-0">
                    <strong className="block truncate text-sm text-ink">{pharmacy.name}</strong>
                    <span className="mt-1 block text-xs text-slate-500">
                      {formatDistance(pharmacy.distanceKm)}
                    </span>
                  </span>
                  <a
                    aria-label={`Directions to ${pharmacy.name}`}
                    className="shrink-0 rounded-lg bg-brand-50 p-2 text-brand-700 hover:bg-brand-100"
                    href={directionsUrl(point)}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <Icon name="location" size={17} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div
          aria-label="Map showing pharmacies and your location"
          className="h-[320px] w-full sm:h-[420px]"
          ref={mapElement}
          role="application"
        />
      )}
    </section>
  );
}
