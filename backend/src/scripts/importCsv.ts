import "dotenv/config";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import mongoose from "mongoose";
import { Title } from "../models/Title.js";

function parseYear(v: string): number | null {
  const n = parseInt(String(v).trim(), 10);
  return Number.isFinite(n) ? n : null;
}

async function main() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fletnix";
  const csvPath =
    process.env.CSV_PATH ||
    path.resolve(process.cwd(), "../data/netflix_titles.csv");

  if (!fs.existsSync(csvPath)) {
    console.error(`CSV not found: ${csvPath}`);
    console.error("Set CSV_PATH or place netflix_titles.csv in ../data/");
    process.exit(1);
  }

  await mongoose.connect(uri);
  const raw = fs.readFileSync(csvPath, "utf-8");
  const records = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    relax_quotes: true,
    trim: true,
  }) as Record<string, string>[];

  let n = 0;
  for (const row of records) {
    await Title.findOneAndUpdate(
      { show_id: row.show_id },
      {
        show_id: row.show_id,
        type: row.type || "",
        title: row.title || "",
        director: row.director || "",
        cast: row.cast || "",
        country: row.country || "",
        date_added: row.date_added || "",
        release_year: parseYear(row.release_year),
        rating: row.rating || "",
        duration: row.duration || "",
        listed_in: row.listed_in || "",
        description: row.description || "",
      },
      { upsert: true, new: true }
    );
    n++;
    if (n % 500 === 0) console.log(`Imported ${n}…`);
  }

  console.log(`Done. Upserted ${n} rows.`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
