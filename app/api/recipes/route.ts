//
// Created by Karson on 11/27/2026.
//

// list of all the recipes

import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
    try {
        // easiest recipes first
        const recipes = await prisma.recipe.findMany({ orderBy: { requiredLevel: "asc" } })
        return NextResponse.json(recipes)
    }
    catch (error) {
        console.error("Loading recipes failed:", error)
        return NextResponse.json({ error: "Could not load recipes" }, { status: 500 })
    }
}
