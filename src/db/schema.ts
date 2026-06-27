import { pgTable, text, serial, integer, boolean, timestamp, real, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  level: integer("level").notNull().default(1),
  xp: integer("xp").notNull().default(0),
  totalFlightHours: real("total_flight_hours").notNull().default(0),
  completedMissions: integer("completed_missions").notNull().default(0),
  certificateIssued: boolean("certificate_issued").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const theoryProgress = pgTable("theory_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  sectionId: text("section_id").notNull(),
  completed: boolean("completed").notNull().default(false),
  score: integer("score").default(0),
  completedAt: timestamp("completed_at"),
});

export const missionResults = pgTable("mission_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  missionId: text("mission_id").notNull(),
  missionType: text("mission_type").notNull(),
  difficulty: text("difficulty").notNull(),
  score: integer("score").notNull().default(0),
  maxScore: integer("max_score").notNull().default(100),
  duration: real("duration").notNull().default(0),
  weatherCondition: text("weather_condition"),
  errors: jsonb("errors"),
  aiRecommendations: jsonb("ai_recommendations"),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  achievementId: text("achievement_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  unlockedAt: timestamp("unlocked_at").notNull().defaultNow(),
});

export const flightSessions = pgTable("flight_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  sessionType: text("session_type").notNull(),
  duration: real("duration").notNull().default(0),
  maxAltitude: real("max_altitude").default(0),
  maxSpeed: real("max_speed").default(0),
  distance: real("distance").default(0),
  landingAccuracy: real("landing_accuracy").default(0),
  telemetryData: jsonb("telemetry_data"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
