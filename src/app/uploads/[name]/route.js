import fs from 'node:fs/promises'
import { NextResponse } from 'next/server'
import { resolveUploadPath, uploadMime } from '@/lib/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_req, { params }) {
    const { name } = await params
    const filePath = resolveUploadPath(String(name || ''))
    if (!filePath) return new NextResponse('Not found', { status: 404 })

    try {
        const data = await fs.readFile(filePath)
        return new NextResponse(new Uint8Array(data), {
            status: 200,
            headers: {
                'Content-Type': uploadMime(filePath),
                'Content-Length': String(data.length),
                'Cache-Control': 'public, max-age=31536000, immutable',
                'X-Content-Type-Options': 'nosniff',
            },
        })
    } catch (e) {
        if (e.code === 'ENOENT') return new NextResponse('Not found', { status: 404 })
        console.error('[uploads] ошибка чтения:', e.message)
        return new NextResponse('Server error', { status: 500 })
    }
}
