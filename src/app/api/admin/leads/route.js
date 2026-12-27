import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { deleteLead, getLeads, updateLead } from '@/lib/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }
    const leads = await getLeads()
    return NextResponse.json({ ok: true, leads }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function PATCH(req) {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }
    let body = {}
    try {
        body = await req.json()
    } catch {
        body = {}
    }
    if (!body?.id) return NextResponse.json({ ok: false, error: 'Не указана заявка' }, { status: 400 })
    const lead = await updateLead(String(body.id), { status: body.status })
    if (!lead) return NextResponse.json({ ok: false, error: 'Заявка не найдена' }, { status: 404 })
    return NextResponse.json({ ok: true, lead })
}

export async function DELETE(req) {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }
    let id = new URL(req.url).searchParams.get('id')
    if (!id) {
        try {
            const body = await req.json()
            id = body?.id
        } catch {
            id = null
        }
    }
    if (!id) return NextResponse.json({ ok: false, error: 'Не указана заявка' }, { status: 400 })
    const removed = await deleteLead(String(id))
    if (!removed) return NextResponse.json({ ok: false, error: 'Заявка не найдена' }, { status: 404 })
    return NextResponse.json({ ok: true })
}
