import { db } from "./db";
import { 
  users, userAllergens, userDietaryPreferences, 
  diningHalls, menuItems, allergens, ingredients, 
  dietaryTags, menuSchedule, favorites,
  type User, type InsertUser, type DiningHall, type MenuItem,
  type Allergen, type Ingredient, type DietaryTag, type Favorite
} from "@shared/schema";
import { eq, and, or, like, inArray, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getDiningHalls(): Promise<DiningHall[]>;
  getDiningHall(id: string): Promise<DiningHall | undefined>;
  
  getMenuItems(diningHallId?: string): Promise<any[]>;
  getMenuItem(id: string): Promise<any>;
  getMenuItemsForDate(date: Date, mealType?: string): Promise<any[]>;
  
  getUserAllergens(userId: string): Promise<string[]>;
  setUserAllergens(userId: string, allergens: string[]): Promise<void>;
  
  getUserDietaryPreferences(userId: string): Promise<string[]>;
  setUserDietaryPreferences(userId: string, preferences: string[]): Promise<void>;
  
  getUserFavorites(userId: string): Promise<any[]>;
  addFavorite(userId: string, menuItemId: string): Promise<void>;
  removeFavorite(userId: string, menuItemId: string): Promise<void>;
  
  searchMenuItems(query: string, filters?: { allergenFree?: string[], dietaryTags?: string[] }): Promise<any[]>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getDiningHalls(): Promise<DiningHall[]> {
    return await db.select().from(diningHalls);
  }

  async getDiningHall(id: string): Promise<DiningHall | undefined> {
    const [hall] = await db.select().from(diningHalls).where(eq(diningHalls.id, id));
    return hall;
  }

  async getMenuItems(diningHallId?: string): Promise<any[]> {
    const query = db
      .select({
        id: menuItems.id,
        name: menuItems.name,
        description: menuItems.description,
        diningHallId: menuItems.diningHallId,
        diningHallName: diningHalls.name,
        allergens: sql<string[]>`array_agg(DISTINCT ${allergens.allergen}) FILTER (WHERE ${allergens.allergen} IS NOT NULL)`,
        ingredients: sql<string[]>`array_agg(DISTINCT ${ingredients.ingredient}) FILTER (WHERE ${ingredients.ingredient} IS NOT NULL)`,
        dietaryTags: sql<string[]>`array_agg(DISTINCT ${dietaryTags.tag}) FILTER (WHERE ${dietaryTags.tag} IS NOT NULL)`,
      })
      .from(menuItems)
      .leftJoin(diningHalls, eq(menuItems.diningHallId, diningHalls.id))
      .leftJoin(allergens, eq(menuItems.id, allergens.menuItemId))
      .leftJoin(ingredients, eq(menuItems.id, ingredients.menuItemId))
      .leftJoin(dietaryTags, eq(menuItems.id, dietaryTags.menuItemId))
      .groupBy(menuItems.id, diningHalls.name);

    if (diningHallId) {
      return await query.where(eq(menuItems.diningHallId, diningHallId));
    }
    
    return await query;
  }

  async getMenuItem(id: string): Promise<any> {
    const [item] = await db
      .select({
        id: menuItems.id,
        name: menuItems.name,
        description: menuItems.description,
        diningHallId: menuItems.diningHallId,
        diningHallName: diningHalls.name,
        allergens: sql<string[]>`array_agg(DISTINCT ${allergens.allergen}) FILTER (WHERE ${allergens.allergen} IS NOT NULL)`,
        ingredients: sql<string[]>`array_agg(DISTINCT ${ingredients.ingredient}) FILTER (WHERE ${ingredients.ingredient} IS NOT NULL)`,
        dietaryTags: sql<string[]>`array_agg(DISTINCT ${dietaryTags.tag}) FILTER (WHERE ${dietaryTags.tag} IS NOT NULL)`,
      })
      .from(menuItems)
      .leftJoin(diningHalls, eq(menuItems.diningHallId, diningHalls.id))
      .leftJoin(allergens, eq(menuItems.id, allergens.menuItemId))
      .leftJoin(ingredients, eq(menuItems.id, ingredients.menuItemId))
      .leftJoin(dietaryTags, eq(menuItems.id, dietaryTags.menuItemId))
      .where(eq(menuItems.id, id))
      .groupBy(menuItems.id, diningHalls.name);

    return item;
  }

  async getMenuItemsForDate(date: Date, mealType?: string): Promise<any[]> {
    const scheduleQuery = db
      .select({ menuItemId: menuSchedule.menuItemId })
      .from(menuSchedule)
      .where(
        and(
          sql`DATE(${menuSchedule.date}) = DATE(${date.toISOString()})`,
          mealType ? eq(menuSchedule.mealType, mealType) : undefined
        )
      );

    const itemIds = (await scheduleQuery).map(s => s.menuItemId);
    
    if (itemIds.length === 0) return [];

    return await db
      .select({
        id: menuItems.id,
        name: menuItems.name,
        description: menuItems.description,
        diningHallId: menuItems.diningHallId,
        diningHallName: diningHalls.name,
        allergens: sql<string[]>`array_agg(DISTINCT ${allergens.allergen}) FILTER (WHERE ${allergens.allergen} IS NOT NULL)`,
        ingredients: sql<string[]>`array_agg(DISTINCT ${ingredients.ingredient}) FILTER (WHERE ${ingredients.ingredient} IS NOT NULL)`,
        dietaryTags: sql<string[]>`array_agg(DISTINCT ${dietaryTags.tag}) FILTER (WHERE ${dietaryTags.tag} IS NOT NULL)`,
      })
      .from(menuItems)
      .leftJoin(diningHalls, eq(menuItems.diningHallId, diningHalls.id))
      .leftJoin(allergens, eq(menuItems.id, allergens.menuItemId))
      .leftJoin(ingredients, eq(menuItems.id, ingredients.menuItemId))
      .leftJoin(dietaryTags, eq(menuItems.id, dietaryTags.menuItemId))
      .where(inArray(menuItems.id, itemIds))
      .groupBy(menuItems.id, diningHalls.name);
  }

  async getUserAllergens(userId: string): Promise<string[]> {
    const result = await db
      .select({ allergen: userAllergens.allergen })
      .from(userAllergens)
      .where(eq(userAllergens.userId, userId));
    return result.map(r => r.allergen);
  }

  async setUserAllergens(userId: string, allergenList: string[]): Promise<void> {
    await db.delete(userAllergens).where(eq(userAllergens.userId, userId));
    
    if (allergenList.length > 0) {
      await db.insert(userAllergens).values(
        allergenList.map(allergen => ({ userId, allergen }))
      );
    }
  }

  async getUserDietaryPreferences(userId: string): Promise<string[]> {
    const result = await db
      .select({ preference: userDietaryPreferences.preference })
      .from(userDietaryPreferences)
      .where(eq(userDietaryPreferences.userId, userId));
    return result.map(r => r.preference);
  }

  async setUserDietaryPreferences(userId: string, preferenceList: string[]): Promise<void> {
    await db.delete(userDietaryPreferences).where(eq(userDietaryPreferences.userId, userId));
    
    if (preferenceList.length > 0) {
      await db.insert(userDietaryPreferences).values(
        preferenceList.map(preference => ({ userId, preference }))
      );
    }
  }

  async getUserFavorites(userId: string): Promise<any[]> {
    return await db
      .select({
        id: menuItems.id,
        name: menuItems.name,
        description: menuItems.description,
        diningHallId: menuItems.diningHallId,
        diningHallName: diningHalls.name,
        allergens: sql<string[]>`array_agg(DISTINCT ${allergens.allergen}) FILTER (WHERE ${allergens.allergen} IS NOT NULL)`,
        ingredients: sql<string[]>`array_agg(DISTINCT ${ingredients.ingredient}) FILTER (WHERE ${ingredients.ingredient} IS NOT NULL)`,
        dietaryTags: sql<string[]>`array_agg(DISTINCT ${dietaryTags.tag}) FILTER (WHERE ${dietaryTags.tag} IS NOT NULL)`,
      })
      .from(favorites)
      .innerJoin(menuItems, eq(favorites.menuItemId, menuItems.id))
      .leftJoin(diningHalls, eq(menuItems.diningHallId, diningHalls.id))
      .leftJoin(allergens, eq(menuItems.id, allergens.menuItemId))
      .leftJoin(ingredients, eq(menuItems.id, ingredients.menuItemId))
      .leftJoin(dietaryTags, eq(menuItems.id, dietaryTags.menuItemId))
      .where(eq(favorites.userId, userId))
      .groupBy(menuItems.id, diningHalls.name);
  }

  async addFavorite(userId: string, menuItemId: string): Promise<void> {
    await db.insert(favorites).values({ userId, menuItemId }).onConflictDoNothing();
  }

  async removeFavorite(userId: string, menuItemId: string): Promise<void> {
    await db.delete(favorites).where(
      and(
        eq(favorites.userId, userId),
        eq(favorites.menuItemId, menuItemId)
      )
    );
  }

  async searchMenuItems(query: string, filters?: { allergenFree?: string[], dietaryTags?: string[] }): Promise<any[]> {
    let itemsQuery = db
      .select({
        id: menuItems.id,
        name: menuItems.name,
        description: menuItems.description,
        diningHallId: menuItems.diningHallId,
        diningHallName: diningHalls.name,
        allergens: sql<string[]>`array_agg(DISTINCT ${allergens.allergen}) FILTER (WHERE ${allergens.allergen} IS NOT NULL)`,
        ingredients: sql<string[]>`array_agg(DISTINCT ${ingredients.ingredient}) FILTER (WHERE ${ingredients.ingredient} IS NOT NULL)`,
        dietaryTags: sql<string[]>`array_agg(DISTINCT ${dietaryTags.tag}) FILTER (WHERE ${dietaryTags.tag} IS NOT NULL)`,
      })
      .from(menuItems)
      .leftJoin(diningHalls, eq(menuItems.diningHallId, diningHalls.id))
      .leftJoin(allergens, eq(menuItems.id, allergens.menuItemId))
      .leftJoin(ingredients, eq(menuItems.id, ingredients.menuItemId))
      .leftJoin(dietaryTags, eq(menuItems.id, dietaryTags.menuItemId))
      .where(
        or(
          like(menuItems.name, `%${query}%`),
          like(menuItems.description, `%${query}%`)
        )
      )
      .groupBy(menuItems.id, diningHalls.name);

    const items = await itemsQuery;

    if (filters?.allergenFree || filters?.dietaryTags) {
      return items.filter(item => {
        if (filters.allergenFree) {
          const hasAllergen = filters.allergenFree.some(allergen => 
            item.allergens?.includes(allergen)
          );
          if (hasAllergen) return false;
        }
        
        if (filters.dietaryTags) {
          const hasTag = filters.dietaryTags.every(tag => 
            item.dietaryTags?.includes(tag)
          );
          if (!hasTag) return false;
        }
        
        return true;
      });
    }

    return items;
  }
}

export const storage = new DbStorage();
