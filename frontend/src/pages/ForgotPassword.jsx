import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import API from "../services/Axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom"; 

const ForgotPassword = () => {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({
      email: Yup.string().email("Invalid email").required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        const res = await API.post("/api/auth/forgot-password", values);
        if (res.data.success) {
          toast.success("OTP sent to your email!");
          navigate("/reset-password", { state: { email: values.email } });
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Error sending email");
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center p-6 font-serif">
      <div className="w-full max-w-md bg-[#EBE4D8] rounded-[40px] p-10 shadow-sm border border-black/5">
        <h2 className="text-2xl font-bold mb-6 text-[#2D2D2D]">Reset Access</h2>
        <form onSubmit={formik.handleSubmit} className="space-y-6">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">Email Address</label>
            <input 
              name="email" 
              className="w-full bg-white/40 border-b border-black/10 py-3 px-4 rounded-xl outline-none focus:border-black"
              {...formik.getFieldProps("email")}
            />
          </div>
          <button type="submit" className="w-full bg-black text-white py-4 rounded-full font-bold text-sm shadow-lg">
            Send OTP
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;