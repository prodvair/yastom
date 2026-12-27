import nodemailer from 'nodemailer'

const esc = (s) =>
    String(s).replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    )

export function createMailer(env = process.env) {
    const {
        SMTP_HOST,
        SMTP_PORT = '465',
        SMTP_SECURE,
        SMTP_USER,
        SMTP_PASS,
        MAIL_FROM,
        MAIL_TO,
        TZ_NAME = 'Europe/Moscow',
    } = env
    const missing = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_TO'].filter((k) => !env[k])

    let transporter = null
    if (!missing.length) {
        try {
            transporter = nodemailer.createTransport({
                host: SMTP_HOST,
                port: Number(SMTP_PORT),
                secure: SMTP_SECURE ? SMTP_SECURE === 'true' : Number(SMTP_PORT) === 465,
                auth: { user: SMTP_USER, pass: SMTP_PASS },
            })
        } catch (error) {
            console.error('[mail] не удалось создать транспорт:', error.message)
        }
    }

    return {
        ready: Boolean(transporter),
        missing,
        verify: () => (transporter ? transporter.verify() : Promise.reject(new Error('SMTP не настроен'))),

        async sendLead({ name, phone, service, source, ads, docktorName }) {
            if (!transporter) throw new Error('SMTP не настроен')
            const when = new Date().toLocaleString('ru-RU', { timeZone: TZ_NAME })
            const rows = [
                ['Имя', name],
                ['Телефон', phone],
                ['Услуга', service || 'не выбрана'],
                ['Врач', docktorName || 'не выбран'],
                ['Форма', source || '—'],
                ['Рекламные рассылки', ads ? 'согласен' : 'нет'],
                ['Время', when],
            ]
            const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n')
            const html =
                '<table style="border-collapse:collapse;font:14px Arial,sans-serif">' +
                rows
                    .map(
                        ([k, v]) =>
                            `<tr><td style="padding:6px 14px 6px 0;color:#777">${esc(k)}</td><td style="padding:6px 0"><b>${esc(v)}</b></td></tr>`
                    )
                    .join('') +
                '</table>'

            await transporter.sendMail({
                from: MAIL_FROM || SMTP_USER,
                to: MAIL_TO,
                subject: `Новая заявка с сайта: ${String(name).replace(/[\r\n]+/g, ' ')}`,
                text,
                html,
            })
        },
    }
}
