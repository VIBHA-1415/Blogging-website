// const cron = require("node-cron");
// const Blog = require("../models/Blog.model"); // Updated to match your filename

// const blogScheduler = () => {
//   // Runs every minute to check for scheduled posts
//   cron.schedule("* * * * *", async () => {
//     try {
//       const now = new Date();

//       const result = await Blog.updateMany(
//         {
//           status: "scheduled",
//           scheduledFor: { $lte: now },
//         },
//         {
//           $set: {
//             status: "published",
//             publishedAt: now,
//           },
//         }
//       );

//       if (result.modifiedCount > 0) {
//         console.log(
//           `[Cron] Successfully published ${result.modifiedCount} scheduled posts.`
//         );
//       }
//     } catch (error) {
//       console.error("[Cron Error]", error);
//     }
//   });

//   console.log("⏰ Cron Job initialized: Checking every minute.");
// };

// module.exports = { blogScheduler };