const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// =========================================================
// LOAD ENVIRONMENT VARIABLES
// =========================================================
dotenv.config();

// =========================================================
// DATABASE
// =========================================================
const connectDB = require("./config/db");

// =========================================================
// APP
// =========================================================
const app = express();

// =========================================================
// CONNECT DATABASE
// =========================================================
connectDB();

// =========================================================
// MIDDLEWARE
// =========================================================

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =========================================================
// STATIC UPLOADS
// =========================================================

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// =========================================================
// ROUTES
// =========================================================

const authRoutes = require("./routes/authRoutes");
const paperRoutes = require("./routes/paperRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/papers",
  paperRoutes
);

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/users",
  userRoutes
);

// =========================================================
// TEST ROUTE
// =========================================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PaperWallet Backend API Running",
  });
});

// =========================================================
// 404 ROUTE
// =========================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
    path: req.originalUrl,
  });
});

// =========================================================
// ERROR HANDLER
// =========================================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(500).json({
    success: false,
    message:
      err.message || "Internal Server Error",
  });
});

// =========================================================
// SERVER
// =========================================================

const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  );
});