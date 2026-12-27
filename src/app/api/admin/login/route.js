import { NextResponse } from 'next/server'
import {
    ADMIN_COOKIE,
    checkLoginRateLimit,
    checkPassword,
    createSessionToken,
    isAdminConfigured,
    sessionCookieOptions,
} from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function getIp(req) {
    const forwarded = req.headers.get('x-forwarded-for')
    if (forwarded) return forwarded.split(',')[0].trim()
    return req.headers.get('x-real-ip') || 'unknown'
}

export async function POST(req) {
    if (!checkLoginRateLimit(getIp(req))) {
        return NextResponse.json(
            { ok: false, error: 'Слишком много попыток входа. Попробуйте через 10 минут.' },
            { status: 429 }
        )
    }

    if (!isAdminConfigured()) {
        return NextResponse.json(
            { ok: false, error: 'Вход в админку не настроен: не задан пароль администратора.' },
            { status: 503 }
        )
    }

    let body = {}
    try {
        body = await req.json()
    } catch {
        body = {}
    }

    if (!checkPassword(body?.password || '')) {
        return NextResponse.json({ ok: false, error: 'Неверный пароль' }, { status: 401 })
    }

    const res = NextResponse.json({ ok: true })
    res.cookies.set(ADMIN_COOKIE, createSessionToken(), sessionCookieOptions())
    return res
}
