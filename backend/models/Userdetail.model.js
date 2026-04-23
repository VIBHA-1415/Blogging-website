const mongoose = require("mongoose");

const userDetailSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"], 
    },
    country: {
      type: String,
      default: "",
      trim: true,
    },
    dob: {
      type: Date,
    },
    profilePic: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      maxlength: 500,
      default: "",
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserDetail", userDetailSchema);