import fs from "node:fs";
import path from "node:path";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { startKeepAliveHealthChecker } from "./lib/keepAlive.js";
import { attachSession } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js";
import catalogRoutes from "./routes/catalog.js";
import checkoutRoutes from "./routes/checkout.js";
import healthRoutes from "./routes/health.js";
import homeRoutes from "./routes/home.js";
import notificationsRoutes from "./routes/notifications.js";
import ordersRoutes from "./routes/orders.js";
import requestsRoutes from "./routes/requests.js";
import servicesRoutes from "./routes/services.js";
import uploadRoutes from "./routes/upload.js";
import wishlistRoutes from "./routes/wishlist.js";

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server / curl / keep-alive checks with no Origin header
      if (!origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/$/, "");
      if (env.allowedOrigins.includes(normalized) || normalized.endsWith(".vercel.app")) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(compression());
app.use(morgan(env.isProduction ? "combined" : "dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(attachSession);

// Root status route for Render root probe
app.get("/", (_req, res) => {
  res.json({
    service: "Universe.Digital API Server",
    status: "running",
    frontend: "https://universe-digital-gamma.vercel.app",
    health: "/api/health",
  });
});

// Local uploads static directory (used when Supabase Storage keys are not set)
const uploadsDir = path.resolve(process.cwd(), "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });
app.use("/uploads", express.static(uploadsDir));

// REST API routes
app.use("/api", healthRoutes);
app.use("/api", homeRoutes);
app.use("/api", catalogRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api", requestsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api", notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Universe.Digital Express server listening on http://localhost:${env.port}`);
  console.log(`CORS allowed origins: ${env.allowedOrigins.join(", ")}`);
  if (!env.dbStatus.valid) {
    console.warn(`[Supabase DB Warning] ${env.dbStatus.reason}`);
  }
  startKeepAliveHealthChecker();
});
