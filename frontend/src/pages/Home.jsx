import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { logout } from '../redux/slice/authSlice';
import API from "../services/Axios";
import BlogCard from "../pages/blog/BlogCard"; 

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, user } = useSelector((state) => state.auth);
  
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showScrollAction, setShowScrollAction] = useState(false);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await API.get('/api/blogs');
        if (res.data.success) {
          setBlogs(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching perspectives:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);


  useEffect(() => {
    const handleScroll = () => {
      setShowScrollAction(window.scrollY > 200);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCreateRedirect = () => {
    if (!token) {
      navigate("/login", { state: { from: "/blog/create" } });
    } else {
      navigate("/blog/create");
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] font-serif text-[#2D2D2D]">
      
      {/* Hero Content */}
      <div className="h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center text-white text-3xl font-bold mb-6 shadow-2xl">
          P
        </div>
        <h1 className="text-6xl font-bold tracking-tighter italic">Perspective</h1>
        <p className="text-gray-500 uppercase tracking-[0.3em] text-sm mt-4 italic">
          Curation & Community
        </p>
        
        {!token && (
          <Link to="/login" className="mt-10 inline-block bg-black text-white px-10 py-4 rounded-full font-bold text-sm hover:scale-105 transition-transform shadow-lg">
            Enter Portal
          </Link>
        )}

        {/* Indicator to scroll down */}
        <div className="absolute bottom-10 animate-bounce text-gray-300 text-xs uppercase tracking-widest">
          Scroll to explore
        </div>
      </div>

      {/* Floating Scroll Action Bar */}
      <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 transition-all duration-700 z-50 ${showScrollAction ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20 pointer-events-none'}`}>
        <div className="bg-black/90 backdrop-blur-md text-white px-2 py-2 rounded-full flex items-center gap-6 shadow-2xl border border-white/10">
          <div className="pl-6 pr-2 py-2 border-r border-white/20 hidden md:block">
            <span className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Current User: </span>
            <span className="text-xs font-bold ml-2">{user?.username || "Guest"}</span>
          </div>
          
          <button 
            onClick={handleCreateRedirect}
            className="bg-white text-black px-8 py-3 rounded-full font-bold text-sm hover:bg-[#EBE4D8] transition-colors active:scale-95"
          >
            + Create New Story
          </button>
          
          {token && (
             <button onClick={handleLogout} className="pr-6 text-[10px] uppercase tracking-widest hover:text-red-400 transition-colors">
                Logout
             </button>
          )}
        </div>
      </div>

      {/* Latest Perspectives Feed */}
      <div className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-5xl font-bold tracking-tighter italic mb-20 border-b border-black/5 pb-8">
          Latest Perspectives
        </h2>

        {loading ? (
          /* Loading State */
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
             <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
             <p className="text-[10px] uppercase tracking-widest text-gray-400">Collecting Thoughts...</p>
          </div>
        ) : blogs.length > 0 ? (
          /* Blog List */
          <div className="flex flex-col gap-24">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="h-96 border-2 border-dashed border-black/10 rounded-[40px] flex flex-col items-center justify-center text-gray-400">
            <p className="italic">No perspectives have been shared yet.</p>
            <button onClick={handleCreateRedirect} className="mt-4 text-xs font-bold uppercase underline tracking-widest text-black">
              Be the first
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="py-20 text-center border-t border-black/5">
        <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400">
          Perspective &copy; 2026 — All Rights Reserved
        </p>
      </footer>
    </div>
  );
};

export default Home;