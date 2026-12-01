//
// Created by Ethan on 12/1/2026.
//

//send emails through resend, without an api key the email just gets logged so local dev still works
export async function sendEmail(to: string, subject: string, text: string) {
    const apiKey = process.env.RESEND_API_KEY

    if (!apiKey) {
        //in production the link gets left out of the log so a live token isn't sitting in the logs
        if (process.env.NODE_ENV === "production") {
            console.error(`No RESEND_API_KEY set in production, email to ${to} not sent`)
        } else {
            console.log(`No RESEND_API_KEY set, email to ${to} not sent:\n${subject}\n${text}`)
        }
        return
    }

    try {
        //timeout so a hung request doesn't hold the route open
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                //resend only allows this sender until a domain gets verified, EMAIL_FROM overrides it once a domain is verified
                from: process.env.EMAIL_FROM || "Cooking Quest <onboarding@resend.dev>",
                to,
                subject,
                text,
            }),
            signal: AbortSignal.timeout(10_000),
        })

        if (!res.ok) {
            //the user is already created, a failed email shouldn't fail the request
            console.error(`Resend failed (${res.status}):`, await res.text())
        }
    } catch (error) {
        //network failure or timeout, the user is already created so just log it
        console.error("Resend failed:", error)
    }
}

//base url for the links in emails, defaults to local dev
export function appUrl() {
    const url = process.env.APP_URL
    if (!url && process.env.NODE_ENV === "production") {
        //a missing APP_URL in production means the links point to localhost
        console.error("No APP_URL set in production, email links point to localhost")
    }
    return url || "http://localhost:3000"
}
