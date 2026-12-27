import path from 'node:path'
import { NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { ALLOWED_UPLOAD_EXT, saveUpload } from '@/lib/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_SIZE = 15 * 1024 * 1024 // 15 МБ

export async function POST(req) {
    if (!(await isAuthenticated())) {
        return NextResponse.json({ ok: false, error: 'Требуется вход' }, { status: 401 })
    }

    let form
    try {
        form = await req.formData()
    } catch {
        return NextResponse.json({ ok: false, error: 'Некорректный запрос' }, { status: 400 })
    }

    const file = form.get('file')
    if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
        return NextResponse.json({ ok: false, error: 'Файл не выбран' }, { status: 400 })
    }

    if (file.size > MAX_SIZE) {
        return NextResponse.json({ ok: false, error: 'Файл больше 15 МБ' }, { status: 413 })
    }

    const ext = path.extname(String(file.name || '')).toLowerCase()
    if (!ALLOWED_UPLOAD_EXT.has(ext)) {
        return NextResponse.json(
            {
                ok: false,
                error: 'Недопустимый формат файла. Можно: jpg, png, webp, gif, pdf, xlsx, xls, doc, docx',
            },
            { status: 400 }
        )
    }

    try {
        const buffer = Buffer.from(await file.arrayBuffer())
        const name = await saveUpload({ originalName: file.name, buffer })
        return NextResponse.json({ ok: true, url: `/uploads/${name}`, name })
    } catch (e) {
        console.error('[admin] ошибка загрузки файла:', e)
        return NextResponse.json({ ok: false, error: 'Не удалось загрузить файл' }, { status: 500 })
    }
}
