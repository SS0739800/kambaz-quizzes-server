// Loads the starting Kambaz data into MongoDB. Run with: npm run seed
// Collections that already have documents are left alone.
import "dotenv/config";
import mongoose from "mongoose";
import fs from "fs";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
const collections = ["users", "courses", "modules", "assignments", "enrollments"];

await mongoose.connect(CONNECTION_STRING);
const db = mongoose.connection.db;
for (const name of collections) {
  const existing = await db.collection(name).countDocuments();
  if (existing > 0) {
    console.log(`${name}: already has ${existing} documents, skipped`);
    continue;
  }
  const docs = JSON.parse(fs.readFileSync(`./Kambaz/Database/${name}.json`, "utf8"));
  await db.collection(name).insertMany(docs);
  console.log(`${name}: inserted ${docs.length}`);
}
await mongoose.disconnect();
