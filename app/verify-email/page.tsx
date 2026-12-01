//
// Created by Ethan on 12/1/2026.
//

"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ChefHat, Loader2, CheckCircle, AlertCircle } from "lucide-react"

export default function VerifyEmailPage() {
    // useSearchParams needs a suspense boundary during prerender
    return (
        <Suspense fallback={<div className="container flex items-center justify-center min-h-[calc(100vh-4rem)] py-12" />}>
            <VerifyEmailContent />
        </Suspense>
    )
}

//share one request per token, a strict mode double mount fires the effect twice but the token is only claimed once
const inFlight = new Map<string, Promise<{ verified: boolean, error: string }>>()

//post the token to the api, resolves with whether the account got verified
async function verifyToken(token: string) {
    try {
        const res = await fetch("/api/auth/verify-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
        })
        const data = await res.json()
        if (!res.ok) return { verified: false, error: data.error || "Verification failed" }
        return { verified: true, error: "" }
    } catch {
        return { verified: false, error: "Verification failed" }
    }
}

function VerifyEmailContent() {
    const searchParams = useSearchParams()
    const token = searchParams.get("token")
    const [status, setStatus] = useState<"checking" | "verified" | "failed">("checking")
    const [error, setError] = useState("")

    useEffect(() => {
        // no token means the link is broken, no need to hit the api
        if (!token) {
            setError("This verification link is invalid or has expired.")
            setStatus("failed")
            return
        }

        // verify once on load
        let cancelled = false

        //reuse the request if a double mount already fired it, clear it on failure so a retry can fire again
        const request = inFlight.get(token) ?? (() => {
            const p = verifyToken(token)
            p.then((result) => {
                if (!result.verified) inFlight.delete(token)
            }).catch(() => inFlight.delete(token))
            inFlight.set(token, p)
            return p
        })()

        request.then((result) => {
            if (cancelled) return
            if (result.verified) {
                setStatus("verified")
            } else {
                setError(result.error || "This verification link is invalid or has expired.")
                setStatus("failed")
            }
        })

        return () => {
            cancelled = true
        }
    }, [token])

    return (
        <div className="container flex items-center justify-center min-h-[calc(100vh-4rem)] py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <div className="flex justify-center mb-4">
                        {status === "checking" ? (
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                        ) : status === "verified" ? (
                            <CheckCircle className="h-12 w-12 text-green-500" />
                        ) : (
                            <AlertCircle className="h-12 w-12 text-destructive" />
                        )}
                    </div>
                    <CardTitle className="text-2xl font-bold text-center">
                        {status === "checking"
                            ? "Checking your email..."
                            : status === "verified"
                              ? "Email verified"
                              : "Could not verify"}
                    </CardTitle>
                    <CardDescription className="text-center">
                        {status === "checking"
                            ? "Hang tight, this should only take a second."
                            : status === "verified"
                              ? "Your email is verified, you can log in now."
                              : error || "This verification link is invalid or has expired."}
                    </CardDescription>
                </CardHeader>

                {status !== "checking" && (
                    <CardFooter className="flex flex-col space-y-4">
                        {status === "verified" ? (
                            <Button asChild className="w-full">
                                <Link href="/login">
                                    <ChefHat className="mr-2 h-4 w-4" /> Go to login
                                </Link>
                            </Button>
                        ) : (
                            <Button asChild variant="default" className="w-full">
                                <Link href="/login">Go to login</Link>
                            </Button>
                        )}
                        <Button asChild variant="ghost" className="w-full">
                            <Link href="/login">Back to login</Link>
                        </Button>
                    </CardFooter>
                )}
            </Card>
        </div>
    )
}
