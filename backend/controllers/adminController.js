const User = require ("../models/User.model");
const UserDetail = require("../models/Userdetail.model");
const mongoose = require("mongoose");

// exports.adminDashboard = async (req, res) => {
//   try {
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 5;
//     const skip = (page - 1) * limit;
//     const search = req.query.search || "";
//     const sortOrder = parseInt(req.query.sort) || 1;

//     const currentAdminId = new mongoose.Types.ObjectId(req.user._id);

//     let pipeline = [
//       { $match: { _id: { $ne: currentAdminId } } },
//       {
//         $lookup: {
//           from: "userdetails", 
//           localField: "_id",
//           foreignField: "userId",
//           as: "details",
//         },
//       },


//       { $unwind: { path: "$details", preserveNullAndEmptyArrays: true } },

//       {
//         $addFields: {
//           fullName: {
//             $concat: [
//               { $ifNull: ["$details.firstName", "N/A"] },
//               " ",
//               { $ifNull: ["$details.lastName", ""] }
//             ]
//           }
//         }
//       }
//     ];

//     if (search) {
//       pipeline.push({
//         $match: {
//           $or: [
//             { username: { $regex: search, $options: "i" } },
//             { email: { $regex: search, $options: "i" } },
//             { fullName: { $regex: search, $options: "i" } },
//             {country: { $regex: search, $options: "i" } }
//           ],
//         },
//       });
//     }

//     pipeline.push({
//       $project: {
//         _id: 1,
//         email: 1,
//         isAccountVerified: 1,
//         role: 1,
//         //fullName: 1,
//         firstName:"$details.firstName",
//         lastName:"$details.lastName",
//         gender: "$details.gender",
//         country: "$details.country",
//         dob: "$details.dob",
//         profilePic: "$details.profilePic",
//         createdAt: 1
//       }
//     });
//     pipeline.push({ $sort: { fullName: sortOrder } });

//     const allResults = await User.aggregate(pipeline);
//     const totalCount = allResults.length;

//     pipeline.push({ $skip: skip }, { $limit: limit });
//     const users = await User.aggregate(pipeline);

//     res.status(200).json({
//       success: true,
//       data: {
//         users,
//         pagination: {
//           totalUsers: totalCount,
//           totalPages: Math.ceil(totalCount / limit) || 1,
//           currentPage: page
//         }
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };
exports.adminDashboard = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;
    const search = req.query.search || "";
    const sortOrder = parseInt(req.query.sort) || 1;

    const currentAdminId = new mongoose.Types.ObjectId(req.user._id);

    let pipeline = [
      { $match: { _id: { $ne: currentAdminId }, role: { $ne: "admin" } } },
      
      {
        $lookup: {
          from: "userdetails", 
          localField: "_id",
          foreignField: "userId",
          as: "details",
        },
      },
      { $unwind: { path: "$details", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          email: 1,
          isAccountVerified: 1,
          role: 1,
          createdAt: 1,
          firstName: { $ifNull: ["$details.firstName", "N/A"] },
          lastName: { $ifNull: ["$details.lastName", ""] },
          country: { $ifNull: ["$details.country", "Earth"] },
          profilePic: "$details.profilePic",
        }
      }
    ];

    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { email: { $regex: search, $options: "i" } },
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { country: { $regex: search, $options: "i" } }
          ],
        },
      });
    }

    const allResults = await User.aggregate(pipeline);
    const totalCount = allResults.length;

    pipeline.push({ $sort: { createdAt: -1 } }); 
    pipeline.push({ $skip: skip }, { $limit: limit });
    
    const users = await User.aggregate(pipeline);

    res.status(200).json({
      success: true,
      users, 
      totalPages: Math.ceil(totalCount / limit) || 1,
      totalUsers: totalCount,
      currentPage: page
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, message: "Request body is missing" });
    }
    const targetId = req.user;

   
    if (req.user.role === 'admin' && req.user._id.toString() !== targetId) {
      return res.status(403).json({ success: false, message: "Unauthorized to update this profile" });
    }
    const { 
      firstName, 
      lastName, 
      country, 
      gender, 
      dob, 
      isAccountVerified, 
      bio 
    } = req.body;

    const userUpdate = {};
    if (isAccountVerified !== undefined && req.user.role === 'admin') {
      userUpdate.isAccountVerified = isAccountVerified === 'true' || isAccountVerified === true;
    }

    if (Object.keys(userUpdate).length > 0) {
      await User.findByIdAndUpdate(targetId, userUpdate);
    }

    let detailUpdateData = {
      firstName,
      lastName,
      gender,
      dob,
      country,
      bio
    };

    if (req.file) {
      detailUpdateData.profilePic = req.file.path.replace(/\\/g, '/');
    }

    const updatedDetail = await UserDetail.findOneAndUpdate(
      { userId: targetId },
      { $set: detailUpdateData },
      { returnDocument: 'after', upsert: true, runValidators: true }
    ).populate("userId", "username email isAccountVerified role");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      data: updatedDetail
    });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user._id.toString() === id) {
      return res.status(400).json({ 
        success: false, 
        message: "You cannot delete your own admin account." 
      });
    }

    const userDeleted = await User.findByIdAndDelete(id);
    const detailDeleted = await UserDetail.findOneAndDelete({ userId: id });

    if (!userDeleted) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ 
      success: true, 
      message: "User and associated details deleted successfully" 
    });
  } catch (err) {
    console.error("Delete Controller Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleVerification = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.isAccountVerified = !user.isAccountVerified;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User is now ${user.isAccountVerified ? "Verified" : "Unverified"}`,
      data: {
        userId: user._id,
        isAccountVerified: user.isAccountVerified
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

