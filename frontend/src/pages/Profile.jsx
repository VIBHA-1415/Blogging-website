import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useFormik } from "formik";
import * as Yup from "yup";
import API from "../services/Axios";
import { toast } from "react-toastify";
import { logout, updateUser } from "../redux/slice/authSlice";
import { useNavigate } from "react-router-dom";
import BlogCard from "./blog/BlogCard";

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const [showPassModal, setShowPassModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [myBlogs, setMyBlogs] = useState([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const getImgUrl = (path) =>
    path
      ? `http://localhost:8000/${path}`
      : "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Joining...";

  // 1. Fetch User's Blogs
  useEffect(() => {
    const fetchMyBlogs = async () => {
      try {
        const res = await API.get(`/api/blogs/user/${user._id}`);
        if (res.data.success) {
          setMyBlogs(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching archives:", err);
      } finally {
        setLoadingBlogs(false);
      }
    };

    if (user?._id) fetchMyBlogs();
  }, [user?._id]);

  // 2. Change Password Formik
  const passFormik = useFormik({
    initialValues: { oldPassword: "", newPassword: "" },
    validationSchema: Yup.object({
      oldPassword: Yup.string().required("Required"),
      newPassword: Yup.string().min(6, "Too short").required("Required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        const res = await API.put("/api/auth/change-password", values);
        if (res.data.success) {
          toast.success("Password changed successfully!");
          setShowPassModal(false);
          resetForm();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to change password");
      }
    },
  });

  // 3. Edit Profile Formik
  const editFormik = useFormik({
    initialValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      country: user?.country || "",
      gender: user?.gender || "",
      dob: user?.dob ? user.dob.split("T")[0] : "",
    },
    enableReinitialize: true,
    onSubmit: async (values) => {
      const formData = new FormData();
      formData.append("firstName", values.firstName);
      formData.append("lastName", values.lastName);
      formData.append("country", values.country);
      formData.append("gender", values.gender);
      formData.append("dob", values.dob);

      if (selectedFile) {
        formData.append("profilePic", selectedFile);
      }

      try {
        const res = await API.put(`/api/auth/update-user/${user._id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data.success) {
          toast.success("Profile updated!");
          dispatch(updateUser(res.data.data));
          setSelectedFile(null);
          setShowEditModal(false);
        }
      } catch (err) {
        toast.error("Update failed");
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-12 px-6 font-serif text-[#2D2D2D]">
      <div className="max-w-4xl mx-auto">
        
        {/* PROFILE CARD */}
        <div className="bg-[#EBE4D8] rounded-[40px] p-8 md:p-12 shadow-sm border border-black/5 mb-16">
          <div className="flex justify-between items-start mb-12">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full border-2 border-black p-1">
                <img
                  src={getImgUrl(user?.profilePic)}
                  className="w-full h-full rounded-full object-cover bg-white"
                  alt="Profile"
                />
              </div>
              <div>
                <h1 className="text-4xl font-bold italic">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-gray-500 italic">@{user?.username}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowEditModal(true)}
                className="bg-black text-white px-6 py-2 rounded-full text-xs font-bold shadow-md hover:bg-gray-800 transition-all"
              >
                Edit Profile
              </button>
              <button
                onClick={() => { dispatch(logout()); navigate("/login"); }}
                className="text-xs font-bold uppercase tracking-widest border-b border-black pb-1"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-y border-black/10 py-8 mb-12">
            <StatItem label="Followers" value={user?.followers?.length || 0} />
            <StatItem label="Following" value={user?.following?.length || 0} />
            <StatItem label="Gender" value={user?.gender || "Not Set"} />
            <StatItem label="Member Since" value={joinedDate} />
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-gray-400">Personal Details</h3>
              <div className="space-y-4">
                <DetailRow label="Email" value={user?.email} />
                <DetailRow label="Country" value={user?.country || "Earth"} />
                <DetailRow label="Birth Date" value={user?.dob ? new Date(user.dob).toDateString() : "Not set"} />
              </div>
            </div>

            <div className="space-y-6 bg-white/30 p-8 rounded-[30px]">
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-gray-400">Security</h3>
              <p className="text-sm text-gray-600">Update your account credentials to keep your profile secure.</p>
              <button
                onClick={() => setShowPassModal(true)}
                className="w-full bg-black text-white py-3 rounded-full font-bold text-sm shadow-md"
              >
                Change Password
              </button>
            </div>
          </div>
        </div>

        {/* PERSPECTIVES FEED */}
        <div className="border-t border-black/10 pt-16">
          <h2 className="text-3xl font-bold italic mb-12">My Published Stories</h2>
          
          {loadingBlogs ? (
            <div className="py-10 text-center animate-pulse text-gray-400 uppercase tracking-widest text-[10px]">Opening Archives...</div>
          ) : myBlogs.length > 0 ? (
            <div className="grid gap-20">
              {myBlogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center border-2 border-dashed border-black/10 rounded-[40px]">
              <p className="text-gray-400 italic">No stories published yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      {showPassModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-[#EBE4D8] w-full max-w-md rounded-[30px] p-8 shadow-2xl">
            <div className="flex justify-between mb-6">
              <h2 className="text-xl font-bold italic">Update Security</h2>
              <button onClick={() => setShowPassModal(false)} className="text-2xl">&times;</button>
            </div>
            <form onSubmit={passFormik.handleSubmit} className="space-y-4">
              <input
                name="oldPassword"
                type="password"
                placeholder="Current Password"
                className="w-full bg-white/50 border-b border-black/10 py-3 px-4 rounded-xl outline-none"
                {...passFormik.getFieldProps("oldPassword")}
              />
              <input
                name="newPassword"
                type="password"
                placeholder="New Password"
                className="w-full bg-white/50 border-b border-black/10 py-3 px-4 rounded-xl outline-none"
                {...passFormik.getFieldProps("newPassword")}
              />
              <button type="submit" className="w-full bg-black text-white py-4 rounded-full font-bold mt-4 shadow-lg">
                Save New Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-[#EBE4D8] w-full max-w-2xl rounded-[40px] p-10 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold italic">Refine Profile</h2>
              <button onClick={() => setShowEditModal(false)} className="text-2xl">&times;</button>
            </div>

            <form onSubmit={editFormik.handleSubmit} className="space-y-6">
              <div className="flex flex-col items-center gap-4 mb-6">
                <div className="w-20 h-20 bg-white rounded-full border border-black/10 flex items-center justify-center overflow-hidden">
                  <img
                    src={selectedFile ? URL.createObjectURL(selectedFile) : getImgUrl(user?.profilePic)}
                    className="w-full h-full object-cover"
                    alt="Preview"
                  />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="text-[10px] uppercase font-bold text-gray-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="First Name" name="firstName" formik={editFormik} />
                <InputField label="Last Name" name="lastName" formik={editFormik} />
                <InputField label="Country" name="country" formik={editFormik} />
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">Gender</label>
                  <select
                    name="gender"
                    className="w-full bg-white/40 border-b border-black/10 py-3 px-4 rounded-xl outline-none"
                    {...editFormik.getFieldProps("gender")}
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="col-span-1 md:col-span-2">
                  <InputField label="Date of Birth" name="dob" type="date" formik={editFormik} />
                </div>
              </div>

              <button type="submit" className="w-full bg-black text-white py-4 rounded-full font-bold shadow-lg mt-4">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// HELPER COMPONENTS
const StatItem = ({ label, value }) => (
  <div className="text-center">
    <p className="text-2xl font-bold">{value}</p>
    <p className="text-[10px] uppercase tracking-widest text-gray-500">{label}</p>
  </div>
);

const DetailRow = ({ label, value }) => (
  <div className="flex justify-between border-b border-black/5 pb-2">
    <span className="text-xs text-gray-400 uppercase font-bold">{label}</span>
    <span className="text-sm font-medium">{value || "---"}</span>
  </div>
);

const InputField = ({ label, name, type = "text", formik }) => (
  <div>
    <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold block mb-1">{label}</label>
    <input
      type={type}
      name={name}
      className="w-full bg-white/40 border-b border-black/10 py-3 px-4 rounded-xl outline-none focus:border-black transition-all"
      {...formik.getFieldProps(name)}
    />
  </div>
);

export default Profile;