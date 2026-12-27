import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { getApiErrorMessage } from "../../api/axiosInstance";
import { logout } from "./authSlice";
import {
  cancelLeaveApi,
  createLeaveApi,
  getAllLeavesApi,
  getMyLeavesApi,
  reviewLeaveApi,
} from "../../api/leaveApi";

const rejectError = (error, rejectWithValue) =>
  rejectWithValue(getApiErrorMessage(error));

export const fetchMyLeaves = createAsyncThunk(
  "leaves/fetchMy",
  async (_, { rejectWithValue }) => {
    try {
      return await getMyLeavesApi();
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const fetchAllLeaves = createAsyncThunk(
  "leaves/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await getAllLeavesApi();
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const createLeave = createAsyncThunk(
  "leaves/create",
  async (leave, { rejectWithValue }) => {
    try {
      return await createLeaveApi(leave);
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const reviewLeave = createAsyncThunk(
  "leaves/review",
  async (request, { rejectWithValue }) => {
    try {
      return await reviewLeaveApi(request);
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

export const cancelLeave = createAsyncThunk(
  "leaves/cancel",
  async (requestId, { rejectWithValue }) => {
    try {
      return await cancelLeaveApi(requestId);
    } catch (error) {
      return rejectError(error, rejectWithValue);
    }
  },
);

const leaveSlice = createSlice({
  name: "leaves",
  initialState: {
    items: [],
    loading: false,
    submitting: false,
    actionId: null,
    error: null,
  },
  reducers: {
    clearLeaveError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyLeaves.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyLeaves.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchMyLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAllLeaves.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllLeaves.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(fetchAllLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createLeave.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createLeave.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items];
        state.submitting = false;
      })
      .addCase(createLeave.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })
      .addCase(reviewLeave.pending, (state, action) => {
        state.actionId = action.meta.arg.requestId;
        state.error = null;
      })
      .addCase(reviewLeave.fulfilled, (state, action) => {
        state.items = state.items.map((leave) =>
          leave.id === action.payload.id ? action.payload : leave,
        );
        state.actionId = null;
      })
      .addCase(reviewLeave.rejected, (state, action) => {
        state.actionId = null;
        state.error = action.payload;
      })
      .addCase(cancelLeave.pending, (state, action) => {
        state.actionId = action.meta.arg;
        state.error = null;
      })
      .addCase(cancelLeave.fulfilled, (state, action) => {
        state.items = state.items.map((leave) =>
          leave.id === action.payload.id ? action.payload : leave,
        );
        state.actionId = null;
      })
      .addCase(cancelLeave.rejected, (state, action) => {
        state.actionId = null;
        state.error = action.payload;
      })
      .addCase(logout, (state) => {
        state.items = [];
        state.loading = false;
        state.submitting = false;
        state.actionId = null;
        state.error = null;
      });
  },
});

export const { clearLeaveError } = leaveSlice.actions;
export default leaveSlice.reducer;
