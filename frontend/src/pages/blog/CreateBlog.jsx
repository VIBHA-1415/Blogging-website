// import React from 'react';
// import { useFormik } from 'formik';
// import * as Yup from 'yup';
// import { useNavigate, useLocation } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import API from '../../services/Axios';

// const CreateBlog = () => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const formik = useFormik({
//     initialValues: {
//       title: '',
//       category: '',
//       type: 'text',
//       content: '',
//       status: 'published',
//     },
//     validationSchema: Yup.object({
//       title: Yup.string()
//         .min(5, 'Title is too short')
//         .required('Title is required'),
//       category: Yup.string()
//         .required('Please select a category'),
//       content: Yup.string()
//         .min(20, 'Content must be at least 20 characters')
//         .required('Content cannot be empty'),
//     }),
//     onSubmit: async (values) => {
//       try {
//         const response = await API.post('/api/blogs', values);

//         if (response.data.success) {
//           toast.success("Perspective shared successfully!");
//           const destination = location.state?.from || "/";
//           navigate(destination);
//         }
//       } catch (err) {
//         const errorMsg = err.response?.data?.message || "Failed to create blog";
//         toast.error(errorMsg);
//       }
//     },
//   });

//   return (
//     <div className="min-h-screen bg-[#F9F7F2] p-6 md:p-12 font-serif text-[#2D2D2D]">
//       <div className="max-w-4xl mx-auto">

//         {/* Navigation / Header */}
//         <div className="flex justify-between items-end mb-12 border-b border-black/5 pb-6">
//           <div>
//             <h1 className="text-5xl font-bold tracking-tight italic">New Story</h1>
//             <p className="text-gray-400 text-xs uppercase tracking-[0.2em] mt-2">Drafting your perspective</p>
//           </div>
//           <div className="flex gap-4">
//              <button
//               type="button"
//               onClick={() => navigate(-1)}
//               className="text-xs uppercase tracking-widest font-bold hover:text-red-500 transition-colors px-4"
//             >
//               Cancel
//             </button>
//             <button
//               onClick={formik.handleSubmit}
//               className="bg-black text-white px-10 py-3 rounded-full font-bold text-sm shadow-xl hover:bg-gray-800 transition-all active:scale-95"
//             >
//               Publish
//             </button>
//           </div>
//         </div>

//         <form onSubmit={formik.handleSubmit} className="space-y-10">
//           {/* Title Field */}
//           <div className="space-y-2">
//             <input
//               name="title"
//               type="text"
//               placeholder="Give it a title..."
//               className={`w-full bg-transparent text-4xl md:text-6xl font-bold outline-none placeholder:text-gray-200 ${
//                 formik.touched.title && formik.errors.title ? "text-red-400" : ""
//               }`}
//               {...formik.getFieldProps('title')}
//             />
//             {formik.touched.title && formik.errors.title && (
//               <p className="text-red-400 text-[10px] uppercase tracking-widest font-bold ml-1">{formik.errors.title}</p>
//             )}
//           </div>

//           {/* Metadata Row */}
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 px-4 bg-[#EBE4D8]/30 rounded-3xl">
//             <div className="space-y-2">
//               <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold ml-1">Category</label>
//               <select
//                 {...formik.getFieldProps('category')}
//                 className="w-full bg-white/50 border border-black/5 p-3 rounded-2xl outline-none focus:border-black transition-all"
//               >
//                 <option value="">Select a category</option>
//                 <option value="Technology">Technology</option>
//                 <option value="Culture">Culture</option>
//                 <option value="Personal">Personal</option>
//                 <option value="Design">Design</option>
//               </select>
//             </div>

//             <div className="space-y-2">
//               <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold ml-1">Content Type</label>
//               <select
//                 {...formik.getFieldProps('type')}
//                 className="w-full bg-white/50 border border-black/5 p-3 rounded-2xl outline-none focus:border-black transition-all"
//               >
//                 <option value="text">Text Article</option>
//                 <option value="video">Video Insight</option>
//                 <option value="audio">Audio Thought</option>
//                 <option value="image-gallery">Gallery</option>
//               </select>
//             </div>
//           </div>

//           {/* Content Field */}
//           <div className="space-y-2">
//             <textarea
//               name="content"
//               placeholder="What's your perspective today?"
//               className="w-full bg-transparent min-h-100 text-xl leading-relaxed outline-none placeholder:text-gray-200 resize-none"
//               {...formik.getFieldProps('content')}
//             />
//             {formik.touched.content && formik.errors.content && (
//               <p className="text-red-400 text-[10px] uppercase tracking-widest font-bold ml-1">{formik.errors.content}</p>
//             )}
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default CreateBlog;

import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import API from "../../services/Axios";

const CreateBlog = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const formik = useFormik({
    initialValues: {
      title: "",
      category: "",
      type: "text",
      content: "",
      status: "published",
    },

    validationSchema: Yup.object({
      title: Yup.string()

        .min(5, "Title is too short")

        .required("Title is required"),

      category: Yup.string()

        .required("Please select a category"),

      content: Yup.string()

        .min(20, "Content must be at least 20 characters")

        .required("Content cannot be empty"),
    }),

    onSubmit: async (values) => {
      try {
        const response = await API.post("/api/blogs", values);

        if (response.data.success) {
          toast.success("Perspective shared successfully!");

          const destination = location.state?.from || "/";

          navigate(destination);
        }
      } catch (err) {
        const errorMsg = err.response?.data?.message || "Failed to create blog";

        toast.error(errorMsg);
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#F9F7F2] p-6 md:p-12 font-serif text-[#2D2D2D]">
      <div className="max-w-4xl mx-auto">
        {/* Navigation / Header */}

        <div className="flex justify-between items-end mb-12 border-b border-black/5 pb-6">
          <div>
            <h1 className="text-5xl font-bold tracking-tight italic">
              New Story
            </h1>

            <p className="text-gray-400 text-xs uppercase tracking-[0.2em] mt-2">
              Drafting your perspective
            </p>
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
              Publish
            </button>
          </div>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-10">
          {/* Title Field */}

          <div className="space-y-2">
            <input
              name="title"
              type="text"
              placeholder="Give it a title..."
              className={`w-full bg-transparent text-4xl md:text-6xl font-bold outline-none placeholder:text-gray-200 ${
                formik.touched.title && formik.errors.title
                  ? "text-red-400"
                  : ""
              }`}
              {...formik.getFieldProps("title")}
            />

            {formik.touched.title && formik.errors.title && (
              <p className="text-red-400 text-[10px] uppercase tracking-widest font-bold ml-1">
                {formik.errors.title}
              </p>
            )}
          </div>

          {/* Metadata Row */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6 px-4 bg-[#EBE4D8]/30 rounded-3xl">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold ml-1">
                Category
              </label>

              <select
                {...formik.getFieldProps("category")}
                className="w-full bg-white/50 border border-black/5 p-3 rounded-2xl outline-none focus:border-black transition-all"
              >
                <option value="">Select a category</option>

                <option value="Technology">Technology</option>

                <option value="Culture">Culture</option>

                <option value="Personal">Personal</option>

                <option value="Design">Design</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold ml-1">
                Content Type
              </label>

              <select
                {...formik.getFieldProps("type")}
                className="w-full bg-white/50 border border-black/5 p-3 rounded-2xl outline-none focus:border-black transition-all"
              >
                <option value="text">Text Article</option>

                <option value="video">Video Insight</option>

                <option value="audio">Audio Thought</option>

                <option value="image-gallery">Gallery</option>
              </select>
            </div>
          </div>

          {/* Content Field */}

          <div className="space-y-2">
            <textarea
              name="content"
              placeholder="What's your perspective today?"
              className="w-full bg-transparent min-h-100 text-xl leading-relaxed outline-none placeholder:text-gray-200 resize-none"
              {...formik.getFieldProps("content")}
            />

            {formik.touched.content && formik.errors.content && (
              <p className="text-red-400 text-[10px] uppercase tracking-widest font-bold ml-1">
                {formik.errors.content}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBlog;
