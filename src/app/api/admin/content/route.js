import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { getContent, saveContent } from '@/lib/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }
    const content = await getContent()
    return NextResponse.json({ ok: true, content }, { headers: { 'Cache-Control': 'no-store' } })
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
        const content = await saveContent(body)
        return NextResponse.json({ ok: true, content })
    } catch (e) {
        console.error('[admin] ошибка сохранения контента:', e)
        return NextResponse.json({ ok: false, error: 'Не удалось сохранить изменения' }, { status: 500 })
    }
}
