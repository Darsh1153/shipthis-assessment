import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    age: { type: Number, required: true, min: 0, max: 150 },
  },
  { timestamps: true }
);

export type UserDoc = mongoose.InferSchemaType<typeof userSchema>;
export const User = mongoose.model("User", userSchema);
