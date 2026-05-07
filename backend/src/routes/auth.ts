import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import type { AuthPayload } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(payload: AuthPayload): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET missing");
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, age } = req.body as {
      email?: string;
      password?: string;
      age?: unknown;
    };
    if (!email || !password || age === undefined || age === null) {
      res.status(400).json({ error: "email, password, and age are required" });
      return;
    }
    if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
      res.status(400).json({ error: "Invalid email" });
      return;
    }
    if (typeof password !== "string" || password.length < 8) {
      res.status(400).json({ error: "Password must be at least 8 characters" });
      return;
    }
    const ageNum = Number(age);
    if (!Number.isFinite(ageNum) || ageNum < 0 || ageNum > 150) {
      res.status(400).json({ error: "Invalid age" });
      return;
    }
    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.trim().toLowerCase(),
      passwordHash,
      age: ageNum,
    });
    const payload: AuthPayload = {
      userId: String(user._id),
      email: user.email,
      age: user.age,
    };
    const token = signToken(payload);
    res.status(201).json({
      token,
      user: { email: user.email, age: user.age },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: "email and password are required" });
      return;
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }
    const payload: AuthPayload = {
      userId: String(user._id),
      email: user.email,
      age: user.age,
    };
    const token = signToken(payload);
    res.json({
      token,
      user: { email: user.email, age: user.age },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Login failed" });
  }
});

export default router;
