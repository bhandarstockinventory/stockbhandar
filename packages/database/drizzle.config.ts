import type { Config } from "drizzle-kit";

export default {
  schema: "./src/schema.ts",
  out: "./src/migrations",
  dialect: "postgresql",
  dbCredentials: {
    // This expects DATABASE_URL to be set in the environment
    url: process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/inventory_os",
  },
} satisfies Config;
