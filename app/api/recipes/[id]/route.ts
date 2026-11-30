//
// Created by Karson on 11/27/2026.
//

// one recipe looked up by its id

import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// in next 15 the params come in as a promise so we await them
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params
        const recipe = await prisma.recipe.findUnique({ where: { id } })
        if (!recipe) {
            return NextResponse.json({ error: "Recipe not found" }, { status: 404 })
        }
        return NextResponse.json(recipe)
    }
    catch (error) {
        console.error("Loading recipe failed:", error)
        return NextResponse.json({ error: "Could not load recipe" }, { status: 500 })
    }
}
