import express from "express";
import metricsRoutes from "./routes/metrics.js";
import alertRoutes from "./routes/alerts.js";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import serviceRoutes from "./routes/services.js";
import authMiddleware from "./middleware/authmiddleware.js";
import helmet from "helmet";


const app = express();

// Security Headers
app.use(helmet());

// CORS (Allow Frontend)
app.use(cors({
  origin: "http://localhost:5173", // Lock down to frontend origin
  credentials: true
}));

// Rate Limiting Removed per user request
// app.use(limiter);

app.use(express.json({ limit: "10kb" })); // Body limit

app.use("/auth", authRoutes);
app.use("/services", serviceRoutes);

app.use("/metrics", metricsRoutes);
app.use("/alerts", alertRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

export default app;
