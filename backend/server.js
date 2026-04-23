const express = require("express");
const mongoose =require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const cookieParser=require('cookie-parser');
require("dotenv").config();

const app=express();
const authRoutes= require("./routes/auth.route");
const adminRoutes=require("./routes/admin.route");
const blogRoutes = require("./routes/blog.route");
//const {blogScheduler} =require("./services/cronService");

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/admin",adminRoutes);
app.use("/api/blogs", blogRoutes);
app.use('/uploads', express.static('uploads'));

mongoose.connect(process.env.MONGO_URI)
.then(() =>console.log("DB connected")
)

.catch(err => console.log(err));

app.listen(process.env.PORT, () =>
  console.log(`Server is connected on ${process.env.PORT}`)
);


