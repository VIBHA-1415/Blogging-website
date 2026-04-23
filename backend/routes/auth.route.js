const express=require("express");
const router =express.Router();
const {signup,verifyOTP, googleLogin, login, resendOtp, forgotPassword, resetPassword, changePassword} = require("../controllers/authController");
const { isAuthenticated } = require("../middleware/auth");
const{updateProfile}= require("../controllers/adminController");
const upload = require("../middleware/multer");

router.post("/signup",signup);
router.post("/verify-otp",verifyOTP);
router.post("/resend-otp", resendOtp);
router.post("/login",login);
router.post("/google-login",googleLogin);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.put("/change-password", isAuthenticated,changePassword);
router.put("/update-user/:id",isAuthenticated,upload.single("profilePic"),updateProfile);

module.exports = router;