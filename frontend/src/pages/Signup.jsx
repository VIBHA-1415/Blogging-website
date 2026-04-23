import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import API from "../services/Axios";
import { toast } from "react-toastify";

const Signup = () => {
  const navigate = useNavigate();
  const [showOtp, setShowOtp] = useState(false);
  const [userEmail, setUserEmail] = useState("");
const [canResend, setCanResend] = useState(true);
  const formik = useFormik({
    initialValues: { username: "", email: "", password: "" },
    validationSchema: Yup.object({
      username: Yup.string().required("Username is required"),
      email: Yup.string().email("Invalid email").required("Email is required"),
      password: Yup.string().min(6, "At least 6 characters").required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        const res = await API.post("/api/auth/signup", values);
        if (res.data.success) {
          toast.success("OTP sent to your email!");
          setUserEmail(values.email);
          setShowOtp(true); 
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Registration failed");
      }
    },
  });

  const [otp, setOtp] = useState("");
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const payload = { 
    email: userEmail, 
    otp: otp      
  };
    try {
    
      const res = await API.post("/api/auth/verify-otp", { email: userEmail, otp });
      if (res.data.success) {
        toast.success("Verification successful! Please login.");
        navigate("/login");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
      console.error("Verification Error:", err.response?.data);
    }
  };

const handleResendOtp = async () => {
  if (!canResend) return;
  try {
    const res = await API.post("/api/auth/resend-otp", { email: userEmail });
    if (res.data.success) {
      toast.success("New code sent!");
      setCanResend(false);
      setTimeout(() => setCanResend(true), 60000); 
    }
  } catch (err) {
    toast.error("Could not resend code");
  }
};

  return (
    <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center p-6 font-serif">
      <div className="w-full max-w-2xl bg-[#EBE4D8] rounded-[40px] p-10 shadow-sm border border-black/5 flex flex-col md:flex-row gap-10">
        
        {/* Sidebar */}
        <div className="md:w-1/3 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white font-bold mb-4 shadow-md">P</div>
            <h1 className="text-3xl font-bold text-[#2D2D2D] leading-tight italic">Perspective</h1>
            <p className="text-sm text-[#5A5A5A] mt-4">
              {!showOtp ? "Create an account to join." : "Check your inbox for the code."}
            </p>
          </div>
        </div>

        {/* Form Logic */}
        <div className="md:w-2/3">
          {!showOtp ? (
            <form onSubmit={formik.handleSubmit} className="grid grid-cols-2 gap-x-4 gap-y-6">
              <div className="col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">Username</label>
                <input name="username" className="w-full bg-white/40 border-b border-black/10 py-2 px-4 rounded-xl outline-none focus:border-black" {...formik.getFieldProps("username")} />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">Email</label>
                <input name="email" type="email" className="w-full bg-white/40 border-b border-black/10 py-2 px-4 rounded-xl outline-none focus:border-black" {...formik.getFieldProps("email")} />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">Password</label>
                <input name="password" type="password" className="w-full bg-white/40 border-b border-black/10 py-2 px-4 rounded-xl outline-none focus:border-black" {...formik.getFieldProps("password")} />
              </div>
              <div className="col-span-2 mt-2">
                <button type="submit" className="w-full bg-black text-white py-3 rounded-full font-bold text-sm shadow-lg">Sign Up</button>
              </div>
              
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center mb-4">
                <p className="text-xs text-gray-600">Verification code sent to <b>{userEmail}</b></p>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1 text-center">Enter 6-Digit OTP</label>
                <input 
                  type="text" 
                  maxLength="6"
                  className="w-full bg-white/40 border-b border-black/10 py-4 px-4 rounded-xl outline-none focus:border-black text-center text-2xl tracking-[1em] font-bold" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>
              <button type="submit" className="w-full bg-black text-white py-3 rounded-full font-bold text-sm shadow-lg">Verify & Register</button>
              <button type="button" onClick={() => setShowOtp(false)} className="w-full text-[10px] uppercase tracking-widest text-gray-400 font-bold">Change Email</button>
              <button 
  type="button" 
  onClick={handleResendOtp}
  disabled={!canResend}
  className="mt-4 text-[10px] uppercase tracking-widest font-bold text-gray-500 disabled:opacity-50"
>
  {canResend ? "Resend Code" : "Wait 60s..."}
</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Signup;