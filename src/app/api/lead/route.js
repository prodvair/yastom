import { NextResponse } from 'next/server'
import { validateLead } from '@/lib/validate'
import { addLead } from '@/lib/storage'
import { getSettings } from '@/lib/settings'
import { sendLeadNotifications } from '@/lib/notify'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Простой in-memory лимитер: не больше 5 заявок за 10 минут с одного IP.
const buckets = (globalThis.__yarLeadLimiter ||= new Map())
const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 5

function getIp(req) {
    const forwarded = req.headers.get('x-forwarded-for')
    if (forwarded) return forwarded.split(',')[0].trim()
    return req.headers.get('x-real-ip') || 'unknown'
}

function allowed(ip) {
    const now = Date.now()
    const prev = buckets.get(ip)
    if (!prev || now - prev.first > WINDOW_MS) {
        buckets.set(ip, { first: now, count: 1 })
        return true
    }
    if (prev.count >= MAX_REQUESTS) return false
    prev.count += 1
    return true
}

function withCors(res) {
    if (process.env.CORS_ORIGIN) {
        res.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGIN)
        res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
        res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
    }
    return res
}

export function OPTIONS() {
    return withCors(new NextResponse(null, { status: 204 }))
}

export async function POST(req) {
    let body = {}
    try {
        body = await req.json()
    } catch {
        return withCors(NextResponse.json({ ok: false, error: 'Некорректный запрос' }, { status: 400 }))
    }

    if (body?.website) return withCors(NextResponse.json({ ok: true })) // honeypot: бот

    if (!allowed(getIp(req))) {
        return withCors(
            NextResponse.json(
                { ok: false, error: 'Слишком много заявок. Попробуйте позже или позвоните нам.' },
                { status: 429 }
            )
        )
    }

    const { value, error } = validateLead(body)
    if (error) return withCors(NextResponse.json({ ok: false, error }, { status: 400 }))

    let saved
    try {
        saved = await addLead(value)
    } catch (e) {
        console.error('[leads] ошибка сохранения:', e.message)
        return withCors(
            NextResponse.json(
                { ok: false, error: 'Не удалось отправить заявку. Позвоните нам.' },
                { status: 500 }
            )
        )
    }

    // Заявка уже сохранена в админке — ошибки уведомлений не влияют на ответ.
    try {
        const settings = await getSettings()
        const results = await sendLeadNotifications(value, settings)
        for (const result of results) {
            if (result.status === 'error') {
                console.error(`[notify] ${result.channel}: ${result.message}`)
            }
        }
        if (!results.some((r) => r.status === 'sent' || r.status === 'error')) {
            console.warn('[notify] уведомления не отправлены: ни один канал не настроен или все выключены')
        }
    } catch (e) {
        console.error('[notify] ошибка отправки уведомлений:', e.message)
    }

    return withCors(NextResponse.json({ ok: true, id: saved.id }))
}
