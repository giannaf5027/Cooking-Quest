//
// Created by Ethan on 12/1/2026.
//

export async function sendEmail(to: string, subject: string, text: string) {
    const apiKey = process.env.RESEND_API_KEY

    if (!apiKey) {
        if (process.env.NODE_ENV === "production") {
            console.error(`No RESEND_API_KEY set in production, email to ${to} not sent`)
        } else {
            console.log(`No RESEND_API_KEY set, email to ${to} not sent:\n${subject}\n${text}`)
        }
        return
    }

    try {
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: process.env.EMAIL_FROM || "Cooking Quest <onboarding@resend.dev>",
                to,
                subject,
                text,
            }),
            signal: AbortSignal.timeout(10_000),
        })

        if (!res.ok) {
            console.error(`Resend failed (${res.status}):`, await res.text())
        }
    } catch (error) {
        console.error("Resend failed:", error)
    }
}

export function appUrl() {
    const url = process.env.APP_URL
    if (!url && process.env.NODE_ENV === "production") {
        console.error("No APP_URL set in production, email links point to localhost")
    }
    return url || "http://localhost:3000"
}
