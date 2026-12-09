import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./db.js";

import authRoutes from "./routes/authRoutes.js";
import professionalRoutes from "./routes/professionalRoutes.js";
import serviceRequestRoutes from "./routes/serviceRequestRoutes.js";
import manageRequestsRoutes from "./routes/manageRequestsRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.json({
    message: "Ventro API is running",
    status: "ok",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/professionals", professionalRoutes);
app.use("/api/service-requests", serviceRequestRoutes);
app.use("/api/manage-requests", manageRequestsRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/favorites", favoriteRoutes);

// Unknown API routes must return JSON rather than an HTML 404 page.
app.use("/api", (req, res) => {
  res.status(404).json({
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  console.error("Backend error:", err);

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "Uploaded image is too large.",
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON data.",
    });
  }

  res.status(500).json({
    message: "Internal server error",
  });
});

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`Ventro backend running on port ${PORT}`);
      console.log("Reviews API mounted at /api/reviews");
      console.log("Favourites API mounted at /api/favorites");
    });
  } catch (error) {
    console.error("Startup error:", error);
    process.exit(1);
  }
}

startServer();
