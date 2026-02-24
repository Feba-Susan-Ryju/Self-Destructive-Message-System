require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// 🔹 Import Routes
const authRoutes = require("./routes/authRoutes");
const messageRoutes = require("./routes/messageRoutes");

const app = express();

// 🔹 Middleware
app.use(cors());
app.use(express.json());
console.log("THIS SERVER FILE IS RUNNING");

async function startServer() {
  try {
    // 🔹 Connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/phantomDB");
    console.log("MongoDB Connected");

    app.get("/test", (req, res) => {
  res.send("Server is using THIS server.js file");
});

    // 🔹 Register Routes
    app.use("/api/auth", authRoutes);
    app.use("/api/message", messageRoutes);

    // 🔥 STEP 4 DEBUG LINE
    console.log("Auth route mounted at /api/auth");

    // 🔹 Start Server
    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error);
  }
}

startServer();