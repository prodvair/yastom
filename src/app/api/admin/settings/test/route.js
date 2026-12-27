import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { envSettings, getSettings } from '@/lib/settings'
import { normalizeSettings } from '@/lib/channelConfig'
import { testChannel } from '@/lib/notify'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const CHANNELS = ['mail', 'telegram', 'max']

export async function POST(req) {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }

    let body
    try {
        body = await req.json()
    } catch {
        return NextResponse.json({ ok: false, error: 'Некорректный JSON' }, { status: 400 })
    }

    const channel = body?.channel
    if (!CHANNELS.includes(channel)) {
        return NextResponse.json({ ok: false, error: 'Неизвестный канал' }, { status: 400 })
    }

    try {
        const current = await getSettings()
        const draftChannel = {
            ...current[channel],
            ...(body.settings && typeof body.settings === 'object' ? body.settings : {}),
        }
        const draft = normalizeSettings(
            { ...current, [channel]: draftChannel },
            envSettings(process.env)
        )
        const message = await testChannel(channel, draft)
        return NextResponse.json({ ok: true, message })
    } catch (e) {
        return NextResponse.json(
            { ok: false, error: e.message || 'Не удалось отправить тестовое сообщение' },
            { status: 502 }
        )
    }
}
