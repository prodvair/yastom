// Чистые (без Node API) помощники для настроек каналов уведомлений.
// Используются и на сервере (settings/notify/API), и в браузере (админка).

export function splitRecipients(value) {
    return String(value ?? '')
        .split(/[,;\n]+/)
        .map((item) => item.trim())
        .filter(Boolean)
}

export function splitIds(value) {
    return String(value ?? '')
        .split(/[\s,;]+/)
        .map((item) => item.trim())
        .filter(Boolean)
}

const text = (value, max = 500) => {
    if (value === null || value === undefined) return ''
    return String(value).trim().slice(0, max)
}

const flag = (value, fallback) => {
    if (typeof value === 'boolean') return value
    if (value === 'true') return true
    if (value === 'false') return false
    return fallback
}

/** Приводит настройки к предсказуемой структуре, подставляя defaults для отсутствующих полей. */
export function normalizeSettings(raw, defaults) {
    const src = raw && typeof raw === 'object' ? raw : {}
    const base = defaults && typeof defaults === 'object' ? defaults : {}
    const srcMail = src.mail && typeof src.mail === 'object' ? src.mail : {}
    const srcTg = src.telegram && typeof src.telegram === 'object' ? src.telegram : {}
    const srcMax = src.max && typeof src.max === 'object' ? src.max : {}
    const baseMail = base.mail || {}
    const baseTg = base.telegram || {}
    const baseMax = base.max || {}

    const rawPort = Number(srcMail.port ?? baseMail.port ?? 465)
    const port = Number.isInteger(rawPort) && rawPort >= 1 && rawPort <= 65535 ? rawPort : 465
    const secureFallback = port === 465

    return {
        mail: {
            enabled: flag(srcMail.enabled, flag(baseMail.enabled, true)),
            host: text(srcMail.host ?? baseMail.host, 255),
            port,
            secure: flag(srcMail.secure, flag(baseMail.secure, secureFallback)),
            user: text(srcMail.user ?? baseMail.user, 255),
            pass: text(srcMail.pass ?? baseMail.pass, 1000),
            from: text(srcMail.from ?? baseMail.from, 500),
            to: text(srcMail.to ?? baseMail.to, 1000),
        },
        telegram: {
            enabled: flag(srcTg.enabled, flag(baseTg.enabled, true)),
            token: text(srcTg.token ?? baseTg.token, 1000),
            chatId: text(srcTg.chatId ?? baseTg.chatId, 1000),
        },
        max: {
            enabled: flag(srcMax.enabled, flag(baseMax.enabled, true)),
            token: text(srcMax.token ?? baseMax.token, 1000),
            chatId: text(srcMax.chatId ?? baseMax.chatId, 1000),
            userId: text(srcMax.userId ?? baseMax.userId, 1000),
        },
    }
}

/** Что не заполнено в каждом канале (человекочитаемые названия полей). */
export function getChannelMissing(settings = {}) {
    const mail = settings.mail || {}
    const telegram = settings.telegram || {}
    const max = settings.max || {}

    return {
        mail: [
            !String(mail.host || '').trim() && 'SMTP-сервер',
            !String(mail.user || '').trim() && 'логин',
            !String(mail.pass || '').trim() && 'пароль',
            !splitRecipients(mail.to).length && 'получатели',
        ].filter(Boolean),
        telegram: [
            !String(telegram.token || '').trim() && 'токен бота',
            !splitIds(telegram.chatId).length && 'ID чата',
        ].filter(Boolean),
        max: [
            !String(max.token || '').trim() && 'токен бота',
            !splitIds(max.chatId).length && !splitIds(max.userId).length && 'ID чата или пользователя',
        ].filter(Boolean),
    }
}

/** Готовность каналов: включён ли, всё ли заполнено, будет ли реально отправляться. */
export function getReadiness(settings = {}) {
    const missing = getChannelMissing(settings)
    const pack = (channel, enabled) => ({
        enabled: enabled !== false,
        missing: missing[channel],
        configured: missing[channel].length === 0,
        active: enabled !== false && missing[channel].length === 0,
    })
    return {
        mail: pack('mail', settings.mail?.enabled),
        telegram: pack('telegram', settings.telegram?.enabled),
        max: pack('max', settings.max?.enabled),
    }
}
