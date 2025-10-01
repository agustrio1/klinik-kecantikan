import {
  pgTable,
  text,
  varchar,
  integer,
  timestamp,
  numeric,
  pgEnum,
  index,
  boolean
} from "drizzle-orm/pg-core";

// enum
export const userRoleEnum = pgEnum("user_role", ["admin", "staff", "doctor", "patient"]);
export const appointmentStatusEnum = pgEnum("appointment_status", [
  "pending",
  "approved",
  "completed",
  "cancelled",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "unpaid",
  "paid",
  "refunded",
]);
export const articleStatusEnum = pgEnum("article_status", ["draft", "published"]);

// Users
export const users = pgTable("users", {
  id: varchar("id", { length: 26 }).primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 100 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull().default("patient"),
});

// Sessions
export const sessions = pgTable("sessions", {
  id: varchar("id", { length: 26 }).primaryKey(),        
  userId: varchar("user_id", { length: 26 })
    .notNull()
    .references(() => users.id),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: false }).notNull(),
});

// Login attemps rate limiter
export const loginAttempts = pgTable(
  'login_attempts',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(), // IP + User Agent hash
    attemptTime: timestamp('attempt_time', { withTimezone: true }).notNull().defaultNow(),
    success: boolean('success').notNull().default(false),
    lockedUntil: timestamp('locked_until', { withTimezone: true }),
  },
  (table) => ({
    identifierIdx: index('login_attempts_identifier_idx').on(table.identifier),
    attemptTimeIdx: index('login_attempts_attempt_time_idx').on(table.attemptTime),
    lockedUntilIdx: index('login_attempts_locked_until_idx').on(table.lockedUntil),
  })
);


// Patients
export const patients = pgTable("patients", {
  id: varchar("id", { length: 26 }).primaryKey(),
  userId: varchar("user_id", { length: 26 })
    .references(() => users.id), // NULL = manual input by staff
  fullName: text("full_name").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 100 }),
  address: text("address"),
  birthDate: timestamp("birth_date", { withTimezone: false }),
  gender: varchar("gender", { length: 10 }),
  registeredBy: varchar("registered_by", { length: 26 })
    .references(() => users.id), // ID admin/staff yang input (jika manual)
  source: varchar("source", { length: 20 }) // "self", "staff", "walk-in"
    .notNull()
    .default("self"),
});

// Doctors
export const doctors = pgTable("doctors", {
  id: varchar("id", { length: 26 }).primaryKey(),
  name: text("name").notNull(),
  specialization: text("specialization"),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 100 }),
});

// Services
export const services = pgTable("services", {
  id: varchar("id", { length: 26 }).primaryKey(),
  name: text("name").notNull(),
  image: varchar("image", {length: 255}),
  description: text("description"),
  price: numeric("price", { precision: 12, scale: 2 }),
  duration: integer("duration"), // menit
});

// Appointments
export const appointments = pgTable("appointments", {
  id: varchar("id", { length: 26 }).primaryKey(),
  patientId: varchar("patient_id", { length: 26 })
    .notNull()
    .references(() => patients.id),
  doctorId: varchar("doctor_id", { length: 26 }).references(() => doctors.id),
  serviceId: varchar("service_id", { length: 26 })
    .notNull()
    .references(() => services.id),
  appointmentDate: timestamp("appointment_date", { withTimezone: false }).notNull(),
  status: appointmentStatusEnum("status").notNull().default("pending"),
});

// Payments
export const payments = pgTable("payments", {
  id: varchar("id", { length: 26 }).primaryKey(),
  appointmentId: varchar("appointment_id", { length: 26 })
    .notNull()
    .references(() => appointments.id),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }),
  paymentDate: timestamp("payment_date", { withTimezone: false }),
  status: paymentStatusEnum("status").notNull().default("unpaid"),
});

// Testimonials
export const testimonials = pgTable("testimonials", {
  id: varchar("id", { length: 26 }).primaryKey(),
  patientId: varchar("patient_id", { length: 26 })
    .notNull()
    .references(() => patients.id),
  content: text("content").notNull(),
  rating: integer("rating"),
  date: timestamp("date", { withTimezone: false }).defaultNow(),
});

// Categories
export const categories = pgTable("categories", {
  id: varchar("id", { length: 26 }).primaryKey(),
  name: text("name").notNull(),
  slug: varchar("slug", { length: 100 }).notNull(),
  description: text("description"),
});

// Articles
export const articles = pgTable("articles", {
  id: varchar("id", { length: 26 }).primaryKey(),
  title: text("title").notNull(),
  slug: varchar("slug", { length: 150 }).notNull(),
  content: text("content").notNull(),
  thumbnailUrl: varchar("thumbnail_url", { length: 255 }),
  authorId: varchar("author_id", { length: 26 })
    .notNull()
    .references(() => users.id),
  categoryId: varchar("category_id", { length: 26 }).references(() => categories.id),
  publishedAt: timestamp("published_at", { withTimezone: false }),
  status: articleStatusEnum("status").notNull().default("draft"),
});