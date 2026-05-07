import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";

const app = createApp();
const port = Number(process.env.PORT) || 3000;

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is required");
    process.exit(1);
  }
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is required");
    process.exit(1);
  }
  await mongoose.connect(uri);
  app.listen(port, () => {
    console.log(`FletNix API listening on http://localhost:${port}`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
