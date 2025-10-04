import { db } from "./db";
import { diningHalls, menuItems, allergens, ingredients, dietaryTags, menuSchedule } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  const [oathPizza] = await db
    .insert(diningHalls)
    .values({
      name: "Oath Pizza",
      location: "Student Center, Building A",
    })
    .returning();

  const [studentCafe] = await db
    .insert(diningHalls)
    .values({
      name: "Student Café",
      location: "Main Campus, Building B",
    })
    .returning();

  const pizzaItems = [
    {
      name: "Cheese Pizza",
      description: "Classic cheese pizza with mozzarella",
      diningHallId: oathPizza.id,
    },
    {
      name: "Pepperoni Pizza",
      description: "Pepperoni with mozzarella cheese",
      diningHallId: oathPizza.id,
    },
    {
      name: "The Works",
      description: "Loaded with pepperoni, sausage, peppers, and onions",
      diningHallId: oathPizza.id,
    },
    {
      name: "Build Your Own",
      description: "Customize your pizza with your choice of toppings",
      diningHallId: oathPizza.id,
    },
  ];

  const cafeItems = [
    {
      name: "Garden Salad",
      description: "Fresh mixed greens with seasonal vegetables",
      diningHallId: studentCafe.id,
    },
    {
      name: "Grilled Chicken Sandwich",
      description: "Grilled chicken breast with lettuce and tomato",
      diningHallId: studentCafe.id,
    },
    {
      name: "Veggie Burger",
      description: "Plant-based burger with all the fixings",
      diningHallId: studentCafe.id,
    },
  ];

  for (const item of pizzaItems) {
    const [menuItem] = await db.insert(menuItems).values(item).returning();

    if (item.name === "Cheese Pizza") {
      await db.insert(allergens).values([
        { menuItemId: menuItem.id, allergen: "Dairy" },
        { menuItemId: menuItem.id, allergen: "Gluten" },
      ]);
      await db.insert(ingredients).values([
        { menuItemId: menuItem.id, ingredient: "Pizza Dough" },
        { menuItemId: menuItem.id, ingredient: "Mozzarella Cheese" },
        { menuItemId: menuItem.id, ingredient: "Tomato Sauce" },
      ]);
      await db.insert(dietaryTags).values([
        { menuItemId: menuItem.id, tag: "Vegetarian" },
      ]);
    } else if (item.name === "Pepperoni Pizza") {
      await db.insert(allergens).values([
        { menuItemId: menuItem.id, allergen: "Dairy" },
        { menuItemId: menuItem.id, allergen: "Gluten" },
      ]);
      await db.insert(ingredients).values([
        { menuItemId: menuItem.id, ingredient: "Pizza Dough" },
        { menuItemId: menuItem.id, ingredient: "Mozzarella Cheese" },
        { menuItemId: menuItem.id, ingredient: "Tomato Sauce" },
        { menuItemId: menuItem.id, ingredient: "Pepperoni" },
      ]);
    } else if (item.name === "The Works") {
      await db.insert(allergens).values([
        { menuItemId: menuItem.id, allergen: "Dairy" },
        { menuItemId: menuItem.id, allergen: "Gluten" },
      ]);
      await db.insert(ingredients).values([
        { menuItemId: menuItem.id, ingredient: "Pizza Dough" },
        { menuItemId: menuItem.id, ingredient: "Mozzarella Cheese" },
        { menuItemId: menuItem.id, ingredient: "Tomato Sauce" },
        { menuItemId: menuItem.id, ingredient: "Pepperoni" },
        { menuItemId: menuItem.id, ingredient: "Italian Sausage" },
        { menuItemId: menuItem.id, ingredient: "Bell Peppers" },
        { menuItemId: menuItem.id, ingredient: "Onions" },
      ]);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await db.insert(menuSchedule).values([
      { menuItemId: menuItem.id, date: today, mealType: "Lunch" },
      { menuItemId: menuItem.id, date: today, mealType: "Dinner" },
    ]);
  }

  for (const item of cafeItems) {
    const [menuItem] = await db.insert(menuItems).values(item).returning();

    if (item.name === "Garden Salad") {
      await db.insert(allergens).values([
        { menuItemId: menuItem.id, allergen: "None" },
      ]);
      await db.insert(ingredients).values([
        { menuItemId: menuItem.id, ingredient: "Mixed Greens" },
        { menuItemId: menuItem.id, ingredient: "Tomatoes" },
        { menuItemId: menuItem.id, ingredient: "Cucumbers" },
        { menuItemId: menuItem.id, ingredient: "Carrots" },
      ]);
      await db.insert(dietaryTags).values([
        { menuItemId: menuItem.id, tag: "Vegan" },
        { menuItemId: menuItem.id, tag: "Vegetarian" },
        { menuItemId: menuItem.id, tag: "Gluten-Free" },
      ]);
    } else if (item.name === "Grilled Chicken Sandwich") {
      await db.insert(allergens).values([
        { menuItemId: menuItem.id, allergen: "Gluten" },
      ]);
      await db.insert(ingredients).values([
        { menuItemId: menuItem.id, ingredient: "Chicken Breast" },
        { menuItemId: menuItem.id, ingredient: "Wheat Bun" },
        { menuItemId: menuItem.id, ingredient: "Lettuce" },
        { menuItemId: menuItem.id, ingredient: "Tomato" },
      ]);
    } else if (item.name === "Veggie Burger") {
      await db.insert(allergens).values([
        { menuItemId: menuItem.id, allergen: "Gluten" },
        { menuItemId: menuItem.id, allergen: "Soy" },
      ]);
      await db.insert(ingredients).values([
        { menuItemId: menuItem.id, ingredient: "Plant-Based Patty" },
        { menuItemId: menuItem.id, ingredient: "Wheat Bun" },
        { menuItemId: menuItem.id, ingredient: "Lettuce" },
        { menuItemId: menuItem.id, ingredient: "Tomato" },
      ]);
      await db.insert(dietaryTags).values([
        { menuItemId: menuItem.id, tag: "Vegan" },
        { menuItemId: menuItem.id, tag: "Vegetarian" },
      ]);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await db.insert(menuSchedule).values([
      { menuItemId: menuItem.id, date: today, mealType: "Lunch" },
      { menuItemId: menuItem.id, date: today, mealType: "Dinner" },
    ]);
  }

  console.log("Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});
