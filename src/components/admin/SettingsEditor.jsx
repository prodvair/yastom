'use client'

import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { getReadiness } from '@/lib/channelConfig'

const clone = (value) => JSON.parse(JSON.stringify(value))

function Field({
    label,
    value,
    onChange,
    hint,
    type = 'text',
    placeholder,
    min,
    step,
    autoComplete,
    className = '',
    inputMode,
}) {
    return (
        <label className={`adm-field ${className}`}>
            <span className="adm-label">{label}</span>
            <input
                className="adm-input"
                type={type}
                value={value ?? ''}
                placeholder={placeholder}
                min={min}
                step={step}
                inputMode={inputMode}
                autoComplete={autoComplete || 'off'}
                spellCheck={false}
                onChange={(e) =>
                    onChange(
                        type === 'number'
                            ? e.target.value === ''
                                ? ''
                                : Number(e.target.value)
                            : e.target.value
                    )
                }
            />
            {hint && <span className="adm-hint">{hint}</span>}
        </label>
    )
}

function SecretField({ label, value, onChange, hint, placeholder, className = '' }) {
    const [shown, setShown] = useState(false)
    const id = useId()
    return (
        <div className={`adm-field ${className}`}>
            <label className="adm-label" htmlFor={id}>
                {label}
            </label>
            <span className="adm-secret">
                <input
                    id={id}
                    className="adm-input"
                    type={shown ? 'text' : 'password'}
                    value={value ?? ''}
                    placeholder={placeholder}
                    autoComplete="new-password"
                    spellCheck={false}
                    onChange={(e) => onChange(e.target.value)}
                />
                <button
                    type="button"
                    className="adm-secret-toggle"
                    onClick={() => setShown((v) => !v)}
                    aria-label={shown ? 'Скрыть значение' : 'Показать значение'}
                >
                    {shown ? 'Скрыть' : 'Показать'}
                </button>
            </span>
            {hint && <span className="adm-hint">{hint}</span>}
        </div>
    )
}

function Toggle({ checked, onChange, label }) {
    return (
        <label className="adm-switch">
            <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
            <span className="adm-switch-track" aria-hidden="true" />
            <span className="adm-switch-label">{label}</span>
        </label>
    )
}

function ReadinessBadge({ state }) {
    if (!state.enabled) return <span className="adm-badge is-off">Выключено</span>
    if (state.configured) return <span className="adm-badge is-on">Настроено</span>
    return <span className="adm-badge is-warn">Не настроено</span>
}

function ChannelCard({
    title,
    description,
    readiness,
    enabled,
    onToggle,
    children,
    testLabel,
    test,
    onTest,
}) {
    const pending = test?.state === 'pending'
    const testDisabled = pending || !readiness.configured

    return (
        <section className="adm-card adm-channel">
            <div className="adm-channel-head">
                <div>
                    <h2>{title}</h2>
                    <p className="adm-muted">{description}</p>
                </div>
                <div className="adm-channel-side">
                    <ReadinessBadge state={readiness} />
                    <Toggle
                        checked={enabled}
                        onChange={onToggle}
                        label={enabled ? 'Включено' : 'Выключено'}
                    />
                </div>
            </div>

            {children}

            <div className="adm-channel-foot">
                <button
                    type="button"
                    className="adm-btn adm-btn-ghost adm-btn-sm"
                    onClick={onTest}
                    disabled={testDisabled}
                    title={
                        !readiness.configured
                            ? `Заполните: ${readiness.missing.join(', ')}`
                            : undefined
                    }
                >
                    {pending ? 'Отправляем…' : testLabel}
                </button>
                {!readiness.configured && (
                    <span className="adm-hint">
                        Не заполнено: {readiness.missing.join(', ')}.
                    </span>
                )}
                {readiness.configured && !readiness.enabled && (
                    <span className="adm-hint">Канал выключен — заявки в него не отправляются.</span>
                )}
                {test && (
                    <span className={`adm-test-result is-${test.state}`} role="status">
                        {test.text}
                    </span>
                )}
            </div>
        </section>
    )
}

export default function SettingsEditor({ initialSettings }) {
    const [settings, setSettings] = useState(() => ({
        mail: {
            enabled: true,
            host: '',
            port: 465,
            secure: true,
            user: '',
            pass: '',
            from: '',
            to: '',
            ...(initialSettings?.mail || {}),
        },
        telegram: {
            enabled: true,
            token: '',
            chatId: '',
            ...(initialSettings?.telegram || {}),
        },
        max: {
            enabled: true,
            token: '',
            chatId: '',
            userId: '',
            ...(initialSettings?.max || {}),
        },
    }))
    const [dirty, setDirty] = useState(false)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState(null)
    const [tests, setTests] = useState({})

    const readiness = useMemo(() => getReadiness(settings), [settings])

    useEffect(() => {
        if (!dirty) return
        const handler = (e) => {
            e.preventDefault()
            e.returnValue = ''
        }
        window.addEventListener('beforeunload', handler)
        return () => window.removeEventListener('beforeunload', handler)
    }, [dirty])

    const updateChannel = useCallback((channel, patch) => {
        setSettings((prev) => ({ ...prev, [channel]: { ...prev[channel], ...patch } }))
        setDirty(true)
        setMessage(null)
        setTests((prev) => {
            if (!prev[channel]) return prev
            const next = { ...prev }
            delete next[channel]
            return next
        })
    }, [])

    async function save() {
        setSaving(true)
        setMessage(null)
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings),
            })
            const data = await res.json().catch(() => ({}))
            if (res.status === 401) {
                window.location.href = '/admin/login'
                return
            }
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось сохранить настройки')
            setSettings(clone(data.settings))
            setTests({})
            setDirty(false)
            setMessage({
                type: 'ok',
                text: 'Настройки сохранены. Новые заявки уже используют их.',
            })
        } catch (e) {
            setMessage({ type: 'error', text: e.message || 'Не удалось сохранить настройки' })
        } finally {
            setSaving(false)
        }
    }

    async function reload() {
        if (dirty && !window.confirm('Отменить несохранённые изменения?')) return
        setSaving(true)
        setMessage(null)
        try {
            const res = await fetch('/api/admin/settings')
            const data = await res.json().catch(() => ({}))
            if (res.status === 401) {
                window.location.href = '/admin/login'
                return
            }
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось загрузить настройки')
            setSettings(clone(data.settings))
            setTests({})
            setDirty(false)
        } catch (e) {
            setMessage({ type: 'error', text: e.message || 'Не удалось загрузить настройки' })
        } finally {
            setSaving(false)
        }
    }

    async function runTest(channel) {
        setTests((prev) => ({ ...prev, [channel]: { state: 'pending', text: 'Отправляем…' } }))
        try {
            const res = await fetch('/api/admin/settings/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ channel, settings: settings[channel] }),
            })
            const data = await res.json().catch(() => ({}))
            if (res.status === 401) {
                window.location.href = '/admin/login'
                return
            }
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось отправить тест')
            setTests((prev) => ({
                ...prev,
                [channel]: { state: 'ok', text: data.message || 'Отправлено' },
            }))
        } catch (e) {
            setTests((prev) => ({
                ...prev,
                [channel]: { state: 'error', text: e.message || 'Ошибка отправки' },
            }))
        }
    }

    return (
        <div className="adm-editor">
            <div className="adm-page-head adm-settings-head">
                <div>
                    <h1>Почта и боты</h1>
                    <p className="adm-muted">
                        Куда отправлять заявки с форм обратной связи и записи на сайте: на почту, в
                        Telegram и MAX. Сами заявки при этом всегда сохраняются в разделе «Заявки».
                    </p>
                </div>
                <div className="adm-actions">
                    {message && (
                        <span className={`adm-status ${message.type === 'ok' ? 'is-ok' : 'is-error'}`}>
                            {message.text}
                        </span>
                    )}
                    <button
                        type="button"
                        className="adm-btn adm-btn-ghost"
                        onClick={reload}
                        disabled={saving || !dirty}
                    >
                        Отменить
                    </button>
                    <button
                        type="button"
                        className="adm-btn adm-btn-primary"
                        onClick={save}
                        disabled={saving || !dirty}
                    >
                        {saving ? 'Сохранение…' : dirty ? 'Сохранить настройки' : 'Сохранено'}
                    </button>
                </div>
            </div>

            <div className="adm-alert adm-settings-note">
                <b>Как это работает.</b> Каждая заявка сохраняется в разделе «Заявки» и дополнительно
                отправляется во все включённые настроенные каналы. Проверка использует значения из формы
                — сохранять перед тестом не обязательно. Если настройки ещё не сохранялись в админке,
                берутся значения из переменных окружения (<code>.env</code>). После сохранения действуют
                значения из формы; пустое поле означает, что канал не настроен. Пароли и токены
                сохраняются в <code>DATA_DIR/settings.json</code> и не попадают на публичные страницы
                сайта.
            </div>

            <div className="adm-stack">
                <ChannelCard
                    title="Почта (SMTP)"
                    description="Письма о новых заявках на один или несколько адресов."
                    readiness={readiness.mail}
                    enabled={settings.mail.enabled !== false}
                    onToggle={(v) => updateChannel('mail', { enabled: v })}
                    testLabel="Отправить тестовое письмо"
                    test={tests.mail}
                    onTest={() => runTest('mail')}
                >
                    <div className="adm-grid-2">
                        <Field
                            label="SMTP-сервер"
                            value={settings.mail.host}
                            placeholder="smtp.beget.com"
                            onChange={(v) => updateChannel('mail', { host: v })}
                        />
                        <Field
                            label="Порт"
                            type="number"
                            min={1}
                            step={1}
                            value={settings.mail.port}
                            placeholder="465"
                            inputMode="numeric"
                            onChange={(v) => updateChannel('mail', { port: v })}
                        />
                        <Field
                            label="Логин"
                            value={settings.mail.user}
                            placeholder="lead@example.ru"
                            autoComplete="username"
                            onChange={(v) => updateChannel('mail', { user: v })}
                        />
                        <SecretField
                            label="Пароль"
                            value={settings.mail.pass}
                            placeholder="Пароль от почтового ящика"
                            onChange={(v) => updateChannel('mail', { pass: v })}
                        />
                        <Field
                            label="От кого (From)"
                            value={settings.mail.from}
                            placeholder="ЯР Стоматология <lead@example.ru>"
                            hint="Если пусто — используется логин SMTP."
                            onChange={(v) => updateChannel('mail', { from: v })}
                        />
                        <Field
                            label="Кому (To)"
                            value={settings.mail.to}
                            placeholder="admin@example.ru"
                            hint="Можно несколько адресов через запятую."
                            onChange={(v) => updateChannel('mail', { to: v })}
                        />
                    </div>
                    <label className="adm-check adm-channel-check">
                        <input
                            type="checkbox"
                            checked={settings.mail.secure !== false}
                            onChange={(e) => updateChannel('mail', { secure: e.target.checked })}
                        />
                        <span>
                            <span className="adm-check-label">SSL/TLS</span>
                            <span className="adm-hint">
                                Включено для порта 465. Для порта 587 (STARTTLS) снимите галочку.
                            </span>
                        </span>
                    </label>
                </ChannelCard>

                <ChannelCard
                    title="Telegram-бот"
                    description="Сообщения о новых заявках в личный чат, группу или несколько чатов."
                    readiness={readiness.telegram}
                    enabled={settings.telegram.enabled !== false}
                    onToggle={(v) => updateChannel('telegram', { enabled: v })}
                    testLabel="Отправить тестовое сообщение"
                    test={tests.telegram}
                    onTest={() => runTest('telegram')}
                >
                    <div className="adm-grid-2">
                        <SecretField
                            className="adm-span-2"
                            label="Токен бота"
                            value={settings.telegram.token}
                            placeholder="123456789:AA..."
                            hint="Получите у @BotFather командой /newbot."
                            onChange={(v) => updateChannel('telegram', { token: v })}
                        />
                        <Field
                            className="adm-span-2"
                            label="ID чата или пользователя"
                            value={settings.telegram.chatId}
                            placeholder="123456789 или -1001234567890"
                            hint="Несколько ID — через запятую или пробел. Узнать ID можно через @userinfobot или getUpdates."
                            onChange={(v) => updateChannel('telegram', { chatId: v })}
                        />
                    </div>
                </ChannelCard>

                <ChannelCard
                    title="MAX-бот"
                    description="Сообщения о новых заявках в мессенджер MAX. Бота нужно добавить в чат или написать ему первым."
                    readiness={readiness.max}
                    enabled={settings.max.enabled !== false}
                    onToggle={(v) => updateChannel('max', { enabled: v })}
                    testLabel="Отправить тестовое сообщение"
                    test={tests.max}
                    onTest={() => runTest('max')}
                >
                    <div className="adm-grid-2">
                        <SecretField
                            className="adm-span-2"
                            label="Токен бота"
                            value={settings.max.token}
                            placeholder="Токен из «MAX для бизнеса»"
                            hint="Скопируйте в «MAX для бизнеса» (business.max.ru) → Чат-боты → Настройки бота."
                            onChange={(v) => updateChannel('max', { token: v })}
                        />
                        <Field
                            label="ID чата или канала (chat_id)"
                            value={settings.max.chatId}
                            placeholder="Например, -123456789"
                            hint="Несколько ID — через запятую или пробел."
                            onChange={(v) => updateChannel('max', { chatId: v })}
                        />
                        <Field
                            label="ID пользователя (user_id)"
                            value={settings.max.userId}
                            placeholder="Например, 123456789"
                            hint="Для личных сообщений. Можно несколько через запятую."
                            onChange={(v) => updateChannel('max', { userId: v })}
                        />
                    </div>
                </ChannelCard>
            </div>
        </div>
    )
}
