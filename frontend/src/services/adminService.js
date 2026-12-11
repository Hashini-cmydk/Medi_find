import apiClient from "./apiClient.js";

export async function createAdminAccount(account) {
  const response = await apiClient.post("/admin/admins", account);
  return response.data.data.user;
}

export async function getAdminDashboard({ signal } = {}) {
  const response = await apiClient.get("/admin/dashboard", { signal });
  return response.data.data;
}

export async function listAdminPharmacies({
  status = "all",
  q,
  page = 1,
  limit = 20,
  signal,
} = {}) {
  const response = await apiClient.get("/admin/pharmacies", {
    params: { status, q, page, limit },
    signal,
  });
  return response.data.data;
}

export async function getAdminPharmacy(pharmacyId, { signal } = {}) {
  const response = await apiClient.get(`/admin/pharmacies/${pharmacyId}`, { signal });
  return response.data.data;
}

export async function reviewAdminPharmacy(pharmacyId, review) {
  const response = await apiClient.patch(
    `/admin/pharmacies/${pharmacyId}/approval`,
    review,
  );
  return response.data.data.pharmacy;
}

export async function listAdminUsers({
  role = "all",
  status = "all",
  q,
  page = 1,
  limit = 20,
  signal,
} = {}) {
  const response = await apiClient.get("/admin/users", {
    params: { role, status, q, page, limit },
    signal,
  });
  return response.data.data;
}

export async function getAdminUser(userId, { signal } = {}) {
  const response = await apiClient.get(`/admin/users/${userId}`, { signal });
  return response.data.data;
}

export async function updateAdminUserStatus(userId, status) {
  const response = await apiClient.patch(`/admin/users/${userId}/status`, {
    status,
  });
  return response.data.data.user;
}
