import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import employeeReducer from "./slices/employeeSlice";
import leaveReducer from "./slices/leaveSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeeReducer,
    leaves: leaveReducer,
  },
});

export default store;
