import apiClient from "./apiClient.js";

export async function getPharmacyDashboard({ signal } = {}) {
  const response = await apiClient.get("/pharmacies/me/dashboard", { signal });
  return response.data.data;
}

export async function listPharmacyMedicines({ signal } = {}) {
  const response = await apiClient.get("/pharmacies/me/medicines", { signal });
  return response.data.data.medicines;
}

export async function addPharmacyMedicine(medicine) {
  const response = await apiClient.post("/pharmacies/me/medicines", medicine);
  return response.data.data.medicine;
}

export async function updatePharmacyMedicine(medicineId, updates) {
  const response = await apiClient.patch(
    `/pharmacies/me/medicines/${medicineId}`,
    updates,
  );
  return response.data.data.medicine;
}

export async function updatePharmacyStock(medicineId, updates) {
  const response = await apiClient.patch(
    `/pharmacies/me/medicines/${medicineId}/stock`,
    updates,
  );
  return response.data.data.medicine;
}

export async function deletePharmacyMedicine(medicineId) {
  const response = await apiClient.delete(
    `/pharmacies/me/medicines/${medicineId}`,
  );
  return response.data.data;
}
