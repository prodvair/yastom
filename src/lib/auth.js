import crypto from 'node:crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE = 'yar_admin_session'
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 дней

function sessionSecret() {
    return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || 'yar-dev-insecure-secret'
}

function digest(value) {
    return crypto.createHash('sha256').update(String(value)).digest()
}

function sign(payload) {
    return crypto.createHmac('sha256', sessionSecret()).update(payload).digest('base64url')
}

export function isAdminConfigured() {
    return Boolean(process.env.ADMIN_PASSWORD)
}

export function checkPassword(input) {
    const expected = process.env.ADMIN_PASSWORD
    if (!expected) return false
    try {
        return crypto.timingSafeEqual(digest(input ?? ''), digest(expected))
    } catch {
        return false
    }
}

export function createSessionToken() {
    const expires = Date.now() + ADMIN_COOKIE_MAX_AGE * 1000
    const payload = String(expires)
    return `${payload}.${sign(payload)}`
}

export function verifySessionToken(token) {
    if (!token || typeof token !== 'string') return false
    const [payload, signature] = token.split('.')
    if (!payload || !signature) return false
    const expected = sign(payload)
    let valid = false
    try {
        valid = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    } catch {
        valid = false
    }
    if (!valid) return false
    const expires = Number(payload)
    return Number.isFinite(expires) && Date.now() < expires
}

export function sessionCookieOptions() {
    return {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: ADMIN_COOKIE_MAX_AGE,
    }
}

export async function isAuthenticated() {
    const store = await cookies()
    return verifySessionToken(store.get(ADMIN_COOKIE)?.value)
}

// Простой лимитер попыток входа (на процесс).
const attempts = (globalThis.__yarLoginAttempts ||= new Map())
const WINDOW_MS = 10 * 60 * 1000
const MAX_ATTEMPTS = 8

export function checkLoginRateLimit(ip) {
    const now = Date.now()
    const key = ip || 'unknown'
    const prev = attempts.get(key)
    if (prev && now - prev.first < WINDOW_MS) {
        if (prev.count >= MAX_ATTEMPTS) return false
        prev.count += 1
    } else {
        attempts.set(key, { first: now, count: 1 })
    }
    if (attempts.size > 5000) {
        for (const [k, v] of attempts) if (now - v.first > WINDOW_MS) attempts.delete(k)
    }
    return true
}
