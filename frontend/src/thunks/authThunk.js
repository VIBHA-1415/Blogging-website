import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../services/Axios";

export const loginAdmin = createAsyncThunk(
  "auth/loginAdmin",
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await API.post("/api/auth/login", credentials);
      console.log(res);
      const { token, user } = res.data.data;
      //localStorage.setItem("token",token);
      //localStorage.setItem("user",JSON.stringify(user));
      return { token, user };
    } catch (err) {
      const message = err.response?.data?.message || "Login Failed";
      return rejectWithValue(message);
    }
  },
);
