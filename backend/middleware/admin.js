const User = require("../models/User.model");
const UserDetail= require("../models/Userdetail.model");
exports.isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.status(403).json({ 
      success: false, 
      message: "Access denied. Admins only." 
    });
  }
};