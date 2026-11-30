import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Same files Next.js reads, so one DATABASE_URL serves the app and migrations.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/data/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
