// frontend/src/services/officerApi.js
import api from "./api";

export const getOfficerStats = async () => {
  const res = await api.get("/officer/stats");
  return res.data;
};

export const getAllApplications = async () => {
  const res = await api.get("/officer/all");
  return res.data;
};
