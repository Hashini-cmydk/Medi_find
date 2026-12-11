import apiClient from "./apiClient.js";
import { getCityFromLocation } from "../utils/location.js";

export async function registerPharmacy(registration) {
  const response = await apiClient.post("/pharmacies/register", registration);
  return response.data.data;
}

export async function getFeaturedPharmacies({ location, coordinates, signal } = {}) {
  const params = { page: 1, limit: 3 };

  if (coordinates) {
    params.lat = coordinates.lat;
    params.lng = coordinates.lng;
  } else if (location) {
    params.city = getCityFromLocation(location);
  }

  const response = await apiClient.get("/pharmacies", { params, signal });
  return response.data.data.pharmacies;
}

export async function getPharmacyDetails(pharmacyId, { signal, coordinates } = {}) {
  const params = coordinates
    ? { latitude: coordinates.lat, longitude: coordinates.lng }
    : undefined;
  const response = await apiClient.get(`/pharmacies/${pharmacyId}`, { params, signal });
  return response.data.data.pharmacy;
}

