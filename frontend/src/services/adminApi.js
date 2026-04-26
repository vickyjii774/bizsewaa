// src/services/adminApi.js
import api from "./api";

export async function getAdminStats() {
  const res = await api.get("/admin/stats");
  return res.data;
}

export async function getAllUsers() {
  const res = await api.get("/admin/users");
  return res.data;
}

export async function deleteUser(id) {
  const res = await api.delete(`/admin/users/${id}`);
  return res.data;
}

export async function getAllBusinesses() {
  const res = await api.get("/admin/businesses");
  return res.data;
}

export async function deleteBusiness(id) {
  const res = await api.delete(`/admin/businesses/${id}`);
  return res.data;
}

export async function getAllApplications() {
  const res = await api.get("/admin/applications");
  return res.data;
}

export async function createUser(userData) {
  const res = await api.post("/admin/users", userData);
  return res.data;
}
