import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

const allergensSchema = z.object({
  allergens: z.array(z.string()),
});

const preferencesSchema = z.object({
  preferences: z.array(z.string()),
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/dining-halls", async (req, res) => {
    try {
      const halls = await storage.getDiningHalls();
      res.json(halls);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dining halls" });
    }
  });

  app.get("/api/dining-halls/:id", async (req, res) => {
    try {
      const hall = await storage.getDiningHall(req.params.id);
      if (!hall) {
        return res.status(404).json({ error: "Dining hall not found" });
      }
      res.json(hall);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dining hall" });
    }
  });

  app.get("/api/menu-items", async (req, res) => {
    try {
      const diningHallId = req.query.diningHallId as string | undefined;
      const items = await storage.getMenuItems(diningHallId);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch menu items" });
    }
  });

  app.get("/api/menu-items/:id", async (req, res) => {
    try {
      const item = await storage.getMenuItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch menu item" });
    }
  });

  app.get("/api/menu/today", async (req, res) => {
    try {
      const mealType = req.query.mealType as string | undefined;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const items = await storage.getMenuItemsForDate(today, mealType);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch today's menu" });
    }
  });

  app.get("/api/user/:userId/allergens", async (req, res) => {
    try {
      const allergens = await storage.getUserAllergens(req.params.userId);
      res.json(allergens);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user allergens" });
    }
  });

  app.post("/api/user/:userId/allergens", async (req, res) => {
    try {
      const validated = allergensSchema.parse(req.body);
      await storage.setUserAllergens(req.params.userId, validated.allergens);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request body", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update user allergens" });
    }
  });

  app.get("/api/user/:userId/preferences", async (req, res) => {
    try {
      const preferences = await storage.getUserDietaryPreferences(req.params.userId);
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user preferences" });
    }
  });

  app.post("/api/user/:userId/preferences", async (req, res) => {
    try {
      const validated = preferencesSchema.parse(req.body);
      await storage.setUserDietaryPreferences(req.params.userId, validated.preferences);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request body", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update user preferences" });
    }
  });

  app.get("/api/user/:userId/favorites", async (req, res) => {
    try {
      const favorites = await storage.getUserFavorites(req.params.userId);
      res.json(favorites);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });

  app.post("/api/user/:userId/favorites/:menuItemId", async (req, res) => {
    try {
      await storage.addFavorite(req.params.userId, req.params.menuItemId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to add favorite" });
    }
  });

  app.delete("/api/user/:userId/favorites/:menuItemId", async (req, res) => {
    try {
      await storage.removeFavorite(req.params.userId, req.params.menuItemId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove favorite" });
    }
  });

  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string || "";
      const allergenFree = req.query.allergenFree ? 
        (req.query.allergenFree as string).split(",") : undefined;
      const dietaryTags = req.query.dietaryTags ? 
        (req.query.dietaryTags as string).split(",") : undefined;
      
      const items = await storage.searchMenuItems(query, { allergenFree, dietaryTags });
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to search menu items" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
