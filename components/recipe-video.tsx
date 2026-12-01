//
// Created by Purab on 11/30/2026.
//

// youtube video ids, picked by a word in the recipe title
const RECIPE_VIDEOS: Record<string, string> = {
    spaghetti: "jQMoMwPz3Uc",
    "stir fry": "NzIjis9PbiA",
    "grilled cheese": "aOJRJh1xU20",
    taco: "aNxe7IMXDek",
    "tomato soup": "aSpvQd-TE40",
    pancake: "vkcHmpKxFwg",
    "fried rice": "GIA3_3NqSIo",
    burger: "g6ZupQIaKsA",
    caesar: "iA7vjDuL1FY",
    curry: "TArxJGbKo8g",
    "mac and cheese": "yWaYdGQqxQU",
    "mug cake": "IP1Kohy5WSQ",
}

// short how-to clips for steps, picked by the step's game type or a word in its title
const STEP_VIDEOS: Record<string, string> = {
    chop: "fs8cQ_tjsF8",
    flip: "SH1VmUBUFVs",
    "stir fry": "kObfYtwoyeM",
    "fry the rice": "kObfYtwoyeM",
    "make the sauce": "TaJKIBgYjCQ",
    simmer: "TaJKIBgYjCQ",
    pasta: "8R4VevluJeY",
}

function findVideo(videos: Record<string, string>, text: string) {
    const word = Object.keys(videos).find((word) => text.toLowerCase().includes(word))
    return word ? videos[word] : null
}

function YouTube({ id }: { id: string }) {
    return (
        <div className="aspect-video overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-900">
            <iframe
                src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
                title="Cooking video"
                loading="lazy"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
            />
        </div>
    )
}

export function RecipeVideo({ title }: { title: string }) {
    const id = findVideo(RECIPE_VIDEOS, title)
    if (!id) return null
    return (
        <div className="max-w-2xl mb-8">
            <h2 className="mb-3 text-xl font-semibold">Video Tutorial</h2>
            <YouTube id={id} />
        </div>
    )
}

export function StepVideo({ step }: { step: { title: string; gameType: string } }) {
    const id = findVideo(STEP_VIDEOS, `${step.gameType} ${step.title}`)
    if (!id) return null
    return (
        <div>
            <p className="mb-2 text-sm font-medium">Quick how-to</p>
            <YouTube id={id} />
        </div>
    )
}
