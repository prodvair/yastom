import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { envSettings, getSettings, saveSettings } from '@/lib/settings'
import { getReadiness, normalizeSettings } from '@/lib/channelConfig'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }
    const settings = await getSettings()
    return NextResponse.json(
        { ok: true, settings, readiness: getReadiness(settings) },
        { headers: { 'Cache-Control': 'no-store' } }
    )
}

export async function PUT(req) {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }

    let body
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ ok: false, error: 'Некорректный JSON' }, { status: 400 })
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return NextResponse.json({ ok: false, error: 'Некорректные данные' }, { status: 400 })
    }

    try {
        const current = await getSettings()
        // Частичное обновление: незаданные каналы/поля сохраняют текущие значения.
        const merged = normalizeSettings(
            {
                mail: { ...current.mail, ...(body.mail && typeof body.mail === 'object' ? body.mail : {}) },
                telegram: {
                    ...current.telegram,
                    ...(body.telegram && typeof body.telegram === 'object' ? body.telegram : {}),
                },
                max: { ...current.max, ...(body.max && typeof body.max === 'object' ? body.max : {}) },
            },
            envSettings(process.env)
        )
        const settings = await saveSettings(merged)
        return NextResponse.json({ ok: true, settings, readiness: getReadiness(settings) })
    } catch (e) {
        console.error('[admin] ошибка сохранения настроек:', e)
        return NextResponse.json({ ok: false, error: 'Не удалось сохранить настройки' }, { status: 500 })
    }
}
