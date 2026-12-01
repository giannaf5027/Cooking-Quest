"use client"

//
// Created by Purab on 11/30/2026.
//

import { useEffect, useState } from "react"
import { RECIPE_INGREDIENTS } from "@/lib/ingredients"

export async function getNutrition(ingredients: string[]) {
    try {
        const res = await fetch("/api/nutrition", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ingredients }),
        })
        return res.ok ? await res.json() : null
    } catch {
        return null
    }
}

const MACROS = [
    ["calories", "Calories", ""],
    ["protein", "Protein", "g"],
    ["carbs", "Carbs", "g"],
    ["fat", "Fat", "g"],
    ["fiber", "Fiber", "g"],
    ["sugar", "Sugar", "g"],
]

export function RecipeNutrition({ ingredients, servings }: { ingredients: string[]; servings: number }) {
    const [nutrition, setNutrition] = useState<any>(null)
    const [failed, setFailed] = useState(false)
    const [showMath, setShowMath] = useState(false)

    useEffect(() => {
        getNutrition(ingredients).then((data) => (data ? setNutrition(data) : setFailed(true)))
    }, [ingredients])

    return (
        <div className="mb-8">
            <h2 className="mb-3 text-xl font-semibold">Nutrition</h2>
            <div className="grid grid-cols-3 gap-4 md:grid-cols-6">
                {MACROS.map(([key, label, unit]) => (
                    <div key={key} className="p-3 text-center bg-rose-100 dark:bg-rose-900/20 rounded-lg">
                        <p className={`text-lg font-bold text-rose-600 ${nutrition || failed ? "" : "animate-pulse"}`}>
                            {nutrition ? Math.round(nutrition.totals[key] / servings) + unit : "-"}
                        </p>
                        <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                ))}
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
                {failed
                    ? "Couldn't load the nutrition right now, try again in a bit."
                    : `Per serving (${servings} servings), from USDA FoodData Central. `}
                {nutrition && (
                    <button className="underline" onClick={() => setShowMath(!showMath)}>
                        {showMath ? "Hide" : "Show"} how we got this
                    </button>
                )}
            </p>

            {showMath && (
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {nutrition.items.map((item: any, i: number) => (
                        <li key={i}>
                            {item.line}: {item.food ? `${item.calories} cal (${item.grams} g of ${item.food})` : "couldn't find this one"}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export function CalorieTag({ ingredients, servings }: { ingredients: string[]; servings: number }) {
    const [calories, setCalories] = useState<number | null>(null)

    useEffect(() => {
        getNutrition(ingredients).then((data) => data && setCalories(Math.round(data.totals.calories / servings)))
    }, [ingredients, servings])

    if (calories === null) return null
    return (
        <span className="inline-block px-2 py-0.5 mb-2 text-xs font-medium rounded-full text-rose-600 bg-rose-50 dark:bg-rose-900/20 dark:text-rose-300">
            {calories} cal per serving
        </span>
    )
}

// the planner recipes make about 4 servings and each meal counts as one
export function DayMacros({ meals }: { meals: { id: string }[] }) {
    const [totals, setTotals] = useState<Record<string, number> | null>(null)
    const [failed, setFailed] = useState(false)
    const ids = meals.map((meal) => meal.id).filter((id) => RECIPE_INGREDIENTS[id])

    useEffect(() => {
        setTotals(null)
        setFailed(false)
        if (ids.length === 0) return
        Promise.all(ids.map((id) => getNutrition(RECIPE_INGREDIENTS[id]))).then((results) => {
            if (results.some((result) => !result)) return setFailed(true)
            const sum: Record<string, number> = { calories: 0, protein: 0, carbs: 0, fat: 0 }
            for (const result of results) {
                for (const key in sum) sum[key] += result.totals[key] / 4
            }
            setTotals(sum)
        })
    }, [ids.join(",")])

    if (ids.length === 0) return null
    if (failed) return <p className="text-[10px] text-center text-muted-foreground">Couldn't load nutrition</p>
    if (!totals) return <div className="h-14 rounded-md bg-rose-50 dark:bg-rose-900/20 animate-pulse" />

    return (
        <div className="p-1.5 text-center rounded-md bg-rose-50 dark:bg-rose-900/20 text-[10px] leading-tight text-muted-foreground">
            <div className="text-xs font-semibold text-foreground">{Math.round(totals.calories)} cal</div>
            <div>P {Math.round(totals.protein)}g</div>
            <div>C {Math.round(totals.carbs)}g</div>
            <div>F {Math.round(totals.fat)}g</div>
        </div>
    )
}
