import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { checkCard } from "@/lib/session"

const prisma = new PrismaClient()
// save the user's meal plan
export async function PUT(req: Request) {
    try {
        const id = await checkCard()
        if (id == null) {
            return NextResponse.json({ error: "Please Login and try again" }, { status: 401 })
        }
        const { mealPlans } = await req.json()
        if (!Array.isArray(mealPlans)) {
            return NextResponse.json({ error: "Missing fields" }, { status: 400 })
        }
        // dates come in as 2026-11-22 or a full iso timestamp, anything else gets rejected
        const isRealDay = (value: unknown): boolean => {
            if (typeof value !== "string") return false
            const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/) ??
                value.match(/^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
            if (!parts) return false
            const [y, m, d] = [parts[1], parts[2], parts[3]].map(Number)
            const date = new Date(`${parts[1]}-${parts[2]}-${parts[3]}T00:00:00Z`)
            return date.getUTCFullYear() === y && date.getUTCMonth() + 1 === m && date.getUTCDate() === d
        }
        // check the entries before writing because a bad entry can break the grocery list page
        const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"]
        for (const plan of mealPlans) {
            const ok =
                plan &&
                typeof plan === "object" &&
                isRealDay(plan.date) &&
                Array.isArray(plan.meals) &&
                plan.meals.every((meal) => meal &&
                    typeof meal.id === "string" && meal.id.length > 0 &&
                    typeof meal.title === "string" && meal.title.length > 0 &&
                    typeof meal.image === "string" && meal.image.length > 0 &&
                    MEAL_TYPES.includes(meal.mealType))
            if (!ok) {
                return NextResponse.json({ error: "Invalid meal plan" }, { status: 400 })
            }
        }
        const user = await prisma.user.findUnique({ where: { id } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }
        const updated = await prisma.user.update({
            where: { id },
            data: { mealPlans },
        })
        return NextResponse.json({ mealPlans: updated.mealPlans })
    }
    catch (error) {
        console.error("Saving meal plan failed:", error)
        return NextResponse.json({ error: "Failed to save meal plan" }, { status: 500 })
    }
}
