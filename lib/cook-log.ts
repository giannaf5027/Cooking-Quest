//
// Created by Purab on 11/30/2026.
//

export type Cook = {
    userId: string
    id: string
    name: string
    date: string
}

export function getCooks(userId: string): Cook[] {
    const cooks: Cook[] = JSON.parse(localStorage.getItem("cookmama_cooks") || "[]")
    return cooks.filter((cook) => cook.userId === userId)
}

export function addCook(cook: Cook) {
    const cooks = JSON.parse(localStorage.getItem("cookmama_cooks") || "[]")
    localStorage.setItem("cookmama_cooks", JSON.stringify([cook, ...cooks].slice(0, 200)))
}
