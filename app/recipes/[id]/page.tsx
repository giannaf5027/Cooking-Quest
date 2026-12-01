"use client"

const PH = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f3f4f6'/%3E%3Ccircle cx='50' cy='42' r='22' fill='%23d1d5db'/%3E%3Cpath d='M22 88c0-16 12-28 28-28s28 12 28 28' fill='%23d1d5db'/%3E%3C/svg%3E"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Flame, Clock, ChefHat, ArrowLeft, Heart, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { RecipeStepGame } from "@/components/recipe-step-game"
import { RecipeRatings } from "@/components/recipe-ratings"
import { RecipeNutrition } from "@/components/nutrition"
import { RecipeVideo, StepVideo } from "@/components/recipe-video"
import { CookingTimer, TimerDock, useCookingTimers } from "@/components/cooking-timer"
import { addCook } from "@/lib/cook-log"

export default function RecipeDetailPage() {
  const params = useParams()
  const { user, toggleFavorite, isFavorite, addXp } = useAuth()
  const [recipe, setRecipe] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [cooked, setCooked] = useState(false)
  const timers = useCookingTimers()

  // grab the recipe from the api instead of the old mock list
  useEffect(() => {
    const load = async () => {
      const res = await fetch(`/api/recipes/${params.id}`)
      if (res.ok) {
        setRecipe(await res.json())
      }
      setLoading(false)
    }
    load()
  }, [params.id])

  if (loading) {
    return <div className="container py-8 text-muted-foreground">Loading...</div>
  }
  if (!recipe) {
    return (
      <div className="container py-8 text-center">
        <p className="mb-4 text-muted-foreground">Recipe not found.</p>
        <Button asChild>
          <Link href="/recipes">Back to Recipes</Link>
        </Button>
      </div>
    )
  }

  const steps = recipe.steps as any[]
  const currentStepData = steps[currentStep]
  const liked = user ? isFavorite(recipe.id) : false

  // mark a step done. when every step is done, give the xp once
  const handleStepComplete = (stepIndex: number) => {
    if (completedSteps.includes(stepIndex)) return
    const done = [...completedSteps, stepIndex]
    setCompletedSteps(done)
    if (done.length === steps.length) {
      addXp(recipe.xpReward)
    }
  }

  // saves it to the recently cooked list on the dashboard
  const logCook = () => {
    if (!user) return
    addCook({ userId: user.id, id: recipe.id, name: recipe.title, date: new Date().toISOString() })
    setCooked(true)
  }

  return (
    <div className="container px-4 py-8 mx-auto max-w-5xl">
      <div className="mb-4">
        <Button asChild variant="ghost" className="gap-1 pl-0">
          <Link href="/recipes">
            <ArrowLeft className="w-4 h-4" />
            Back to Recipes
          </Link>
        </Button>
      </div>

      {/* header */}
      <div className="grid gap-6 mb-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg">
          <img src={PH} alt={recipe.title} className="object-cover w-full h-full" />
        </div>

        <div className="flex flex-col">
          <h1 className="mb-2 text-3xl font-bold">{recipe.title}</h1>

          <div className="flex flex-wrap gap-2 mb-4">
            <Badge className="bg-rose-500">{recipe.difficulty}</Badge>
            {recipe.tags.map((tag: string, index: number) => (
              <Badge key={index} variant="outline">{tag}</Badge>
            ))}
          </div>

          <p className="mb-4 text-muted-foreground">{recipe.description}</p>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-rose-500" />
              <div>
                <p className="text-sm font-medium">Time</p>
                <p className="text-sm text-muted-foreground">{recipe.cookTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-rose-500" />
              <div>
                <p className="text-sm font-medium">Servings</p>
                <p className="text-sm text-muted-foreground">{recipe.servings}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Flame
                    key={i}
                    className={`h-4 w-4 ${i < recipe.spiceLevel ? "text-red-500 fill-red-500" : "text-gray-300 dark:text-gray-600"}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">Finish every step to earn {recipe.xpReward} XP.</p>

          {user && (
            <div className="mt-4">
              <Button
                variant="ghost"
                size="icon"
                className={liked ? "text-rose-500" : ""}
                onClick={() => toggleFavorite(recipe.id)}
              >
                <Heart className={`w-5 h-5 ${liked ? "fill-current" : ""}`} />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* ingredients */}
      <div className="mb-8">
        <h2 className="mb-3 text-xl font-semibold">Ingredients</h2>
        <ul className="space-y-2">
          {recipe.ingredients.map((ingredient: string, index: number) => (
            <li key={index} className="flex items-center gap-2">
              <div className="w-4 h-4 border border-rose-200 dark:border-rose-800 rounded-full" />
              <span className="text-muted-foreground">{ingredient}</span>
            </li>
          ))}
        </ul>
      </div>

      <RecipeNutrition ingredients={recipe.ingredients} servings={recipe.servings} />
      <RecipeVideo title={recipe.title} />

      {/* cooking steps */}
      <div id="cooking-steps" className="scroll-mt-20">
        <h2 className="mb-1 text-xl font-semibold">Cooking Steps</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          {completedSteps.length} of {steps.length} steps done
        </p>

        <div className="grid gap-6 md:grid-cols-2">
          {/* list of steps */}
          <div className="space-y-2">
            {steps.map((step, index) => (
              <div
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`p-3 rounded-lg cursor-pointer ${
                  currentStep === index
                    ? "bg-rose-100 dark:bg-rose-900/20"
                    : completedSteps.includes(index)
                      ? "bg-green-50 dark:bg-green-900/20"
                      : "bg-muted/50 hover:bg-muted"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex items-center justify-center w-6 h-6 mt-0.5 rounded-full shrink-0 ${
                      completedSteps.includes(index) ? "bg-green-500 text-white" : "bg-muted-foreground/20"
                    }`}
                  >
                    {completedSteps.includes(index) ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                  </div>
                  <p className="font-medium">{step.title}</p>
                </div>
              </div>
            ))}
          </div>

          {/* current step */}
          <div className="space-y-4">
            <h3 className="text-xl font-medium">{currentStepData.title}</h3>
            <p className="text-muted-foreground">{currentStepData.description}</p>

            {/* the little minigame for this step (nothing shows for plain steps) */}
            {!completedSteps.includes(currentStep) && (
              <RecipeStepGame
                gameType={currentStepData.gameType}
                onDone={() => handleStepComplete(currentStep)}
              />
            )}

            {/* timer */}
            {currentStepData.timer && (
              <CookingTimer timers={timers} step={currentStep} seconds={currentStepData.timer} />
            )}

            <StepVideo step={currentStepData} />

            {/* buttons */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              >
                Previous
              </Button>

              {completedSteps.includes(currentStep) ? (
                <Button
                  className="bg-rose-500 hover:bg-rose-600"
                  disabled={currentStep === steps.length - 1}
                  onClick={() => setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1))}
                >
                  Next Step
                </Button>
              ) : (
                // plain steps (gameType "none") get a button since they have no minigame
                <Button variant="outline" onClick={() => handleStepComplete(currentStep)}>
                  Mark Done
                </Button>
              )}
            </div>

            {completedSteps.length === steps.length && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
                <p className="font-medium text-green-700 dark:text-green-300">
                  Recipe complete! {user ? `+${recipe.xpReward} XP` : "Sign in to earn XP"}
                </p>
                {user && !cooked && (
                  <Button className="mt-3 bg-green-600 hover:bg-green-700" onClick={logCook}>
                    I cooked it for real!
                  </Button>
                )}
                {cooked && (
                  <p className="mt-2 text-sm text-green-700 dark:text-green-300">
                    Saved to your <Link href="/dashboard" className="underline">dashboard</Link>!
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <RecipeRatings recipeId={recipe.id} />

      <TimerDock
        timers={timers}
        steps={steps}
        hide={currentStep}
        onShow={(step) => {
          setCurrentStep(step)
          document.getElementById("cooking-steps")?.scrollIntoView({ behavior: "smooth" })
        }}
      />
    </div>
  )
}
