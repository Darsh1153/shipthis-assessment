import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import titlesRoutes from "./routes/titles.js";

export function createApp(): express.Application {
  const app = express();
  const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:4200";
  const allowlist = corsOrigin
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, cb) {
        if (!origin) return cb(null, true);
        if (allowlist.length === 0) return cb(null, true);
        return cb(null, allowlist.includes(origin));
      },
      credentials: true,
    })
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/titles", titlesRoutes);

  return app;
}
