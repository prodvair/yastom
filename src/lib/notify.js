import nodemailer from 'nodemailer'
import { getChannelMissing, getReadiness, splitIds, splitRecipients } from './channelConfig.js'

const SITE = 'ЯР Стоматология'
const REQUEST_TIMEOUT_MS = 10000

const esc = (s) =>
    String(s ?? '').replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    )

function timezone(env) {
    return env.TZ_NAME || 'Europe/Moscow'
}

export function buildLeadContent(lead = {}, env = process.env) {
    const when = new Date().toLocaleString('ru-RU', { timeZone: timezone(env) })
    const rows = [
        ['Имя', lead.name ?? ''],
        ['Телефон', lead.phone ?? ''],
        ['Услуга', lead.service || 'не выбрана'],
        ['Врач', lead.docktorName || 'не выбран'],
        ['Форма', lead.source || '—'],
        ['Рекламные рассылки', lead.ads ? 'согласен' : 'нет'],
        ['Время', when],
    ]
    const text = [
        `Новая заявка с сайта «${SITE}»`,
        '',
        ...rows.map(([key, value]) => `${key}: ${value}`),
    ].join('\n')
    const html =
        '<table style="border-collapse:collapse;font:14px Arial,sans-serif">' +
        rows
            .map(
                ([key, value]) =>
                    `<tr><td style="padding:6px 14px 6px 0;color:#777">${esc(key)}</td><td style="padding:6px 0"><b>${esc(value)}</b></td></tr>`
            )
            .join('') +
        '</table>'
    const subject = `Новая заявка с сайта: ${String(lead.name ?? '').replace(/[\r\n]+/g, ' ')}`
    return { subject, text, html, rows }
}

function scrub(message, secrets) {
    let out = String(message || '')
    for (const secret of secrets) {
        if (secret) out = out.split(String(secret)).join('***')
    }
    return out
}

function describeNetworkError(error) {
    if (!error) return 'неизвестная ошибка'
    if (error.name === 'TimeoutError' || error.name === 'AbortError') return 'превышено время ожидания'
    if (error.cause?.code) return error.cause.code
    if (error.cause?.message) return error.cause.message
    return error.message || String(error)
}

function fetchWithTimeout(url, options = {}) {
    return fetch(url, { ...options, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
}

// --- Почта ---

export async function sendMail(mail = {}, { subject, text, html }) {
    const missing = getChannelMissing({ mail }).mail
    if (missing.length) throw new Error(`Почта: не заполнено — ${missing.join(', ')}`)

    const recipients = splitRecipients(mail.to)
    const transporter = nodemailer.createTransport({
        host: mail.host,
        port: Number(mail.port) || 465,
        secure: Boolean(mail.secure),
        auth: { user: mail.user, pass: mail.pass },
        connectionTimeout: REQUEST_TIMEOUT_MS,
        greetingTimeout: REQUEST_TIMEOUT_MS,
        socketTimeout: 15000,
    })

    try {
        const info = await transporter.sendMail({
            from: mail.from || mail.user,
            to: recipients.join(', '),
            subject,
            text,
            html,
        })
        return { sent: recipients.length, messageId: info?.messageId }
    } catch (error) {
        throw new Error(scrub(`Почта: ${error.message || 'не удалось отправить письмо'}`, [mail.pass]))
    } finally {
        transporter.close?.()
    }
}

// --- Telegram ---

export async function sendTelegram(telegram = {}, text) {
    const token = String(telegram.token || '').trim()
    const chatIds = splitIds(telegram.chatId)
    const missing = getChannelMissing({ telegram }).telegram
    if (missing.length) throw new Error(`Telegram: не заполнено — ${missing.join(', ')}`)

    const base = (process.env.TELEGRAM_API_URL || 'https://api.telegram.org').replace(/\/+$/, '')
    const errors = []
    let sent = 0

    for (const chatId of chatIds) {
        try {
            const res = await fetchWithTimeout(`${base}/bot${token}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: String(text).slice(0, 4096),
                    disable_web_page_preview: true,
                }),
            })
            const data = await res.json().catch(() => null)
            if (!res.ok || data?.ok === false) {
                const reason =
                    data?.description ||
                    (res.status === 401
                        ? 'неверный токен бота'
                        : res.status === 400
                          ? 'проверьте ID чата'
                          : res.status === 429
                            ? 'слишком много запросов'
                            : `HTTP ${res.status}`)
                errors.push(`${chatId}: ${reason}`)
            } else {
                sent += 1
            }
        } catch (error) {
            errors.push(`${chatId}: ${describeNetworkError(error)}`)
        }
    }

    if (!sent) throw new Error(scrub(`Telegram: ${errors.join('; ')}`, [token]))
    if (errors.length) {
        throw new Error(scrub(`Telegram: отправлено ${sent}, ошибки — ${errors.join('; ')}`, [token]))
    }
    return { sent }
}

// --- MAX ---

export async function sendMax(maxSettings = {}, text) {
    const token = String(maxSettings.token || '').trim()
    const chatIds = splitIds(maxSettings.chatId)
    const userIds = splitIds(maxSettings.userId)
    const missing = getChannelMissing({ max: maxSettings }).max
    if (missing.length) throw new Error(`MAX: не заполнено — ${missing.join(', ')}`)

    const base = (process.env.MAX_API_URL || 'https://platform-api2.max.ru').replace(/\/+$/, '')
    const targets = [
        ...chatIds.map((id) => ['chat_id', id]),
        ...userIds.map((id) => ['user_id', id]),
    ]
    const statusHints = {
        401: 'неверный токен бота',
        403: 'бот не добавлен в чат или нет доступа',
        404: 'получатель не найден',
        429: 'слишком много запросов',
    }
    const errors = []
    let sent = 0

    for (const [param, id] of targets) {
        try {
            const url = new URL(`${base}/messages`)
            url.searchParams.set(param, id)
            url.searchParams.set('disable_link_preview', 'true')
            const res = await fetchWithTimeout(url, {
                method: 'POST',
                headers: {
                    Authorization: token,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: String(text).slice(0, 4000) }),
            })
            const data = await res.json().catch(() => null)
            if (!res.ok || data?.success === false) {
                const reason =
                    data?.message ||
                    data?.code ||
                    statusHints[res.status] ||
                    `HTTP ${res.status}`
                errors.push(`${id}: ${reason}`)
            } else {
                sent += 1
            }
        } catch (error) {
            errors.push(`${id}: ${describeNetworkError(error)}`)
        }
    }

    if (!sent) throw new Error(scrub(`MAX: ${errors.join('; ')}`, [token]))
    if (errors.length) {
        throw new Error(scrub(`MAX: отправлено ${sent}, ошибки — ${errors.join('; ')}`, [token]))
    }
    return { sent }
}

// --- Общее ---

const CHANNELS = ['mail', 'telegram', 'max']

export async function sendLeadNotifications(lead, settings, env = process.env) {
    const readiness = getReadiness(settings)
    const content = buildLeadContent(lead, env)

    const run = async (channel, fn) => {
        try {
            await fn()
            return { channel, status: 'sent' }
        } catch (error) {
            return { channel, status: 'error', message: error.message || 'ошибка отправки' }
        }
    }

    return Promise.all(
        CHANNELS.map((channel) => {
            const state = readiness[channel]
            if (!state.enabled) return { channel, status: 'disabled' }
            if (!state.configured) {
                return { channel, status: 'not-configured', message: state.missing.join(', ') }
            }
            if (channel === 'mail') return run('mail', () => sendMail(settings.mail, content))
            if (channel === 'telegram') {
                return run('telegram', () => sendTelegram(settings.telegram, content.text))
            }
            return run('max', () => sendMax(settings.max, content.text))
        })
    )
}

export async function testChannel(channel, settings, env = process.env) {
    const when = new Date().toLocaleString('ru-RU', { timeZone: timezone(env) })
    const text = [
        `Проверка настроек уведомлений сайта «${SITE}».`,
        `Время: ${when}`,
        'Если вы получили это сообщение, канал работает.',
    ].join('\n')

    if (channel === 'mail') {
        const html =
            '<div style="font:14px Arial,sans-serif;line-height:1.5">' +
            `<p><b>Проверка настроек уведомлений сайта «${esc(SITE)}».</b></p>` +
            `<p>Время: ${esc(when)}</p>` +
            '<p>Если вы получили это письмо, канал работает.</p>' +
            '</div>'
        const result = await sendMail(settings.mail, {
            subject: `Проверка настроек почты — ${SITE}`,
            text,
            html,
        })
        return `Тестовое письмо отправлено (адресов: ${result.sent})`
    }
    if (channel === 'telegram') {
        const result = await sendTelegram(settings.telegram, text)
        return `Тестовое сообщение отправлено (чатов: ${result.sent})`
    }
    if (channel === 'max') {
        const result = await sendMax(settings.max, text)
        return `Тестовое сообщение отправлено (получателей: ${result.sent})`
    }
    throw new Error('Неизвестный канал')
}
