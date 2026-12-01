//
// Created by Ethan on 10/09/2026.
//

import { NextResponse } from "next/server"
import { PrismaClient, Prisma } from "@prisma/client"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { makeCard } from "@/lib/session"
import { sendEmail, appUrl } from "@/lib/email"

const prisma = new PrismaClient()

// signup route
export async function POST(req: Request) {
    try {
        const { name, email, password } = await req.json()

        // check fields
        if (!name || !email || !password) {
            return NextResponse.json({ error: "Missing fields" }, { status: 400 })
        }
        // longer passwords get cut at 72 bytes
        if (typeof password !== "string" || Buffer.byteLength(password, "utf8") > 72) {
            return NextResponse.json({ error: "Password must be a string of 72 bytes or less" }, { status: 400 })
        }

        // makes sure the email isnt in use already
        const existing = await prisma.user.findUnique({ where: { email } })

        if (existing) {
            return NextResponse.json({ error: "Email already in use" }, { status: 409 })
        }

        // hash the password then create the user, new accounts start unverified
        const hashedPassword = await bcrypt.hash(password, 10)

        // verification link expires in 24 hours
        const token = crypto.randomBytes(32).toString("hex")
        const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000)

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                emailVerified: false,
                verificationToken: token,
                verificationTokenExpiry: expiry,
            },
        })

        // send the verification email, falls back to logging the link if resend isn't set up
        await sendEmail(
            email,
            "Verify your email",
            `Click to verify your Cooking Quest account: ${appUrl()}/verify-email?token=${token}`,
        )

        // once email is wired this should only happen after verification, the login shouldn't accept unverified emails
        await makeCard(user.id)

        return NextResponse.json(
            {
                id: user.id,
                name: user.name,
                email: user.email,
                xp: user.xp,
                level: user.level,
                isAdmin: user.isAdmin,
                mascot: user.mascot,
            },
            { status: 201 },
        )
    }
    catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return NextResponse.json({ error: "Email already in use" }, { status: 409 })
        }
        console.error("Signup failed:", error)
        return NextResponse.json({ error: "Signup failed" }, { status: 500 })
    }
}
