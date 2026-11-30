//
// Created by Ethan on 10/08/2026.
//

import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

// placeholder picture for every recipe for now (Karson, 11/27/2026)
const PH = "/placeholder.svg"

// the starter recipes. its all pretty samey on purpose - a few steps each, reusing the
// same little minigames (chop, stir, flip, pour) plus some plain steps with gameType "none".
const RECIPES = [
    {
        id: "1", title: "Spaghetti with Meatballs", requiredLevel: 1, xpReward: 20,
        description: "Classic pasta and meatballs in a simple tomato sauce.",
        difficulty: "Medium", cookTime: "30 min", servings: 4, spiceLevel: 2, tags: ["Italian", "Pasta"],
        ingredients: ["1 lb ground beef", "1 lb spaghetti", "2 cans crushed tomatoes", "1 onion"],
        steps: [
            { title: "Chop the onion", description: "Finely chop the onion.", gameType: "chop", timer: null },
            { title: "Brown the meatballs", description: "Cook the meatballs until browned.", gameType: "flip", timer: 600 },
            { title: "Make the sauce", description: "Pour in the tomatoes and simmer.", gameType: "pour", timer: 300 },
            { title: "Boil the pasta", description: "Cook spaghetti until al dente.", gameType: "none", timer: 600 },
            { title: "Serve", description: "Plate it up and enjoy.", gameType: "none", timer: null },
        ],
    },
    {
        id: "2", title: "Veggie Stir Fry", requiredLevel: 1, xpReward: 20,
        description: "A quick pan of mixed vegetables in a savory sauce.",
        difficulty: "Easy", cookTime: "20 min", servings: 2, spiceLevel: 2, tags: ["Asian", "Vegetarian"],
        ingredients: ["2 cups mixed vegetables", "2 tbsp soy sauce", "1 clove garlic", "1 cup rice"],
        steps: [
            { title: "Chop the veggies", description: "Chop all the vegetables.", gameType: "chop", timer: null },
            { title: "Stir fry", description: "Stir the veggies in a hot pan.", gameType: "stir", timer: 300 },
            { title: "Add the sauce", description: "Pour in the soy sauce.", gameType: "pour", timer: null },
            { title: "Serve over rice", description: "Spoon it over the rice.", gameType: "none", timer: null },
        ],
    },
    {
        id: "3", title: "Grilled Cheese", requiredLevel: 1, xpReward: 15,
        description: "Crispy golden bread with melty cheese inside.",
        difficulty: "Easy", cookTime: "10 min", servings: 1, spiceLevel: 0, tags: ["American", "Snack"],
        ingredients: ["2 slices bread", "2 slices cheese", "1 tbsp butter"],
        steps: [
            { title: "Butter the bread", description: "Spread butter on the bread.", gameType: "none", timer: null },
            { title: "Grill it", description: "Cook until golden, then flip.", gameType: "flip", timer: 180 },
            { title: "Serve", description: "Cut in half and eat.", gameType: "none", timer: null },
        ],
    },
    {
        id: "4", title: "Chicken Tacos", requiredLevel: 2, xpReward: 25,
        description: "Seasoned chicken in warm tortillas with toppings.",
        difficulty: "Medium", cookTime: "25 min", servings: 3, spiceLevel: 3, tags: ["Mexican", "Meat"],
        ingredients: ["2 chicken breasts", "6 tortillas", "1 onion", "1 lime"],
        steps: [
            { title: "Chop the onion", description: "Dice the onion small.", gameType: "chop", timer: null },
            { title: "Cook the chicken", description: "Fry the chicken until done.", gameType: "flip", timer: 480 },
            { title: "Warm the tortillas", description: "Heat the tortillas in a pan.", gameType: "none", timer: 120 },
            { title: "Assemble", description: "Fill the tortillas and squeeze lime.", gameType: "none", timer: null },
        ],
    },
    {
        id: "5", title: "Tomato Soup", requiredLevel: 2, xpReward: 20,
        description: "Smooth, warm tomato soup for a cozy day.",
        difficulty: "Easy", cookTime: "25 min", servings: 4, spiceLevel: 1, tags: ["Soup", "Vegetarian"],
        ingredients: ["2 cans tomatoes", "1 onion", "1 cup cream", "1 clove garlic"],
        steps: [
            { title: "Chop the onion", description: "Chop the onion and garlic.", gameType: "chop", timer: null },
            { title: "Simmer", description: "Pour in the tomatoes and simmer.", gameType: "pour", timer: 600 },
            { title: "Stir in cream", description: "Stir the cream through.", gameType: "stir", timer: null },
            { title: "Serve", description: "Ladle into bowls.", gameType: "none", timer: null },
        ],
    },
    {
        id: "6", title: "Pancakes", requiredLevel: 2, xpReward: 20,
        description: "Fluffy stack of pancakes for breakfast.",
        difficulty: "Easy", cookTime: "20 min", servings: 2, spiceLevel: 0, tags: ["Breakfast", "American"],
        ingredients: ["1 cup flour", "1 cup milk", "1 egg", "2 tbsp sugar"],
        steps: [
            { title: "Mix the batter", description: "Stir everything into a batter.", gameType: "stir", timer: null },
            { title: "Cook the pancakes", description: "Flip them when bubbly.", gameType: "flip", timer: 300 },
            { title: "Serve", description: "Stack them and add syrup.", gameType: "none", timer: null },
        ],
    },
    {
        id: "7", title: "Fried Rice", requiredLevel: 3, xpReward: 25,
        description: "Leftover rice fried up with egg and veggies.",
        difficulty: "Medium", cookTime: "20 min", servings: 3, spiceLevel: 2, tags: ["Asian", "Rice"],
        ingredients: ["3 cups cooked rice", "2 eggs", "1 cup peas and carrots", "2 tbsp soy sauce"],
        steps: [
            { title: "Chop the veggies", description: "Chop the vegetables.", gameType: "chop", timer: null },
            { title: "Scramble the eggs", description: "Stir the eggs in the pan.", gameType: "stir", timer: 120 },
            { title: "Fry the rice", description: "Stir the rice through.", gameType: "stir", timer: 300 },
            { title: "Add the sauce", description: "Pour the soy sauce over.", gameType: "pour", timer: null },
        ],
    },
    {
        id: "8", title: "Beef Burger", requiredLevel: 3, xpReward: 30,
        description: "Juicy beef patty on a soft bun with the works.",
        difficulty: "Medium", cookTime: "20 min", servings: 2, spiceLevel: 1, tags: ["American", "Meat"],
        ingredients: ["1 lb ground beef", "2 buns", "2 slices cheese", "1 tomato"],
        steps: [
            { title: "Slice the tomato", description: "Slice the tomato and bun.", gameType: "chop", timer: null },
            { title: "Cook the patties", description: "Fry the patties, flipping once.", gameType: "flip", timer: 480 },
            { title: "Build the burger", description: "Stack it all on the bun.", gameType: "none", timer: null },
        ],
    },
    {
        id: "9", title: "Caesar Salad", requiredLevel: 3, xpReward: 20,
        description: "Crisp lettuce with croutons and creamy dressing.",
        difficulty: "Easy", cookTime: "15 min", servings: 2, spiceLevel: 0, tags: ["Salad", "Vegetarian"],
        ingredients: ["1 head lettuce", "1 cup croutons", "1/2 cup dressing", "1/4 cup parmesan"],
        steps: [
            { title: "Chop the lettuce", description: "Chop the lettuce into pieces.", gameType: "chop", timer: null },
            { title: "Add the dressing", description: "Pour the dressing over.", gameType: "pour", timer: null },
            { title: "Toss", description: "Stir it all together.", gameType: "stir", timer: null },
        ],
    },
    {
        id: "10", title: "Chicken Curry", requiredLevel: 4, xpReward: 30,
        description: "Warm, spiced chicken curry served with rice.",
        difficulty: "Hard", cookTime: "40 min", servings: 4, spiceLevel: 4, tags: ["Indian", "Meat"],
        ingredients: ["2 chicken breasts", "1 can coconut milk", "2 tbsp curry paste", "1 onion"],
        steps: [
            { title: "Chop the onion", description: "Chop the onion.", gameType: "chop", timer: null },
            { title: "Brown the chicken", description: "Cook the chicken pieces.", gameType: "flip", timer: 480 },
            { title: "Add coconut milk", description: "Pour in the coconut milk.", gameType: "pour", timer: null },
            { title: "Simmer", description: "Stir and simmer the curry.", gameType: "stir", timer: 900 },
        ],
    },
    {
        id: "11", title: "Mac and Cheese", requiredLevel: 4, xpReward: 25,
        description: "Creamy cheesy pasta that everyone loves.",
        difficulty: "Medium", cookTime: "25 min", servings: 4, spiceLevel: 0, tags: ["American", "Pasta"],
        ingredients: ["1 lb macaroni", "2 cups cheese", "2 cups milk", "2 tbsp butter"],
        steps: [
            { title: "Boil the pasta", description: "Cook the macaroni.", gameType: "none", timer: 600 },
            { title: "Make the sauce", description: "Pour in the milk and stir.", gameType: "pour", timer: null },
            { title: "Stir in cheese", description: "Stir the cheese until melted.", gameType: "stir", timer: 180 },
            { title: "Serve", description: "Mix the pasta through.", gameType: "none", timer: null },
        ],
    },
    {
        id: "12", title: "Chocolate Mug Cake", requiredLevel: 5, xpReward: 30,
        description: "A quick single-serving cake made in a mug.",
        difficulty: "Easy", cookTime: "10 min", servings: 1, spiceLevel: 0, tags: ["Dessert", "Quick"],
        ingredients: ["4 tbsp flour", "4 tbsp sugar", "2 tbsp cocoa", "3 tbsp milk"],
        steps: [
            { title: "Mix the batter", description: "Stir everything in the mug.", gameType: "stir", timer: null },
            { title: "Microwave", description: "Cook it in the microwave.", gameType: "none", timer: 90 },
            { title: "Serve", description: "Let it cool a bit and enjoy.", gameType: "none", timer: null },
        ],
    },
]

async function main() {
    // creates the admin user so the demo can log in
    const hashedAdmin = await bcrypt.hash("cook123", 10)

    await prisma.user.upsert({
        where: { email: "admin@cookmama.com" },
        update: { isAdmin: true },
        create: { name: "Admin", email: "admin@cookmama.com", password: hashedAdmin, isAdmin: true },
    })

    // add all the recipes. upsert so running the seed again just updates them instead of erroring
    for (const r of RECIPES) {
        const { id, ...rest } = r
        await prisma.recipe.upsert({
            where: { id },
            update: { ...rest, image: PH },
            create: { id, ...rest, image: PH },
        })
    }

    console.log(`Seed complete: admin@cookmama.com / cook123, ${RECIPES.length} recipes`)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
