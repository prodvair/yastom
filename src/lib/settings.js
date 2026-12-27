import fs from 'node:fs/promises'
import path from 'node:path'
import { getDataDir } from './storage.js'
import { normalizeSettings } from './channelConfig.js'

// Настройки уведомлений о заявках (почта, Telegram, MAX).
// Хранятся в DATA_DIR/settings.json отдельно от site.json, чтобы пароли и токены
// не попадали в HTML сайта и RSC-данные. Если файла нет — берутся из переменных окружения.

export function envSettings(env = process.env) {
    const port = Number(env.SMTP_PORT) || 465
    return {
        mail: {
            enabled: true,
            host: env.SMTP_HOST || '',
            port,
            secure: env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : port === 465,
            user: env.SMTP_USER || '',
            pass: env.SMTP_PASS || '',
            from: env.MAIL_FROM || '',
            to: env.MAIL_TO || '',
        },
        telegram: {
            enabled: true,
            token: env.TELEGRAM_BOT_TOKEN || '',
            chatId: env.TELEGRAM_CHAT_ID || '',
        },
        max: {
            enabled: true,
            token: env.MAX_BOT_TOKEN || '',
            chatId: env.MAX_CHAT_ID || '',
            userId: env.MAX_USER_ID || '',
        },
    }
}

const settingsFile = () => path.join(getDataDir(), 'settings.json')

async function readSavedSettings() {
    try {
        const raw = await fs.readFile(settingsFile(), 'utf8')
        return JSON.parse(raw)
    } catch (error) {
        if (error.code === 'ENOENT' || error instanceof SyntaxError) return null
        throw error
    }
}

export async function getSettings(env = process.env) {
    let saved = null
    try {
        saved = await readSavedSettings()
    } catch (error) {
        console.error('[settings] не удалось прочитать settings.json:', error.message)
    }
    const defaults = envSettings(env)
    return saved ? normalizeSettings(saved, defaults) : normalizeSettings(defaults, defaults)
}

let settingsQueue = Promise.resolve()

export function saveSettings(input, env = process.env) {
    const task = settingsQueue.then(async () => {
        const normalized = normalizeSettings(input, envSettings(env))
        const file = settingsFile()
        await fs.mkdir(path.dirname(file), { recursive: true })
        const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
        // В файле лежат пароль SMTP и токены ботов — ограничиваем доступ к нему владельцем.
        await fs.writeFile(tmp, JSON.stringify(normalized, null, 2), { encoding: 'utf8', mode: 0o600 })
        await fs.rename(tmp, file)
        return normalized
    })
    settingsQueue = task.catch(() => {})
    return task
}
