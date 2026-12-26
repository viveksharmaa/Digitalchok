require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const providerRoutes = require("./routes/providerRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const serviceRoutes = require("./routes/serviceRoutes");

const app = express();
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
];

app.use(helmet());

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Digital Chok Backend is Running",
  });
});

// Database Health Check
app.get("/api/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    server: "Running",
    database: isConnected ? "Connected" : "Disconnected",
    success: isConnected,
  });
});

// Routes
app.use("/api/v1/auth/login", authRateLimit);
app.use("/api/v1/auth/signup", authRateLimit);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/providers", providerRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/services", serviceRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error("Request error:", error.message);
  return res.status(error.status || 500).json({
    success: false,
    message: error.status === 400
      ? "Invalid request payload"
      : error.status === 413
        ? "Request payload is too large"
        : "Internal server error",
  });
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
  const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

  if (
    typeof accessTokenSecret !== "string" ||
    typeof refreshTokenSecret !== "string" ||
    Buffer.byteLength(accessTokenSecret, "utf8") < 32 ||
    Buffer.byteLength(refreshTokenSecret, "utf8") < 32 ||
    accessTokenSecret === refreshTokenSecret
  ) {
    throw new Error(
      "Set distinct ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET values of at least 32 bytes"
    );
  }

  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});