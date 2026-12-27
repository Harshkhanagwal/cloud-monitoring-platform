import api from "./axiosInstance";

export const getMyLeavesApi = async () => (await api.get("/leaves/my")).data;

export const getAllLeavesApi = async () => (await api.get("/leaves/")).data;

export const createLeaveApi = async (leave) =>
  (await api.post("/leaves/", leave)).data;

export const reviewLeaveApi = async ({ requestId, decision, reviewNote }) =>
  (
    await api.patch(`/leaves/${requestId}/${decision}`, {
      review_note: reviewNote || null,
    })
  ).data;

export const cancelLeaveApi = async (requestId) =>
  (await api.patch(`/leaves/${requestId}/cancel`)).data;
