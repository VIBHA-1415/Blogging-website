import React from "react";
import { useNavigate, useLocation } from "react-router-dom"; 
import { useFormik } from "formik";
import * as Yup from "yup";
import API from "../services/Axios";
import { toast } from "react-toastify";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || ""; 

  const formik = useFormik({
    initialValues: { otp: "", password: "", confirmPassword: "" },
    validationSchema: Yup.object({
      otp: Yup.string().length(6, "Must be 6 digits").required("Required"),
      password: Yup.string().min(6, "Too short").required("Required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Required'),
    }),
    onSubmit: async (values) => {
      try {
        const res = await API.post(`/api/auth/reset-password`, { 
          email, 
          otp: values.otp, 
          newPassword: values.password 
        });
        
        if (res.data.success) {
          toast.success("Password updated! Please login.");
          navigate("/login");
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Invalid or expired OTP");
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center p-6 font-serif">
      <div className="w-full max-w-md bg-[#EBE4D8] rounded-[40px] p-10 shadow-sm border border-black/5">
        <h2 className="text-2xl font-bold mb-2 text-[#2D2D2D]">New Password</h2>
        <p className="text-xs text-gray-500 mb-6 italic">Resetting for: {email}</p>
        
        <form onSubmit={formik.handleSubmit} className="space-y-6">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">Enter OTP</label>
            <input 
              type="text"
              placeholder="6-Digit Code"
              className="w-full bg-white/40 border-b border-black/10 py-3 px-4 rounded-xl outline-none focus:border-black text-center font-bold tracking-[0.3em]"
              {...formik.getFieldProps("otp")}
            />
          </div>

          <input 
            type="password" 
            placeholder="New Password"
            className="w-full bg-white/40 border-b border-black/10 py-3 px-4 rounded-xl outline-none focus:border-black"
            {...formik.getFieldProps("password")}
          />
          
          <input 
            type="password" 
            placeholder="Confirm Password"
            className="w-full bg-white/40 border-b border-black/10 py-3 px-4 rounded-xl outline-none focus:border-black"
            {...formik.getFieldProps("confirmPassword")}
          />

          <button type="submit" className="w-full bg-black text-white py-4 rounded-full font-bold text-sm shadow-lg">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;