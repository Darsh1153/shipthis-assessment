/**
 * Starts API with in-memory MongoDB and seed data for Playwright.
 * Run: E2E_HARNESS=1 JWT_SECRET=test-secret tsx src/e2eHarness.ts
 */
import "dotenv/config";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { Title } from "./models/Title.js";

async function seed() {
  await Title.deleteMany({});
  await Title.insertMany([
    {
      show_id: "s1",
      type: "Movie",
      title: "Alpha Search Match",
      director: "Dir One",
      cast: "Actor One, Jane Doe",
      country: "USA",
      date_added: "January 1, 2020",
      release_year: 2020,
      rating: "PG-13",
      duration: "90 min",
      listed_in: "Dramas",
      description: "Test movie one",
    },
    {
      show_id: "s2",
      type: "TV Show",
      title: "Beta Series",
      director: "",
      cast: "Actor Two",
      country: "UK",
      date_added: "January 2, 2020",
      release_year: 2019,
      rating: "TV-14",
      duration: "1 Season",
      listed_in: "TV Shows",
      description: "Test show",
    },
    {
      show_id: "s3",
      type: "Movie",
      title: "Restricted R Flick",
      director: "Dir Three",
      cast: "Actor Three",
      country: "USA",
      date_added: "January 3, 2020",
      release_year: 2018,
      rating: "R",
      duration: "100 min",
      listed_in: "Horror",
      description: "R rated test",
    },
    ...Array.from({ length: 20 }, (_, i) => ({
      show_id: `s${100 + i}`,
      type: i % 2 === 0 ? "Movie" : "TV Show",
      title: `Filler Title ${i}`,
      director: "",
      cast: `Filler Cast ${i}`,
      country: "",
      date_added: "",
      release_year: 2010,
      rating: "PG",
      duration: "60 min",
      listed_in: "",
      description: `Desc ${i}`,
    })),
  ]);
}

async function main() {
  process.env.JWT_SECRET ||= "e2e-test-secret-min-32-chars-long!!";
  process.env.CORS_ORIGIN ||= "http://localhost:4200";

  const mem = await MongoMemoryServer.create();
  const uri = mem.getUri();
  process.env.MONGODB_URI = uri;
  await mongoose.connect(uri);
  await seed();

  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  await new Promise<void>((resolve) => {
    app.listen(port, () => {
      console.log(`E2E harness API on http://localhost:${port}`);
      resolve();
    });
  });

  process.on("SIGTERM", async () => {
    await mongoose.disconnect();
    await mem.stop();
    process.exit(0);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
