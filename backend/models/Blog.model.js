const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: { 
      type: String, 
      required: [true, "Title is required"], 
      trim: true 
    },
    content: { 
      type: String, 
      required: [true, "Content is required"] 
    },
    type: {
      type: String,
      enum: {
        values: ["text", "video", "audio", "image-gallery"],
        message: "{VALUE} is not a supported blog type"
      },
      default: "text",
    },
    coverImage: { 
      type: String, 
      default: "default-cover.jpg" 
    },
    images: {
      type: [String],
      default: []
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author ID is required"],
    },
    tags: {
      type: [String],
      default: []
    },
    category: { 
      type: String, 
      required: [true, "Category is required"],
      trim: true 
    },
    status: {
      type: String,
      enum: {
        values: ["draft", "published", "scheduled"],
        message: "{VALUE} is not a valid status"
      },
      default: "draft",
    },
    publishedAt: { 
      type: Date 
    },
    scheduledFor: { 
      type: Date,
      validate: {
        validator: function(value) {
          if (this.status === "scheduled") {
            return value != null;
          }
          return true;
        },
        message: "scheduledFor is required when status is 'scheduled'"
      }
    },
    viewsCount: { type: Number, default: 0 },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const Blog = mongoose.model("Blog", blogSchema);

module.exports = Blog;