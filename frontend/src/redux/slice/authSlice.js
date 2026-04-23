
import { createSlice } from "@reduxjs/toolkit";
import { loginAdmin } from "../../thunks/authThunk";

const initialState = {
  user: null,
  token: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
    },
  updateUser: (state, action) => {
  if (action.payload.userId) {
    state.user = {
      ...action.payload.userId,
      ...action.payload         
    };
  } else {
    state.user = { ...state.user, ...action.payload };
  }
},
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        //console.log("Thunk Payload:", action.payload);

        state.loading = false;
        state.user = action.payload.user; 
        state.token = action.payload.token; 
        state.error = null;
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        //console.error("Login Failed:", action.payload);
        state.loading = false;
        state.error = action.payload || "An unknown error occurred";
      });
  },
});

export const { logout,updateUser } = authSlice.actions;
export default authSlice.reducer;
