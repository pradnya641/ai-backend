const chatRoutes = require("./src/routes/chat.routes");
const express = require("express");
require("dotenv").config();
const connectDB = require("./src/config/db");

const authRoutes = require("./src/routes/auth.routes");
const noteRoutes = require("./src/routes/note.routes");
const financeRoutes = require("./src/routes/finance.routes");
const authMiddleware = require("./src/middleware/auth.middleware");
const app = express();

// connect DB
connectDB();

// ✅ middleware FIRST
app.use(express.json());
// ✅ routes AFTER middleware
app.use("/auth", authRoutes);
app.use("/notes", noteRoutes);
app.use("/finance", financeRoutes);
app.use("/chat", chatRoutes);
// test route
app.get("/", (req, res) => {
  res.send("API is running");
});

// protected route
app.get("/profile", authMiddleware, (req, res) => {
  res.json({
    message: "Protected data",
    user: req.user
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
