const Blog = require("../models/Blog.model");



exports.createBlog = async (req, res) => {

  try {

    const blogData = {

      ...req.body,

      authorId: req.user._id

    };

   

    const blog = await Blog.create(blogData);

    res.status(201).json({ success: true, data: blog });

  } catch (error) {

    res.status(400).json({ success: false, message: error.message });

  }

};



exports.getAllBlogs = async (req, res) => {

  try {

    const { category, status, type } = req.query;

    let query = {};



    if (category) query.category = category;

    if (status) query.status = status;

    if (type) query.type = type;



    const blogs = await Blog.find(query).populate("authorId", "username email");

    res.status(200).json({ success: true, count: blogs.length, data: blogs });

  } catch (error) {

    res.status(500).json({ success: false, message: error.message });

  }

};



exports.getBlogById = async (req, res) => {

  try {

    const blog = await Blog.findById(req.params.id).populate("authorId", "username email");

    if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });

   

    res.status(200).json({ success: true, data: blog });

  } catch (error) {

    res.status(500).json({ success: false, message: error.message });

  }

};



exports.updateBlog = async (req, res) => {

  try {

    let blog = await Blog.findById(req.params.id);

    if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });



    if (blog.authorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {

      return res.status(403).json({ success: false, message: "Not authorized to update this blog" });

    }



    blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {

      new: true,

      runValidators: true

    });



    res.status(200).json({ success: true, data: blog });

  } catch (error) {

    res.status(400).json({ success: false, message: error.message });

  }

};



exports.deleteBlog = async (req, res) => {

  try {

    const blog = await Blog.findById(req.params.id);

    if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });



    if (blog.authorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {

      return res.status(403).json({ success: false, message: "Not authorized to delete this blog" });

    }



    await blog.deleteOne();

    res.status(200).json({ success: true, message: "Blog deleted successfully" });

  } catch (error) {

    res.status(500).json({ success: false, message: error.message });

  }

};

exports.getBlogsByUser = async (req, res) => {

  try {

    const blogs = await Blog.find({ authorId: req.params.userId }).populate("authorId", "username email");

   

    res.status(200).json({

      success: true,

      count: blogs.length,

      data: blogs

    });

  } catch (error) {

    res.status(500).json({ success: false, message: error.message });

  }

};