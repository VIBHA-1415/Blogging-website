import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectToken } from "./selectors/authSelectors";

import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home.jsx";
import Signup from "./pages/Signup.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Profile from "./pages/Profile.jsx";
import CreateBlog from "./pages/blog/CreateBlog.jsx"
import BlogCard from "./pages/blog/BlogCard.jsx";
import BlogDetails from "./pages/blog/BlogDetails.jsx";
import EditBlog from "./pages/blog/EditBlog.jsx";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { token, user } = useSelector((state) => state.auth);
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

function App() {
  const { token, user } = useSelector((state) => state.auth);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

     <Route path="/blog/:id" element={<BlogDetails />} />

        <Route 
          path="/login" 
          element={
            token ? (
              user?.role === "admin" ? <Navigate to="/dashboard" /> : <Navigate to="/profile" />
            ) : (
              <Login />
            )
          } 
        />
        
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />

<Route 
          path="/blog/create" 
          element={
            <ProtectedRoute>
              <CreateBlog />
            </ProtectedRoute>
          } 
        />

<Route 
  path="/blog/edit/:id" 
  element={
    <ProtectedRoute>
      <EditBlog />
    </ProtectedRoute>
  } 
/>
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute adminOnly={true}>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}
export default App;