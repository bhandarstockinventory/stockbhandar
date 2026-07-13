import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

async function seed() {
  console.log("Seeding...");
}

seed();
