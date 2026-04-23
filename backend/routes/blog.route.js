const express = require("express");
const router = express.Router();
const { 
  createBlog, 
  getAllBlogs, 
  getBlogById, 
  updateBlog, 
  deleteBlog ,
  getBlogsByUser
} = require("../controllers/blogController");
const { isAuthenticated } = require("../middleware/auth");

router.get("/", getAllBlogs);
router.get("/user/:userId",getBlogsByUser);
router.get("/:id", getBlogById);

router.post("/", isAuthenticated, createBlog);
router.put("/:id", isAuthenticated, updateBlog);
router.delete("/:id", isAuthenticated, deleteBlog);

module.exports = router;