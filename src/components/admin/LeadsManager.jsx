'use client'

import { useMemo, useState } from 'react'

function formatDate(value) {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function LeadsManager({ initialLeads = [] }) {
    const [leads, setLeads] = useState(initialLeads)
    const [filter, setFilter] = useState('all')
    const [busyId, setBusyId] = useState(null)
    const [error, setError] = useState('')
    const [refreshing, setRefreshing] = useState(false)

    const counts = useMemo(
        () => ({
            all: leads.length,
            new: leads.filter((l) => l.status !== 'done').length,
            done: leads.filter((l) => l.status === 'done').length,
        }),
        [leads]
    )

    const visible = leads.filter((lead) => {
        if (filter === 'all') return true
        if (filter === 'done') return lead.status === 'done'
        return lead.status !== 'done'
    })

    async function refresh() {
        setRefreshing(true)
        setError('')
        try {
            const res = await fetch('/api/admin/leads')
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось загрузить заявки')
            setLeads(data.leads || [])
        } catch (e) {
            setError(e.message)
        } finally {
            setRefreshing(false)
        }
    }

    async function toggleStatus(lead) {
        setBusyId(lead.id)
        setError('')
        try {
            const res = await fetch('/api/admin/leads', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: lead.id, status: lead.status === 'done' ? 'new' : 'done' }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось обновить заявку')
            setLeads((prev) => prev.map((l) => (l.id === lead.id ? data.lead : l)))
        } catch (e) {
            setError(e.message)
        } finally {
            setBusyId(null)
        }
    }

    async function removeLead(lead) {
        if (!window.confirm(`Удалить заявку от ${lead.name}?`)) return
        setBusyId(lead.id)
        setError('')
        try {
            const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(lead.id)}`, { method: 'DELETE' })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось удалить заявку')
            setLeads((prev) => prev.filter((l) => l.id !== lead.id))
        } catch (e) {
            setError(e.message)
        } finally {
            setBusyId(null)
        }
    }

    return (
        <div className="adm-editor">
            <div className="adm-page-head">
                <div>
                    <h1>Заявки с сайта</h1>
                    <p className="adm-muted">
                        Заявки сохраняются здесь и дополнительно отправляются на почту, если настроен SMTP.
                    </p>
                </div>
                <div className="adm-actions">
                    <button type="button" className="adm-btn adm-btn-ghost" onClick={refresh} disabled={refreshing}>
                        {refreshing ? 'Обновление…' : 'Обновить'}
                    </button>
                </div>
            </div>

            {error && (
                <div className="adm-alert adm-alert-error" role="alert">
                    {error}
                </div>
            )}

            <div className="adm-tabs">
                {[
                    ['all', 'Все'],
                    ['new', 'Новые'],
                    ['done', 'Обработанные'],
                ].map(([key, label]) => (
                    <button
                        key={key}
                        type="button"
                        className={filter === key ? 'active' : ''}
                        onClick={() => setFilter(key)}
                    >
                        {label} <span className="adm-count">{counts[key]}</span>
                    </button>
                ))}
            </div>

            {!visible.length ? (
                <div className="adm-card adm-empty">
                    {leads.length ? 'В этом фильтре заявок нет.' : 'Заявок пока нет. Они появятся здесь после отправки формы на сайте.'}
                </div>
            ) : (
                <div className="adm-card adm-table-card">
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>Клиент</th>
                                    <th>Услуга</th>
                                    <th>Детали</th>
                                    <th>Когда</th>
                                    <th>Статус</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((lead) => {
                                    const done = lead.status === 'done'
                                    const busy = busyId === lead.id
                                    return (
                                        <tr key={lead.id} className={done ? 'is-done' : undefined}>
                                            <td>
                                                <strong>{lead.name}</strong>
                                                <br />
                                                <a href={`tel:${lead.phone}`}>{lead.phone}</a>
                                            </td>
                                            <td>{lead.service || '—'}</td>
                                            <td>
                                                {lead.docktorName && (
                                                    <div>
                                                        <span className="adm-muted">Врач: </span>
                                                        {lead.docktorName}
                                                    </div>
                                                )}
                                                {lead.source && (
                                                    <div>
                                                        <span className="adm-muted">Форма: </span>
                                                        {lead.source}
                                                    </div>
                                                )}
                                                {lead.ads && (
                                                    <div>
                                                        <span className="adm-muted">Рассылки: </span>да
                                                    </div>
                                                )}
                                            </td>
                                            <td className="adm-nowrap">{formatDate(lead.createdAt)}</td>
                                            <td>
                                                <span className={'adm-badge ' + (done ? 'is-done' : 'is-new')}>
                                                    {done ? 'Обработана' : 'Новая'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="adm-row-actions">
                                                    <button
                                                        type="button"
                                                        className="adm-btn adm-btn-sm adm-btn-ghost"
                                                        onClick={() => toggleStatus(lead)}
                                                        disabled={busy}
                                                    >
                                                        {done ? 'Вернуть в новые' : 'Обработана'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="adm-btn adm-btn-sm adm-btn-danger"
                                                        onClick={() => removeLead(lead)}
                                                        disabled={busy}
                                                    >
                                                        Удалить
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
