import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Same files Next.js reads, so one DATABASE_URL serves the app and migrations.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/data/schema.ts",
  out: "./drizzle",
  // Migrations prefer a direct (unpooled) connection when one is available (Vercel's Neon integration sets it).
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "" },
});
