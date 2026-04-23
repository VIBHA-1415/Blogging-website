import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link, useLocation } from "react-router-dom"; 
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { loginAdmin } from "../thunks/authThunk";
import { selectAuthLoading, selectAuthError } from "../selectors/authSelectors";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Invalid email format")
      .required("Email is required"),
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required"),
  });

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      try {
        const res = await dispatch(loginAdmin(values)).unwrap();
        toast.success("Logged in successfully!");
        // if (res.user?.role === "admin") {
        //   return navigate("/dashboard");
        // } else {
        //   navigate("/profile");
        // }
        const destination =
          location.state?.from ||
          (res.user?.role === "admin" ? "/dashboard" : "/profile");
        navigate(destination);
      } catch (err) {
        toast.error(err || "Login failed");
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center p-6 font-serif">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4 shadow-lg">
            <Link to="/">P</Link>
          </div>
          <h1 className="text-3xl font-bold text-[#2D2D2D] tracking-tight">
            Perspective
          </h1>
          <p className="text-[#5A5A5A] mt-2">User Authentication</p>
        </div>

        <div className="bg-[#EBE4D8] rounded-[40px] p-10 shadow-sm border border-black/5">
          <form onSubmit={formik.handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-semibold ml-1">
                Email Address
              </label>
              <input
                name="email"
                type="email"
                className={`w-full bg-white/50 border-b border-black/10 py-3 px-4 rounded-2xl outline-none focus:border-black transition-colors ${
                  formik.touched.email && formik.errors.email
                    ? "border-red-400"
                    : ""
                }`}
                placeholder="admin@perspective.com"
                {...formik.getFieldProps("email")}
              />
              {formik.touched.email && formik.errors.email && (
                <p className="text-red-500 text-[10px] uppercase mt-1 ml-2">
                  {formik.errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-semibold ml-1">
                Password
              </label>
              <input
                name="password"
                type="password"
                className={`w-full bg-white/50 border-b border-black/10 py-3 px-4 rounded-2xl outline-none focus:border-black transition-colors ${
                  formik.touched.password && formik.errors.password
                    ? "border-red-400"
                    : ""
                }`}
                placeholder="••••••••"
                {...formik.getFieldProps("password")}
              />
              {formik.touched.password && formik.errors.password && (
                <p className="text-red-500 text-[10px] uppercase mt-1 ml-2">
                  {formik.errors.password}
                </p>
              )}

              {/* Forgot Password Link Added Here */}
              <div className="flex justify-end pr-2">
                <Link
                  to="/forgot-password"
                  className="text-[10px] uppercase tracking-widest text-gray-400 hover:text-black font-bold transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl text-center border border-red-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-full font-bold text-sm hover:bg-gray-800 transition-all transform active:scale-[0.98] shadow-md flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                "Enter Portal"
              )}
            </button>
          </form>
        </div>

        {/* Footer info with Signup link */}
        <div className="mt-8 text-center space-y-2">
          <p className="text-[#5A5A5A] text-xs tracking-wide">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-bold text-black border-b border-black"
            >
              Sign Up
            </Link>
          </p>
          <p className="text-[#5A5A5A] text-[10px] tracking-widest uppercase opacity-50">
            Perspective &copy; 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
