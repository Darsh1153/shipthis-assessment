import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";

let connectPromise: Promise<typeof mongoose> | null = null;

async function ensureDbConnected() {
  if (mongoose.connection.readyState === 1) return;
  if (connectPromise) return connectPromise;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");

  connectPromise = mongoose.connect(uri);
  await connectPromise;
}

const app = createApp();

export default async function handler(req: any, res: any) {
  try {
    await ensureDbConnected();
    return app(req, res);
  } catch (e) {
    console.error(e);
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "Server startup failed" }));
  }
}

