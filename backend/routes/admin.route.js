const express = require("express");
const router = express.Router();
const { adminDashboard, updateProfile, deleteUser, toggleVerification, getDashboardData } = require("../controllers/adminController");

const { isAuthenticated } = require("../middleware/auth");
const { isAdmin } = require("../middleware/admin");

router.get("/dashboard", isAuthenticated, isAdmin, adminDashboard);
router.put("/update-user/:id",isAuthenticated,isAdmin,updateProfile);
router.delete("/delete-user/:id",isAuthenticated,isAdmin,deleteUser);
router.patch("/toggle-verification/:id",isAuthenticated, isAdmin, toggleVerification);
//router.get("get-users",isAuthenticated,isAdmin,getDashboardData);
module.exports = router;