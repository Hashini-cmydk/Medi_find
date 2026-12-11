import apiClient from "./apiClient.js";
import { getCityFromLocation } from "../utils/location.js";

export async function searchMedicines({
  name,
  query,
  category,
  minPrice,
  maxPrice,
  availability = "all",
  location,
  coordinates,
  radiusKm = 10,
  signal,
} = {}) {
  const params = {
    name: name ?? query,
    category: category || undefined,
    minPrice: minPrice === "" ? undefined : minPrice,
    maxPrice: maxPrice === "" ? undefined : maxPrice,
    availability,
    page: 1,
    limit: 10,
    radiusKm,
  };

  if (coordinates) {
    params.latitude = coordinates.lat;
    params.longitude = coordinates.lng;
  } else if (location) {
    params.city = getCityFromLocation(location);
  }

  const response = await apiClient.get("/medicines/search", { params, signal });
  return response.data.data;
}

