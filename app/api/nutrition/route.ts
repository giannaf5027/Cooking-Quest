//
// Created by Purab on 11/30/2026.
//
// Calories and macros for a recipe, from the USDA FoodData Central API.
// Put USDA_API_KEY in .env.local (free at https://fdc.nal.usda.gov/api-key-signup). DEMO_KEY runs out fast.
//

import { NextResponse } from "next/server"

const API = "https://api.nal.usda.gov/fdc/v1"
const API_KEY = process.env.USDA_API_KEY || "DEMO_KEY"
const CACHE = { next: { revalidate: 60 * 60 * 24 } }

// usda ids for the usual ingredients, anything else gets searched for.
// first match wins, so "coconut milk" has to be above "milk"
const FOODS: Record<string, number> = {
    "ground beef": 174036,
    breadcrumbs: 174928,
    parmesan: 171247,
    "coconut milk": 170173,
    tomatoes: 170501,
    tomato: 170457,
    "cooked rice": 168878,
    rice: 169756,
    spaghetti: 169736,
    macaroni: 169736,
    pasta: 169736,
    garlic: 169230,
    egg: 171287,
    oregano: 171328,
    salt: 173468,
    "black pepper": 170931,
    "olive oil": 171413,
    onion: 170000,
    sugar: 169655,
    "soy sauce": 174277,
    bread: 174924,
    cheese: 173414,
    butter: 173410,
    chicken: 171477,
    lime: 168155,
    cream: 170859,
    tortilla: 175037,
    flour: 169761,
    milk: 171265,
    lettuce: 169247,
    cocoa: 169593,
    bun: 172796,
}

// grams for one of something, like "1 egg"
const EACH: Record<string, number> = { egg: 50, onion: 110, tomato: 123, chicken: 172, lime: 67, tortilla: 30, bun: 50 }

// grams per unit when usda doesn't list that unit for the food
const UNITS: Record<string, number> = {
    g: 1,
    oz: 28,
    ounce: 28,
    lb: 454,
    pound: 454,
    cup: 240,
    tbsp: 15,
    tablespoon: 15,
    tsp: 5,
    teaspoon: 5,
    clove: 3,
    can: 400,
    slice: 30,
    head: 500,
    package: 450,
}

const NUTRIENTS: Record<string, string> = { "208": "calories", "203": "protein", "205": "carbs", "204": "fat", "291": "fiber", "269": "sugar" }

// "2 cans (14.5 oz each) crushed tomatoes" -> 2, "can", "crushed tomatoes"
function parse(line: string) {
    const words = line.toLowerCase().split(",")[0].replace(/\(.*?\)/g, "").split(" ").filter(Boolean)
    let amount = 0
    // loop so "1 1/2" works too
    while (/^[\d./]+$/.test(words[0])) {
        const [top, bottom] = words.shift()!.split("/")
        amount += Number(top) / Number(bottom || 1)
    }
    let unit = words[0]?.replace(/s$/, "")
    if (UNITS[unit]) words.shift()
    else unit = ""
    return { amount: amount || 1, unit, name: words.join(" ") }
}

export async function POST(req: Request) {
    try {
        const { ingredients } = await req.json()
        if (!Array.isArray(ingredients) || ingredients.length > 40) {
            return NextResponse.json({ error: "Send a list of ingredients" }, { status: 400 })
        }

        const items = []
        for (const line of ingredients) {
            if (/garnish|for serving|to taste/i.test(line)) continue
            const { amount, unit, name } = parse(line)
            const key = Object.keys(FOODS).find((food) => new RegExp(`\\b${food}(s|es)?\\b`).test(name))
            let id = key ? FOODS[key] : undefined
            if (!id) {
                const res = await fetch(
                    `${API}/foods/search?api_key=${API_KEY}&pageSize=1&dataType=Survey%20(FNDDS)&query=${encodeURIComponent(name)}`,
                    CACHE,
                )
                if (res.ok) id = (await res.json()).foods?.[0]?.fdcId
            }
            items.push({ line, amount, unit, key, id })
        }

        let foods: any[] = []
        const ids = [...new Set(items.map((item) => item.id).filter(Boolean))]
        if (ids.length > 0) {
            const res = await fetch(
                `${API}/foods?api_key=${API_KEY}&format=full&nutrients=203,204,205,208,269,291&fdcIds=${ids.join(",")}`,
                CACHE,
            )
            if (!res.ok) {
                return NextResponse.json({ error: "USDA lookups are busy right now, try again in a bit" }, { status: 503 })
            }
            foods = await res.json()
        }

        const totals: Record<string, number> = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0 }
        const breakdown = items.map(({ line, amount, unit, key, id }) => {
            const food = foods.find((f) => f.fdcId === id)
            if (!food) return { line }

            let grams = amount * ((key && EACH[key]) || 100)
            if (unit) {
                // usda knows that a cup of flour weighs way less than a cup of milk
                const portion = food.foodPortions?.find(
                    (p: any) => p.modifier?.startsWith(unit) && !/whipped|melted/.test(p.modifier),
                )
                grams = amount * (portion ? portion.gramWeight / (portion.amount || 1) : UNITS[unit])
            }

            let calories = 0
            for (const n of food.foodNutrients) {
                const macro = NUTRIENTS[n.nutrient?.number]
                if (!macro) continue
                totals[macro] += (n.amount * grams) / 100
                if (macro === "calories") calories = (n.amount * grams) / 100
            }
            return { line, food: food.description, grams: Math.round(grams), calories: Math.round(calories) }
        })

        return NextResponse.json({ totals, items: breakdown })
    }
    catch (error) {
        console.error("Nutrition lookup failed:", error)
        return NextResponse.json({ error: "Could not load nutrition" }, { status: 500 })
    }
}
