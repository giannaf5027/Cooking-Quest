import nodemailer from "nodemailer"

export async function sendEmail(to: string, subject: string, text: string) {
    const apiKey = process.env.RESEND_API_KEY
    const etherealUser = process.env.ETHEREAL_USER
    const etherealPass = process.env.ETHEREAL_PASS

    if (!apiKey && !(etherealUser && etherealPass)) {
        if (process.env.NODE_ENV === "production") {
            console.error(`No RESEND_API_KEY or ETHEREAL_USER set in production, email to ${to} not sent`)
        } else {
            console.log(`No email provider set, email to ${to} not sent:\n${subject}\n${text}`)
        }
        return
    }

    const from = process.env.EMAIL_FROM || "Cooking Quest <onboarding@resend.dev>"

    if (apiKey) {
        try {
            const res = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    from,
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
        return
    }

    const transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 60_000,
        auth: { user: etherealUser, pass: etherealPass },
    })

    try {
        await transporter.sendMail({ from, to, subject, text })
    } catch (error) {
        console.error("Ethereal failed:", error)
    }
}

export function appUrl() {
    const url = process.env.APP_URL
    if (!url && process.env.NODE_ENV === "production") {
        console.error("No APP_URL set in production, email links point to localhost")
    }
    return url || "http://localhost:3000"
}
