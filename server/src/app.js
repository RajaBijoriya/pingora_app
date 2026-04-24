const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const path = require("path");


const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");


const app = express();

// security middleware
app.use(helmet());

// rate limiting
const limiter = rateLimit({

    windowMs: 15 * 60 * 1000,
    max : 200,
    message: {
        success: false,
        message: "Too many requests, Please try again later",
    }
});

app.use(limiter);

// cors

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

// body parser

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());

app.use('/uploads', express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Pingora chat backend is running"
  });
} );

app.use((err, req, res, next) => {
  if(err) {
    return res.status(400).json({
      success: false,
      message: err.message || "Something went wrong"
    })
  }

  next();
})

// auth routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/messages", messageRoutes);
module.exports = app;
