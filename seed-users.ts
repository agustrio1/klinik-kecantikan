import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { pgTable, text } from "drizzle-orm/pg-core";
import { ulid } from "ulid";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  password: text("password").notNull(),
  role: text("role").notNull(),
});

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function main() {
  // hapus dulu semua user (opsional)
  await db.delete(users);

  // bikin array user dummy dengan password yang sudah di-hash
  const userData = await Promise.all([
    {
      id: ulid(),
      name: "Admin Klinik",
      email: "admin@klinik.com",
      password: await bcrypt.hash("admin123", 10),
      role: "admin",
    },
    {
      id: ulid(),
      name: 'Staff Klinik',
      email: 'staff@klinik.com',
      password: await bcrypt.hash("staff123", 10),
      role: "staff",
    },
    {
      id: ulid(),
      name: 'Dokter Klinik',
      email: 'dokter@klinik.com',
      password: await bcrypt.hash("doctor123", 10),
      role: "doctor",
    },
  ]);

  await db.insert(users).values(userData);
  console.log("✅ Users seeded with bcryptjs password hashes");

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});