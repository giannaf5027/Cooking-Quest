"use client"

//
// Created by Karson on 11/29/2026.
//

import { useEffect, useState } from "react"
import { Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"

// the three things people rate a recipe on
const ATTRIBUTES = [
    { key: "taste", label: "Taste" },
    { key: "difficulty", label: "Difficulty" },
    { key: "makeAgain", label: "Would Make Again" },
]

// a row of 5 stars. pass onPick to make it clickable, leave it off for a read-only average
function StarRow({ value, onPick }: { value: number; onPick?: (n: number) => void }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" disabled={!onPick} onClick={() => onPick && onPick(n)}>
                    <Star className={`h-5 w-5 ${n <= value ? "fill-amber-400 text-amber-500" : "text-muted-foreground/40"}`} />
                </button>
            ))}
        </div>
    )
}

// average score for one attribute across all the ratings (0 if there are none)
function average(ratings: any[], key: string) {
    if (ratings.length === 0) return 0
    let total = 0
    for (const r of ratings) {
        total += r[key]
    }
    return total / ratings.length
}

export function RecipeRatings({ recipeId }: { recipeId: string }) {
    const { user } = useAuth()
    const [ratings, setRatings] = useState<any[]>([])
    const [taste, setTaste] = useState(0)
    const [difficulty, setDifficulty] = useState(0)
    const [makeAgain, setMakeAgain] = useState(0)
    const [comment, setComment] = useState("")

    // load the ratings for this recipe
    const loadRatings = async () => {
        const res = await fetch(`/api/recipes/${recipeId}/ratings`)
        if (res.ok) {
            setRatings(await res.json())
        }
    }

    useEffect(() => {
        loadRatings()
    }, [recipeId])

    // send my rating then reload the list
    const submitRating = async () => {
        await fetch(`/api/recipes/${recipeId}/ratings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ taste, difficulty, makeAgain, comment }),
        })
        setComment("")
        loadRatings()
    }

    // need all three stars picked before you can submit
    const canSubmit = taste > 0 && difficulty > 0 && makeAgain > 0
    const comments = ratings.filter((r) => r.comment)

    return (
        <div className="mt-8">
            <h2 className="mb-4 text-xl font-semibold">Ratings</h2>

            {/* averages */}
            {ratings.length > 0 ? (
                <div className="mb-6 space-y-2">
                    {ATTRIBUTES.map((a) => (
                        <div key={a.key} className="flex items-center gap-3">
                            <span className="w-36 text-sm text-muted-foreground">{a.label}</span>
                            <StarRow value={Math.round(average(ratings, a.key))} />
                            <span className="text-sm text-muted-foreground">{average(ratings, a.key).toFixed(1)}</span>
                        </div>
                    ))}
                    <p className="text-sm text-muted-foreground">
                        {ratings.length} {ratings.length === 1 ? "rating" : "ratings"}
                    </p>
                </div>
            ) : (
                <p className="mb-6 text-sm text-muted-foreground">No ratings yet.</p>
            )}

            {/* comments */}
            {comments.length > 0 && (
                <div className="mb-6 space-y-3">
                    {comments.map((r) => (
                        <div key={r.id} className="p-3 border rounded-lg">
                            <p className="text-sm font-medium">{r.name}</p>
                            <p className="text-sm text-muted-foreground">{r.comment}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* my rating form */}
            {user ? (
                <div className="p-4 border rounded-lg space-y-3">
                    <h3 className="font-medium">Rate this recipe</h3>

                    <div className="flex items-center gap-3">
                        <span className="w-36 text-sm">Taste</span>
                        <StarRow value={taste} onPick={setTaste} />
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="w-36 text-sm">Difficulty</span>
                        <StarRow value={difficulty} onPick={setDifficulty} />
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="w-36 text-sm">Would Make Again</span>
                        <StarRow value={makeAgain} onPick={setMakeAgain} />
                    </div>

                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Leave a comment (optional)"
                        className="w-full p-2 text-sm border rounded-md bg-background"
                        rows={2}
                    />
                    <Button onClick={submitRating} disabled={!canSubmit} className="bg-rose-500 hover:bg-rose-600">
                        Submit Rating
                    </Button>
                </div>
            ) : (
                <p className="text-sm text-muted-foreground">Sign in to rate this recipe.</p>
            )}
        </div>
    )
}
