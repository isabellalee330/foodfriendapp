import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userAllergens = pgTable("user_allergens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  allergen: text("allergen").notNull(),
}, (table) => ({
  uniqueUserAllergen: unique().on(table.userId, table.allergen),
}));

export const userDietaryPreferences = pgTable("user_dietary_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  preference: text("preference").notNull(),
}, (table) => ({
  uniqueUserPreference: unique().on(table.userId, table.preference),
}));

export const diningHalls = pgTable("dining_halls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const menuItems = pgTable("menu_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  diningHallId: varchar("dining_hall_id").notNull().references(() => diningHalls.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const allergens = pgTable("allergens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  menuItemId: varchar("menu_item_id").notNull().references(() => menuItems.id, { onDelete: "cascade" }),
  allergen: text("allergen").notNull(),
});

export const ingredients = pgTable("ingredients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  menuItemId: varchar("menu_item_id").notNull().references(() => menuItems.id, { onDelete: "cascade" }),
  ingredient: text("ingredient").notNull(),
});

export const dietaryTags = pgTable("dietary_tags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  menuItemId: varchar("menu_item_id").notNull().references(() => menuItems.id, { onDelete: "cascade" }),
  tag: text("tag").notNull(),
});

export const menuSchedule = pgTable("menu_schedule", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  menuItemId: varchar("menu_item_id").notNull().references(() => menuItems.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  mealType: text("meal_type").notNull(),
});

export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  menuItemId: varchar("menu_item_id").notNull().references(() => menuItems.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserFavorite: unique().on(table.userId, table.menuItemId),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDiningHallSchema = createInsertSchema(diningHalls).pick({
  name: true,
  location: true,
});

export const insertMenuItemSchema = createInsertSchema(menuItems).pick({
  name: true,
  description: true,
  diningHallId: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type DiningHall = typeof diningHalls.$inferSelect;
export type MenuItem = typeof menuItems.$inferSelect;
export type Allergen = typeof allergens.$inferSelect;
export type Ingredient = typeof ingredients.$inferSelect;
export type DietaryTag = typeof dietaryTags.$inferSelect;
export type Favorite = typeof favorites.$inferSelect;
