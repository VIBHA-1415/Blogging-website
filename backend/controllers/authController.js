const User = require("../models/User.model");
const UserVerification = require("../models/UserVerification.model");
const UserDetail = require("../models/Userdetail.model");
const { mailSend } = require("../utils/mail");
const { generateOTP } = require("../utils/otpGenerator");
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const { generateToken } = require("../utils/token");
const bcrypt=require("bcryptjs");

exports.signup = async (req, res) => {
  try {
    console.log(req.body);
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser ) {
      return res
        .status(400)
        .json({ success: false, message: "Email already registered" });
    }//verification pending....&& isVerified

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await UserVerification.create({
      username,
      email,
      password,
      otp: { code: otp, type: "email_verification", expiresAt },
    });

    await mailSend(
      email,
      "Verify Your Account",
      `<div style="font-family: sans-serif; text-align: center;">
        <h2>Welcome to our Blog!</h2>
        <p>Your verification code is:</p>
        <h1 style="color: #4A90E2;">${otp}</h1>
      </div>`,
    );

    res.status(200).json({ success: true, message: "OTP sent to email" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    console.log(req.body);
    const record = await UserVerification.findOne({ email });
    if (!record)
      return res.status(404).json({ message: "OTP expired or not found" });

    const isMatch = await record.compareOTP(otp);
    console.log(isMatch);
    if (!isMatch) return res.status(400).json({ message: "Invalid OTP" });

    const newUser = await User.create({
      username: record.username,
      email: record.email,
      password: record.password,
      isAccountVerified: true,
    });
    
await UserDetail.create({
  userId: newUser._id,
  firstName: record.username,
  lastName: "User",
  gender: "other"
});
    await UserVerification.deleteOne({ email });

    res
      .status(201)
      .json({
        success: true,
        message: "Account verified successfully",
        user: newUser,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const record = await UserVerification.findOne({ email });
    if (!record) {
      return res.status(400).json({ 
        success: false, 
        message: "No pending registration found for this email." 
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    record.otp.code = otp;
    record.otp.type ="email_verification"
    record.otp.expiresAt = expiresAt;
    await record.save();

    await mailSend(
      email,
      "Your new OTP",
      `<div style="font-family: sans-serif; text-align: center;">
        <h2>New Verification Code</h2>
        <h1 style="color: #4A90E2;">${otp}</h1>
        <p>This code expires in 10 minutes.</p>
      </div>`
    );

    res.status(200).json({ success: true, message: "OTP resent successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { email, name, picture } = ticket.getPayload();
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        username:
          name.replace(/\s+/g, "").toLowerCase() +
          Math.floor(Math.random() * 1000),
        email,
        password: Math.random().toString(36).slice(-10),
        profilePic: picture,
        isAccountVerified: true,
      });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Google login failed" });
  }
};


exports.login = async (req, res) => {
  try {
    //console.log(req.body)
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    if (!user.isAccountVerified) {
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      //user.otp = newOtp;
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      //await user.save();

      await UserVerification.findOneAndUpdate(
    { email: user.email },
    { 
      username: user.username,
      password: user.password,
      otp: { code: newOtp, type: "email_verification", expiresAt } 
    },
    { upsert: true }
  );

      await mailSend(
        user.email, 
        "Verify Your Account", 
        `<h1>${newOtp}</h1><p>Verification required.</p>`
      );

      return res.status(403).json({ 
        success: false, 
        needsVerification: true, 
        message: "Account not verified. A new OTP has been sent to your email.",
        email: user.email 
      });
    }
const details = await UserDetail.findOne({ userId: user._id });
    const token = generateToken(user._id);
    res.cookie("token", token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    res.status(200).json({
  success: true,
  message: "Logged in successfully",
  data: { 
        token,
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          isAccountVerified: user.isAccountVerified,
          firstName: details?.firstName || "",
          lastName: details?.lastName || "",
          profilePic: details?.profilePic || "",
          country: details?.country || "",
          gender: details?.gender || "",
          dob: details?.dob || "",
          followers: details?.followers || [],
          following: details?.following || []
        }
      },
});
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// exports.forgotPassword = async (req, res) => {
//   try {
//     const { email } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) return res.status(404).json({ success: false, message: "No user found with this email" });

//     const otp = Math.floor(100000 + Math.random() * 900000).toString();
//     const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

//     await UserVerification.findOneAndUpdate(
//       { email },
//       { otp: { code: otp, type: "password_reset", expiresAt }, username: user.username, password: user.password },
//       { upsert: true }
//     );

//     await mailSend(email, "Password Reset Code", `<h1>${otp}</h1><p>Use this code to reset your password.</p>`);

//     res.status(200).json({ success: true, message: "Reset code sent to email" });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    let record = await UserVerification.findOne({ email });
    
    if (record) {
      record.otp = { code: otp, type: "password_reset", expiresAt };
      record.username = user.username;
      //record.password = user.password;
    } else {
      record = new UserVerification({
        email,
        username: user.username,
        password: user.password,
        otp: { code: otp, type: "password_reset", expiresAt }
      });
    }

    await record.save(); 

    await mailSend(email, "Password Reset", `<h1>${otp}</h1>`);
    res.status(200).json({ success: true, message: "OTP sent" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    //console.log(req.body);
    const record = await UserVerification.findOne({ email });

    if (!record || record.otp.type !== "password_reset") {
      return res.status(400).json({ message: "Invalid request or OTP expired" });
    }
    
    const isMatch = await record.compareOTP(otp);
    if (!isMatch) return res.status(400).json({ message: "Invalid OTP" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    user.password = newPassword; 
    await user.save();
    await UserVerification.deleteOne({ email });
    res.status(200).json({ success: true, message: "Password reset successful" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};