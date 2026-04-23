
import axios from "axios";
const API = axios.create({
  baseURL: "http://localhost:8000", 
  timeout: 5000,
  headers: {
    "Content-Type": "application/json"
  }
});

API.interceptors.request.use((config) => {

  const persistRoot = localStorage.getItem('persist:root');
  if (persistRoot) {
    const auth = JSON.parse(JSON.parse(persistRoot).auth);
    const token = auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;