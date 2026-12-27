import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { DEFAULT_CONTENT } from '../data/content.js'

// Хранилище — обычные JSON-файлы и папка загрузок.
// Путь можно переопределить через DATA_DIR (удобно для хостинга и тестов).

export function getDataDir() {
    return process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), 'data')
}

const contentFile = () => path.join(getDataDir(), 'site.json')
const leadsFile = () => path.join(getDataDir(), 'leads.json')
export const getUploadsDir = () => path.join(getDataDir(), 'uploads')

async function writeJson(file, data) {
    await fs.mkdir(path.dirname(file), { recursive: true })
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8')
    await fs.rename(tmp, file)
}

async function readJson(file, fallback) {
    try {
        const raw = await fs.readFile(file, 'utf8')
        return JSON.parse(raw)
    } catch (error) {
        if (error.code === 'ENOENT' || error instanceof SyntaxError) return fallback
        throw error
    }
}

/** Добивает недостающие поля значениями по умолчанию (в т.ч. после обновлений сайта). */
export function mergeContent(defaults, saved) {
    if (Array.isArray(defaults)) return Array.isArray(saved) ? saved : defaults
    if (defaults && typeof defaults === 'object') {
        const out = {}
        for (const key of Object.keys(defaults)) {
            out[key] =
                saved && typeof saved === 'object' && Object.prototype.hasOwnProperty.call(saved, key)
                    ? mergeContent(defaults[key], saved[key])
                    : defaults[key]
        }
        return out
    }
    return saved === undefined ? defaults : saved
}

export function normalizeContent(content) {
    const merged = mergeContent(DEFAULT_CONTENT, content || {})
    merged.gallery.preview = Math.max(1, Number(merged.gallery.preview) || 6)
    merged.clinic.zoom = Number(merged.clinic.zoom) || 16
    const lat = Number(merged.clinic.coords?.[0])
    const lon = Number(merged.clinic.coords?.[1])
    merged.clinic.coords = [
        Number.isFinite(lat) ? lat : DEFAULT_CONTENT.clinic.coords[0],
        Number.isFinite(lon) ? lon : DEFAULT_CONTENT.clinic.coords[1],
    ]
    if (!merged.prices.full || typeof merged.prices.full !== 'object') {
        merged.prices.full = { ...DEFAULT_CONTENT.prices.full }
    }
    if (!Array.isArray(merged.prices.full.categories)) {
        merged.prices.full.categories = []
    }
    merged.prices.full.categories = merged.prices.full.categories.filter(
        (cat) => cat && typeof cat === 'object'
    )
    for (const cat of merged.prices.full.categories) {
        if (!Array.isArray(cat.groups)) cat.groups = []
        cat.groups = cat.groups.filter((group) => group && typeof group === 'object')
        for (const group of cat.groups) {
            if (!Array.isArray(group.items)) group.items = []
        }
    }
    return merged
}

export async function getContent() {
    const saved = await readJson(contentFile(), null)
    return normalizeContent(saved)
}

let contentQueue = Promise.resolve()
export function saveContent(content) {
    const task = contentQueue.then(async () => {
        const normalized = normalizeContent(content)
        await writeJson(contentFile(), normalized)
        return normalized
    })
    contentQueue = task.catch(() => {})
    return task
}

// --- Заявки ---

async function readLeadsRaw() {
    const data = await readJson(leadsFile(), [])
    return Array.isArray(data) ? data : []
}

let leadsQueue = Promise.resolve()
function enqueueLeads(fn) {
    const task = leadsQueue.then(fn, fn)
    leadsQueue = task.catch(() => {})
    return task
}

export async function getLeads() {
    const leads = await readLeadsRaw()
    return [...leads].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export function addLead(data) {
    return enqueueLeads(async () => {
        const leads = await readLeadsRaw()
        const lead = {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            status: 'new',
            ...data,
        }
        leads.push(lead)
        await writeJson(leadsFile(), leads)
        return lead
    })
}

export function updateLead(id, patch) {
    return enqueueLeads(async () => {
        const leads = await readLeadsRaw()
        const lead = leads.find((item) => item.id === id)
        if (!lead) return null
        if (patch.status === 'new' || patch.status === 'done') lead.status = patch.status
        await writeJson(leadsFile(), leads)
        return lead
    })
}

export function deleteLead(id) {
    return enqueueLeads(async () => {
        const leads = await readLeadsRaw()
        const next = leads.filter((item) => item.id !== id)
        if (next.length === leads.length) return false
        await writeJson(leadsFile(), next)
        return true
    })
}

// --- Загрузки ---

export const ALLOWED_UPLOAD_EXT = new Set([
    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.gif',
    '.pdf',
    '.xlsx',
    '.xls',
    '.doc',
    '.docx',
])

const UPLOAD_NAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,140}$/

const MIME_BY_EXT = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.pdf': 'application/pdf',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.xls': 'application/vnd.ms-excel',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.svg': 'image/svg+xml',
}

export function uploadMime(name) {
    return MIME_BY_EXT[path.extname(String(name)).toLowerCase()] || 'application/octet-stream'
}

export async function saveUpload({ originalName, buffer }) {
    const ext = path.extname(String(originalName || '')).toLowerCase()
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`
    await fs.mkdir(getUploadsDir(), { recursive: true })
    await fs.writeFile(path.join(getUploadsDir(), filename), buffer)
    return filename
}

export function resolveUploadPath(name) {
    if (!UPLOAD_NAME_RE.test(name)) return null
    return path.join(getUploadsDir(), name)
}
