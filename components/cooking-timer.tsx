"use client"

//
// Created by Purab on 11/30/2026.
//

import { useEffect, useRef, useState } from "react"
import { Clock, Volume2, VolumeX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { useAuth } from "@/lib/auth-context"

// the timer sounds from settings, made with web audio so we don't need sound files
const SOUNDS: Record<string, number[]> = {
    bell: [880, 660, 880],
    alarm: [1000, 1000, 1000, 1000],
    chime: [523, 659, 784, 1047],
    whistle: [1500, 2000],
    ding: [1320],
}

let audio: AudioContext | null = null

export function playSound(name: string) {
    if (!SOUNDS[name]) return
    audio = audio || new AudioContext()
    const ctx = audio
    SOUNDS[name].forEach((freq, i) => {
        const start = ctx.currentTime + i * 0.3
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.3, start)
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.6)
        osc.connect(gain).connect(ctx.destination)
        osc.start(start)
        osc.stop(start + 0.6)
    })
}

function formatTime(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

// all the step timers live in here so they keep going when you switch steps or tabs
export function useCookingTimers() {
    const { user } = useAuth()
    const [timers, setTimers] = useState<Record<number, { end: number | null; left: number }>>({})
    const [now, setNow] = useState(Date.now())
    const [muted, setMuted] = useState(false)
    const [volume, setVolume] = useState(40)
    const music = useRef<HTMLAudioElement | null>(null)
    const running = Object.keys(timers).map(Number).filter((i) => timers[i].end)
    const active = Object.keys(timers).map(Number).filter((i) => timers[i].end || timers[i].left === 0)

    useEffect(() => {
        if (running.length === 0) return
        const tick = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(tick)
    }, [running.length])

    useEffect(() => {
        for (const i of running) {
            const end = timers[i].end
            if (end && end <= now) {
                setTimers((prev) => ({ ...prev, [i]: { end: null, left: 0 } }))
                playSound(user?.settings.timerSound || "bell")
            }
        }
    }, [now])

    useEffect(() => {
        if (!music.current) return
        music.current.volume = muted ? 0 : volume / 100
        if (running.length === 0) music.current.pause()
    }, [running.length, muted, volume])

    useEffect(() => {
        return () => music.current?.pause()
    }, [])

    const timeLeft = (i: number, seconds: number) => {
        const timer = timers[i]
        if (!timer) return seconds
        return timer.end ? Math.max(0, Math.ceil((timer.end - now) / 1000)) : timer.left
    }

    const start = (i: number, seconds: number) => {
        const left = timeLeft(i, seconds) || seconds
        setNow(Date.now())
        setTimers((prev) => ({ ...prev, [i]: { end: Date.now() + left * 1000, left } }))
        // made on the click so the browser lets it play sound later
        audio = audio || new AudioContext()
        if (user?.settings.cookingMusic !== "off") {
            music.current = music.current || new Audio("/music/zen-kitchen.mp3")
            music.current.loop = true
            music.current.volume = muted ? 0 : volume / 100
            music.current.play().catch(() => {})
        }
    }

    const pause = (i: number, seconds: number) => {
        setTimers((prev) => ({ ...prev, [i]: { end: null, left: timeLeft(i, seconds) } }))
    }

    const reset = (i: number) => {
        const copy = { ...timers }
        delete copy[i]
        setTimers(copy)
    }

    return { running, active, timeLeft, start, pause, reset, muted, setMuted, volume, setVolume }
}

type Timers = ReturnType<typeof useCookingTimers>

export function CookingTimer({ timers, step, seconds }: { timers: Timers; step: number; seconds: number }) {
    const left = timers.timeLeft(step, seconds)

    return (
        <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-rose-500" />
                <span className="font-medium">Timer</span>
            </div>
            <p className={`text-3xl font-bold ${left === 0 ? "text-green-600" : "text-rose-600"}`}>
                {left === 0 ? "Time's up!" : formatTime(left)}
            </p>

            <div className="flex gap-2 mt-3">
                {timers.running.includes(step) ? (
                    <Button size="sm" variant="outline" onClick={() => timers.pause(step, seconds)}>
                        Pause
                    </Button>
                ) : (
                    <Button size="sm" className="bg-rose-500 hover:bg-rose-600" onClick={() => timers.start(step, seconds)}>
                        {left === seconds ? "Start timer" : left === 0 ? "Start again" : "Resume"}
                    </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => timers.reset(step)}>
                    Reset
                </Button>
            </div>

            <div className="flex items-center gap-3 mt-4">
                <Button size="icon" variant="ghost" onClick={() => timers.setMuted(!timers.muted)}>
                    {timers.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </Button>
                <Slider value={[timers.volume]} max={100} onValueChange={(value) => timers.setVolume(value[0])} className="w-32" />
                <span className="text-xs text-muted-foreground">Zen music while the timer runs</span>
            </div>
        </div>
    )
}

export function TimerDock({ timers, steps, hide, onShow }: { timers: Timers; steps: any[]; hide: number; onShow: (step: number) => void }) {
    const shown = timers.active.filter((i) => i !== hide)
    if (shown.length === 0) return null

    return (
        <div className="fixed z-50 space-y-2 bottom-4 right-4">
            {shown.map((i) => {
                const left = timers.timeLeft(i, steps[i].timer)
                return (
                    <button
                        key={i}
                        onClick={() => onShow(i)}
                        className="block p-3 text-left border rounded-lg shadow-lg w-52 bg-white dark:bg-neutral-950"
                    >
                        <p className="text-xs truncate text-muted-foreground">{steps[i].title}</p>
                        <p className={`text-xl font-bold ${left === 0 ? "text-green-600" : "text-rose-600"}`}>
                            {left === 0 ? "Time's up!" : formatTime(left)}
                        </p>
                    </button>
                )
            })}
        </div>
    )
}
