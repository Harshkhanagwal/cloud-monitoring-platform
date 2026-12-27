import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { getApiErrorMessage } from "../../api/axiosInstance";
import {
  activateAccountApi,
  getCurrentUserApi,
  loginApi,
} from "../../api/authApi";

const TOKEN_KEY = "hr_access_token";

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const result = await loginApi(credentials);
      localStorage.setItem(TOKEN_KEY, result.access_token);
      const user = await getCurrentUserApi();
      return { token: result.access_token, user };
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const loadCurrentUser = createAsyncThunk(
  "auth/loadCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      return await getCurrentUserApi();
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
  {
    condition: (_, { getState }) =>
      Boolean(getState().auth.token) &&
      !getState().auth.user &&
      getState().auth.status === "checking",
  },
);

export const activateAccount = createAsyncThunk(
  "auth/activateAccount",
  async (credentials, { rejectWithValue }) => {
    try {
      return await activateAccountApi(credentials);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  },
);

export const logoutUser = () => (dispatch) => {
  localStorage.removeItem(TOKEN_KEY);
  dispatch(logout());
};

const storedToken = localStorage.getItem(TOKEN_KEY);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: storedToken,
    user: null,
    status: storedToken ? "checking" : "anonymous",
    error: null,
    activationStatus: "idle",
    activationError: null,
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      state.status = "anonymous";
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    clearActivationError(state) {
      state.activationError = null;
      state.activationStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.status = "authenticated";
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.token = null;
        state.user = null;
        state.status = "anonymous";
        state.error = action.payload || "Unable to log in";
      })
      .addCase(loadCurrentUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
        state.error = null;
      })
      .addCase(loadCurrentUser.rejected, (state) => {
        state.token = null;
        state.user = null;
        state.status = "anonymous";
      })
      .addCase(activateAccount.pending, (state) => {
        state.activationStatus = "loading";
        state.activationError = null;
      })
      .addCase(activateAccount.fulfilled, (state) => {
        state.activationStatus = "succeeded";
      })
      .addCase(activateAccount.rejected, (state, action) => {
        state.activationStatus = "failed";
        state.activationError = action.payload || "Unable to activate account";
      });
  },
});

export const { logout, clearAuthError, clearActivationError } = authSlice.actions;
export default authSlice.reducer;
