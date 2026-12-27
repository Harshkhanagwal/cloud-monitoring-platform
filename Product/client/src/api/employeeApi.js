import api from "./axiosInstance";

export const getEmployeesApi = async () => (await api.get("/employees/")).data;

export const getEmployeeApi = async (employeeId) =>
  (await api.get(`/employees/${employeeId}`)).data;

export const createEmployeeApi = async (employee) =>
  (await api.post("/employees/", employee)).data;

export const updateEmployeeApi = async ({ employeeId, employee }) =>
  (await api.put(`/employees/${employeeId}`, employee)).data;

export const patchEmployeeApi = async ({ employeeId, changes }) =>
  (await api.patch(`/employees/${employeeId}`, changes)).data;

export const deleteEmployeeApi = async (employeeId) =>
  (await api.delete(`/employees/${employeeId}`)).data;
