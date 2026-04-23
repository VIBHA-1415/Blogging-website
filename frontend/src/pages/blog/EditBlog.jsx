import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import API from '../../services/Axios';

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await API.get(`/api/blogs/${id}`);
        if (res.data.success) {
          formik.setValues({
            title: res.data.data.title,
            category: res.data.data.category,
            type: res.data.data.type || 'text',
            content: res.data.data.content,
            status: res.data.data.status || 'published',
          });
        }
      } catch (err) {
        toast.error("Failed to load the perspective for editing");
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

  const formik = useFormik({
    initialValues: {
      title: '',
      category: '',
      type: 'text',
      content: '',
      status: 'published',
    },
    enableReinitialize: true, 
    validationSchema: Yup.object({
      title: Yup.string().min(5, 'Title is too short').required('Required'),
      category: Yup.string().required('Required'),
      content: Yup.string().min(20, 'Content is too short').required('Required'),
    }),
    onSubmit: async (values) => {
      try {
        const response = await API.put(`/api/blogs/${id}`, values);
        if (response.data.success) {
          toast.success("Perspective updated!");
          navigate(`/blog/${id}`); 
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Update failed");
      }
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F7F2] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F7F2] p-6 md:p-12 font-serif text-[#2D2D2D]">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex justify-between items-end mb-12 border-b border-black/5 pb-6">
          <div>
            <h1 className="text-5xl font-bold tracking-tight italic">Edit</h1>
            <p className="text-gray-400 text-xs uppercase tracking-[0.2em] mt-2">Refining your perspective</p>
          </div>
          <div className="flex gap-4">
             <button 
              type="button"
              onClick={() => navigate(-1)}
              className="text-xs uppercase tracking-widest font-bold hover:text-red-500 transition-colors px-4"
            >
              Cancel
            </button>
            <button 
              onClick={formik.handleSubmit}
              className="bg-black text-white px-10 py-3 rounded-full font-bold text-sm shadow-xl hover:bg-gray-800 transition-all active:scale-95"
            >
              Update
            </button>
          </div>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-10">
          <div className="space-y-2">
            <input
              name="title"
              type="text"
              className={`w-full bg-transparent text-4xl md:text-6xl font-bold outline-none ${formik.errors.title ? "text-red-400" : ""}`}
              {...formik.getFieldProps('title')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 px-4 bg-[#EBE4D8]/30 rounded-3xl">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold ml-1">Category</label>
              <select 
                {...formik.getFieldProps('category')}
                className="w-full bg-white/50 border border-black/5 p-3 rounded-2xl outline-none focus:border-black transition-all"
              >
                <option value="Technology">Technology</option>
                <option value="Culture">Culture</option>
                <option value="Personal">Personal</option>
                <option value="Design">Design</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <textarea
              name="content"
              className="w-full bg-transparent min-h-100 text-xl leading-relaxed outline-none resize-none"
              {...formik.getFieldProps('content')}
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBlog;