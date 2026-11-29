//
// Created by Karson on 11/29/2026.
//

// ratings for one recipe - GET the list, POST your own

import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { checkCard } from "@/lib/session"

const prisma = new PrismaClient()

// everyone can see the ratings
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params
        const ratings = await prisma.recipeRating.findMany({
            where: { recipeId: id },
            orderBy: { createdAt: "desc" },
        })

        // look up the rater names so comments can show who wrote them
        const userIds = ratings.map((r) => r.userId)
        const users = await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true },
        })
        const nameFor = (userId: string) => users.find((u) => u.id === userId)?.name || "Someone"

        const withNames = ratings.map((r) => ({ ...r, name: nameFor(r.userId) }))
        return NextResponse.json(withNames)
    }
    catch (error) {
        console.error("Loading ratings failed:", error)
        return NextResponse.json({ error: "Could not load ratings" }, { status: 500 })
    }
}

// you have to be logged in to rate, and you only get one rating per recipe (re-rating updates it)
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await checkCard()
        if (userId == null) {
            return NextResponse.json({ error: "Please Login and try again" }, { status: 401 })
        }
        const { id } = await params
        const { taste, difficulty, makeAgain, comment } = await req.json()

        // every score has to be a number from 1 to 5
        for (const score of [taste, difficulty, makeAgain]) {
            if (typeof score !== "number" || score < 1 || score > 5) {
                return NextResponse.json({ error: "Ratings must be 1 to 5" }, { status: 400 })
            }
        }

        const rating = await prisma.recipeRating.upsert({
            where: { recipeId_userId: { recipeId: id, userId } },
            update: { taste, difficulty, makeAgain, comment: comment || null },
            create: { recipeId: id, userId, taste, difficulty, makeAgain, comment: comment || null },
        })
        return NextResponse.json(rating, { status: 201 })
    }
    catch (error) {
        console.error("Saving rating failed:", error)
        return NextResponse.json({ error: "Could not save rating" }, { status: 500 })
    }
}
