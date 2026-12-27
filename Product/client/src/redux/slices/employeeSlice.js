import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { getApiErrorMessage } from "../../api/axiosInstance";
import { logout } from "./authSlice";
import {
  createEmployeeApi,
  deleteEmployeeApi,
  getEmployeeApi,
  getEmployeesApi,
  patchEmployeeApi,
  updateEmployeeApi,
} from "../../api/employeeApi";

const rejectError = (error, rejectWithValue) =>
  rejectWithValue(getApiErrorMessage(error));

export const fetchEmployees = createAsyncThunk(
  "employees/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await getEmployeesApi();
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const fetchEmployee = createAsyncThunk(
  "employees/fetchOne",
  async (employeeId, { rejectWithValue }) => {
    try {
      return await getEmployeeApi(employeeId);
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const createEmployee = createAsyncThunk(
  "employees/create",
  async (employee, { rejectWithValue }) => {
    try {
      return await createEmployeeApi(employee);
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const updateEmployee = createAsyncThunk(
  "employees/update",
  async (request, { rejectWithValue }) => {
    try {
      return await updateEmployeeApi(request);
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const patchEmployee = createAsyncThunk(
  "employees/patch",
  async (request, { rejectWithValue }) => {
    try {
      return await patchEmployeeApi(request);
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const deleteEmployee = createAsyncThunk(
  "employees/delete",
  async (employeeId, { rejectWithValue }) => {
    try {
      await deleteEmployeeApi(employeeId);
      return employeeId;
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

const employeeSlice = createSlice({
  name: "employees",
  initialState: {
    items: [],
    selected: null,
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {
    clearEmployeeError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEmployee.pending, (state) => {
        state.loading = true;
        state.selected = null;
        state.error = null;
      })
      .addCase(fetchEmployee.fulfilled, (state, action) => {
        state.selected = action.payload;
        state.loading = false;
      })
      .addCase(fetchEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createEmployee.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items];
        state.selected = action.payload;
        state.saving = false;
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        state.selected = action.payload;
        state.items = state.items.map((employee) =>
          employee.employee_id === action.payload.employee_id
            ? action.payload
            : employee,
        );
        state.saving = false;
      })
      .addCase(patchEmployee.fulfilled, (state, action) => {
        state.selected = action.payload;
        state.items = state.items.map((employee) =>
          employee.employee_id === action.payload.employee_id
            ? action.payload
            : employee,
        );
        state.saving = false;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (employee) => employee.employee_id !== Number(action.payload),
        );
        state.selected = null;
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(logout, (state) => {
        state.items = [];
        state.selected = null;
        state.loading = false;
        state.saving = false;
        state.error = null;
      })
      .addMatcher(
        (action) =>
          [updateEmployee.pending.type, patchEmployee.pending.type].includes(
            action.type,
          ),
        (state) => {
          state.saving = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action) =>
          [updateEmployee.rejected.type, patchEmployee.rejected.type].includes(
            action.type,
          ),
        (state, action) => {
          state.saving = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearEmployeeError } = employeeSlice.actions;
export default employeeSlice.reducer;
