"use client"

//
// Created by Karson on 11/27/2026.
//

import { useState } from "react"
import { Button } from "@/components/ui/button"

// the little step minigames. its just the same thing over and over - tap the button a few
// times to "do" the cooking action. each one only changes the word, emoji and how many taps.
const GAMES: any = {
    chop: { emoji: "🔪", word: "Chop", taps: 5 },
    stir: { emoji: "🥄", word: "Stir", taps: 5 },
    flip: { emoji: "🍳", word: "Flip", taps: 4 },
    pour: { emoji: "🫗", word: "Pour", taps: 4 },
}

// shows a tap button for a step. once you tap it enough times the step is done (calls onDone).
// gameType "none" (or anything we dont know) just shows nothing so it stays a plain step.
export function RecipeStepGame({ gameType, onDone }: { gameType: string; onDone: () => void }) {
    const game = GAMES[gameType]
    const [taps, setTaps] = useState(0)

    if (!game) return null

    const done = taps >= game.taps

    const tap = () => {
        const next = taps + 1
        setTaps(next)
        if (next >= game.taps) onDone()
    }

    return (
        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-center space-y-3">
            <p className="font-medium">{game.word} the ingredients!</p>
            <Button type="button" onClick={tap} disabled={done} className="text-2xl">
                {game.emoji}
            </Button>
            <p className="text-sm text-muted-foreground">
                {done ? "Done!" : `${taps} / ${game.taps} - keep tapping`}
            </p>
        </div>
    )
}
