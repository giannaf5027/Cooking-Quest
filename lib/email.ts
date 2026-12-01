//
// Created by Ethan on 12/1/2026.
//

//send emails through resend, without an api key the email just gets logged so local dev still works
export async function sendEmail(to: string, subject: string, text: string) {
    const apiKey = process.env.RESEND_API_KEY

    if (!apiKey) {
        console.log(`No RESEND_API_KEY set, email to ${to} not sent:\n${subject}\n${text}`)
        return
    }

    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            //resend only allows this sender until a domain gets verified
            from: "Cooking Quest <onboarding@resend.dev>",
            to,
            subject,
            text,
        }),
    })

    if (!res.ok) {
        //the user is already created, a failed email shouldn't fail the request
        console.error(`Resend failed (${res.status}):`, await res.text())
    }
}

//base url for the links in emails, defaults to local dev
export function appUrl() {
    return process.env.APP_URL || "http://localhost:3000"
}
