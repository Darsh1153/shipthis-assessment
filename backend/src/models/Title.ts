import mongoose from "mongoose";

const titleSchema = new mongoose.Schema(
  {
    show_id: { type: String, required: true, unique: true, index: true },
    type: { type: String, required: true, index: true },
    title: { type: String, required: true, index: true },
    director: { type: String, default: "" },
    cast: { type: String, default: "" },
    country: { type: String, default: "" },
    date_added: { type: String, default: "" },
    release_year: { type: Number, default: null },
    rating: { type: String, default: "" },
    duration: { type: String, default: "" },
    listed_in: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export type TitleDoc = mongoose.InferSchemaType<typeof titleSchema>;
export const Title = mongoose.model("Title", titleSchema);
