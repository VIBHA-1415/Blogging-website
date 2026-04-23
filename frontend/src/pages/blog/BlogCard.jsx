import React from 'react';
import { Link } from 'react-router-dom';

const BlogCard = ({ blog }) => {
  const date = new Date(blog.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="group border-b border-black/5 pb-12 transition-all duration-500">
      <div className="space-y-4">
        {/* Category & Date */}
        <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold">
          <span>{blog.category}</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
          <span>{date}</span>
        </div>

        {/* Title */}
        <Link to={`/blog/${blog._id}`}>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight group-hover:italic transition-all duration-300 cursor-pointer">
            {blog.title}
          </h3>
        </Link>

        {/* Excerpt (Few lines) */}
        <p className="text-gray-600 text-lg leading-relaxed max-w-2xl line-clamp-3 font-light">
          {blog.content}
        </p>

        {/* Author & Read More */}
        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold italic">by {blog.authorId?.username || "Writer"}</span>
          </div>
          
          <Link 
            to={`/blog/${blog._id}`} 
            className="text-xs uppercase tracking-widest font-bold border-b-2 border-black pb-1 hover:border-gray-300 transition-colors"
          >
            Read Perspective &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;