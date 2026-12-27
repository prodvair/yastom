'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginForm({ configured }) {
    const router = useRouter()
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function submit(e) {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            const res = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось войти')
            router.replace('/admin')
            router.refresh()
        } catch (err) {
            setError(err.message || 'Не удалось войти')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="adm-login">
            <form className="adm-login-card" onSubmit={submit}>
                <div className="adm-login-brand">
                    <span className="adm-mark">ЯР</span>
                    <div>
                        <strong>ЯР Стоматология</strong>
                        <span>Панель управления сайтом</span>
                    </div>
                </div>

                {!configured && (
                    <div className="adm-alert adm-alert-error">
                        Вход не настроен. Укажите <code>ADMIN_PASSWORD</code> в файле <code>.env</code> и
                        перезапустите сервер.
                    </div>
                )}

                <label className="adm-field">
                    <span className="adm-label">Пароль администратора</span>
                    <input
                        className="adm-input"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Введите пароль"
                        autoFocus
                        autoComplete="current-password"
                    />
                </label>

                {error && (
                    <div className="adm-alert adm-alert-error" role="alert">
                        {error}
                    </div>
                )}

                <button className="adm-btn adm-btn-primary adm-btn-block" type="submit" disabled={loading}>
                    {loading ? 'Вход…' : 'Войти'}
                </button>
            </form>
        </div>
    )
}
