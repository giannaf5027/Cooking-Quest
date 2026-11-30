import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { checkCard } from "@/lib/session"


const prisma = new PrismaClient()
// this is the meal xp cooldown, one award per day. batch meal prep also counts as one award
const COOLDOWN_MS = 24 * 60 * 60 * 1000
// save xp and level progress
export async function POST(req: Request) {
    try {
        const id = await checkCard()
        if ( id == null) {
            return NextResponse.json({ error: "Please Login and try again" }, { status: 401 })
        }
        const { xp, level } = await req.json()
        // check fields
        if ( typeof xp !== "number" || typeof level !== "number") {
            return NextResponse.json({ error: "Missing fields" }, { status: 400 })
        }
        
        // look up the user's current saved progress
        const user = await prisma.user.findUnique({ where: { id } })
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }
        // the write itself checks the cooldown, so only one of two saves at once lands
        const claimed = await prisma.user.updateMany({
            where: {
                id,
                xp: { lte: xp },
                level: { lte: level },
                OR: [
                    { lastXpAt: null },
                    { lastXpAt: { lt: new Date(Date.now() - COOLDOWN_MS) } },
                ],
            },
            data: { xp, level, lastXpAt: new Date() },
        })
        if (claimed.count === 0) {
            // the write didn't land, check which rule failed to send the right error
            const fresh = await prisma.user.findUnique({ where: { id } })
            if (fresh && (xp < fresh.xp || level < fresh.level)) {
                return NextResponse.json({ error: "Progress can't go down" }, { status: 409 })
            }
            return NextResponse.json({ error: "Meal xp cooldown active, try again later" }, { status: 429 })
        }
        return NextResponse.json({ xp, level })
    }
    catch (error) {
        console.error("Saving progress failed:", error)
        return NextResponse.json({ error: "Saving progress failed" }, { status: 500 })
    }
}