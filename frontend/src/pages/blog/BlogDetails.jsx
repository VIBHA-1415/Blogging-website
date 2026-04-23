import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux'; 
import API from '../../services/Axios';
import { toast } from 'react-toastify';

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await API.get(`/api/blogs/${id}`);
        if (res.data.success) {
          setBlog(res.data.data);
        }
      } catch (err) {
        toast.error("Could not find this perspective");
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this story?")) {
      try {
        const res = await API.delete(`/api/blogs/${id}`);
        if(res.data.success) {
          toast.success("Perspective deleted");
          navigate('/');
        }
      } catch (err) {
        toast.error("Failed to delete");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!blog) return null;

  const isOwner = user?._id === blog.authorId?._id;

  return (
    <div className="min-h-screen bg-[#F9F7F2] font-serif text-[#2D2D2D] pb-20">
      <nav className="p-8">
        <button onClick={() => navigate(-1)} className="text-[10px] uppercase tracking-[0.3em] font-bold hover:opacity-50 transition-opacity">
          &larr; Back to Feed
        </button>
      </nav>

      <article className="max-w-3xl mx-auto px-6 mt-12">
        <header className="space-y-6 mb-16 text-center">
          <div className="text-[10px] uppercase tracking-[0.3em] text-gray-400 font-bold">
            {blog.category} &bull; {new Date(blog.createdAt).toLocaleDateString()}
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-tight italic">
            {blog.title}
          </h1>

          <div className="pt-6 flex flex-col items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest border-b border-black pb-1">
              {blog.authorId?.username || "Anonymous Writer"}
            </span>
          </div>

          {isOwner && (
            <div className="flex justify-center gap-6 mt-8">
              <button 
                onClick={() => navigate(`/blog/edit/${id}`)}
                className="text-[10px] uppercase tracking-widest font-bold px-8 py-2 border border-black rounded-full hover:bg-black hover:text-white transition-all"
              >
                Edit
              </button>
              <button 
                onClick={handleDelete}
                className="text-[10px] uppercase tracking-widest font-bold px-8 py-2 border border-black rounded-full hover:bg-black hover:text-white transition-all active:scale-95"
              >
                Delete
              </button>
            </div>
          )}
        </header>

        <div className="prose prose-lg max-w-none">
          <p className="text-xl md:text-2xl leading-relaxed text-gray-700 whitespace-pre-wrap font-light">
            {blog.content}
          </p>
        </div>

        <footer className="mt-24 pt-12 border-t border-black/5 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white text-xl font-bold mb-4">P</div>
          <p className="text-sm italic text-gray-400 font-light">End of Perspective</p>
        </footer>
      </article>
    </div>
  );
};

export default BlogDetails;