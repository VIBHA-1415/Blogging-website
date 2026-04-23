import React, { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../redux/slice/authSlice";
import { 
  fetchStart, 
  fetchSuccess, 
  fetchError, 
  setPage, 
  updateFilters, 
  updateUserLocal, 
  deleteUserLocal 
} from "../redux/slice/userSlice";
import API from "../services/Axios";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { selectToken, selectUser } from "../selectors/authSelectors";
const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const BASE_URL = "http://localhost:8000";
const { user, loading, page, limit, search, gender, sort, totalUsers, totalPages} = useSelector((state) => state.user);
 
  const token = useSelector(selectToken);
  const adminData = useSelector(selectUser);

  const getInitials = (firstName, lastName) => {
    const f = firstName?.charAt(0).toUpperCase() || "";
    const l = lastName?.charAt(0).toUpperCase() || "";
    return f + l || "?";
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const fetchUsers = useCallback(async () => {
    try {
      dispatch(fetchStart());
      const response = await API.get("/api/admin/dashboard", {
        params: { page, limit, search,gender,sort },
      }); 
      //console.log(response.data);
      const userData = response.data.users || [];
      dispatch(fetchSuccess({
        user: userData,
        totalPages: response.data.totalPages || 1,
        totalUsers: response.data.totalUsers || 0
      }));
    } catch (error) {
      dispatch(fetchError("Could not load users"));
      toast.error("Failed to sync dashboard data");
    }
  }, [dispatch, page, limit, search, gender, sort]);

  useEffect(() => {
    if (token) {
      const delayTimer = setTimeout(() => {
        fetchUsers();
      }, 400); 
      return () => clearTimeout(delayTimer);
    }
  }, [token, fetchUsers, search]);

  const handleToggleVerification = async (selectedUser) => {
    const targetId = selectedUser._id;
const isCurrentlyVerified = selectedUser.isAccountVerified;
    Swal.fire({
      title: isCurrentlyVerified ? "Unverify User?" : "Verify User?",
    icon: "info",
    showCancelButton: true,
    confirmButtonText: "Yes, Update",
    confirmButtonColor: "#000",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await API.patch(`/api/admin/toggle-verification/${targetId}`);
          if (res.data.success) {
      dispatch(updateUserLocal({ 
        id: targetId, 
        data: { isAccountVerified: res.data.data.isAccountVerified } 
      }));
      toast.success(res.data.message);
    }
        } catch (err) {
          toast.error("Status update failed");
        }
      }
    });
  };

  const handleDelete = (userId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This user will be permanently deleted!",
      icon: "error",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Delete",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await API.delete(`/api/admin/delete-user/${userId}`);
          dispatch(deleteUserLocal(userId)); // Instantly remove from Redux
          Swal.fire("Deleted!", "User removed successfully.", "success");
        } catch (error) {
          Swal.fire("Error!", "Could not delete user.", "error");
        }
      }
    });
  };

  return (
  <main className="min-h-screen bg-[#F9F7F2] py-12 px-6 font-serif">
    <div className="max-w-6xl mx-auto bg-[#EBE4D8] rounded-[40px] p-10 shadow-sm border border-black/5">
      
      {/* Header aligned with design */}
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white font-bold">P</div>
          <h2 className="text-2xl font-bold tracking-tight text-[#2D2D2D]">Perspective</h2>
        </div>
        <button onClick={handleLogout} className="bg-black text-white px-6 py-2 rounded-full text-sm hover:bg-gray-800 transition">
          Logout
        </button>
      </header>

      <div className="grid md:grid-cols-2 gap-12 items-center">
        {/* Left Side: Stats/Visuals */}
        <div className="bg-[#D9CFC1] rounded-[30px] p-4 aspect-square flex items-center justify-center overflow-hidden">
           <img src="https://i.pinimg.com/736x/a9/d5/e2/a9d5e2d2fd6b242258fe766ae446859c.jpg" className="rounded-[20px] object-cover w-full h-full" alt="Journey" />
        </div>

        {/* Right Side: Admin Controls */}
        <div className="space-y-6">
          <h1 className="text-5xl font-bold leading-tight text-[#2D2D2D]">
            Manage Life's <br /> Spectrum
          </h1>
          <p className="text-[#5A5A5A] text-lg max-w-md">
            Welcome to the Admin Portal. Monitor user growth, verify identities, and curate the Perspective community.
          </p>
          
          <div className="flex gap-4">
             <input 
               type="text" 
               placeholder="Search creators..." 
               className="bg-transparent border-b border-black/20 py-2 outline-none grow"
               onChange={(e) => dispatch(updateFilters({ search: e.target.value }))}
             />
          </div>
        </div>
      </div>

      {/* User Management Table - The Minimalist Way */}
      <section className="mt-16 bg-white/30 rounded-[30px] p-8 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-black/10 text-xs uppercase tracking-widest text-gray-500">
              <th className="pb-4">Member</th>
              <th className="pb-4">Status</th>
              <th className="pb-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {user.map((u) => (
              <tr key={u._id} className="border-b border-black/5 last:border-0">
                <td className="py-4">
  <div className="font-bold text-[#2D2D2D]">
    {u.firstName || "N/A"} {u.lastName || ""}
  </div>
  <div className="text-xs text-gray-500">{u.email}</div>
  {u.country && <div className="text-[10px] text-gray-400 uppercase">{u.country}</div>}
</td>
                <td className="py-4">
                  <button 
                    onClick={() => handleToggleVerification(u)}
                    className={`text-xs px-3 py-1 rounded-full border ${u.isAccountVerified ? 'bg-black text-white' : 'border-black/20'}`}
                  >
                    {u.isAccountVerified ? 'Verified' : 'Pending'}
                  </button>
                </td>
                <td className="py-4 text-right">
                  <button onClick={() => handleDelete(u._id)} className="text-red-500 text-sm font-medium">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {/* Pagination Controls */}
<div className="flex justify-between items-center mt-8 px-4">
  <p className="text-xs text-gray-500 uppercase tracking-widest">
    Total Creators: {totalUsers}
  </p>
  <div className="flex gap-2">
    <button 
      disabled={page === 1}
      onClick={() => dispatch(setPage(page - 1))}
      className="px-4 py-2 border border-black/10 rounded-xl disabled:opacity-30 text-xs font-bold"
    >
      PREV
    </button>
    <span className="flex items-center px-4 text-xs font-bold">{page} / {totalPages}</span>
    <button 
      disabled={page === totalPages}
      onClick={() => dispatch(setPage(page + 1))}
      className="px-4 py-2 bg-black text-white rounded-xl disabled:opacity-30 text-xs font-bold"
    >
      NEXT
    </button>
  </div>
</div>
    </div>
  </main>
);
}
export default Dashboard;