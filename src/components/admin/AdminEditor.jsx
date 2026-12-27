'use client'

import { useCallback, useEffect, useState } from 'react'
import FullPriceEditor from './FullPriceEditor'

const clone = (value) => JSON.parse(JSON.stringify(value))
const isImageUrl = (url) => /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(String(url || ''))

function Field({ label, value, onChange, hint, type = 'text', placeholder, min, step, className = '' }) {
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
                onChange={(e) => onChange(type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
            />
            {hint && <span className="adm-hint">{hint}</span>}
        </label>
    )
}

function TextArea({ label, value, onChange, hint, rows = 3, className = '' }) {
    return (
        <label className={`adm-field ${className}`}>
            <span className="adm-label">{label}</span>
            <textarea
                className="adm-input adm-textarea"
                rows={rows}
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
            />
            {hint && <span className="adm-hint">{hint}</span>}
        </label>
    )
}

function Checkbox({ label, checked, onChange, hint }) {
    return (
        <label className="adm-check">
            <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
            <span>
                <span className="adm-check-label">{label}</span>
                {hint && <span className="adm-hint">{hint}</span>}
            </span>
        </label>
    )
}

function MediaField({
    label,
    value,
    onChange,
    accept = 'image/jpeg,image/png,image/webp,image/gif',
    hint,
    className = '',
}) {
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState('')

    async function uploadFile(file) {
        setUploading(true)
        setError('')
        try {
            const fd = new FormData()
            fd.append('file', file)
            const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
            const data = await res.json().catch(() => ({}))
            if (res.status === 401) {
                window.location.href = '/admin/login'
                return
            }
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось загрузить файл')
            onChange(data.url)
        } catch (e) {
            setError(e.message || 'Не удалось загрузить файл')
        } finally {
            setUploading(false)
        }
    }

    const url = value || ''
    const showImage = url && isImageUrl(url)

    return (
        <div className={`adm-field adm-media ${className}`}>
            <span className="adm-label">{label}</span>
            <div className="adm-media-row">
                {showImage ? (
                    <img className="adm-thumb" src={url} alt="" />
                ) : url ? (
                    <a className="adm-thumb adm-thumb-file" href={url} target="_blank" rel="noreferrer">
                        файл
                    </a>
                ) : (
                    <div className="adm-thumb adm-thumb-empty">нет</div>
                )}
                <div className="adm-media-controls">
                    <input
                        className="adm-input"
                        type="text"
                        value={url}
                        placeholder="/img/... или загрузите файл"
                        onChange={(e) => onChange(e.target.value)}
                    />
                    <div className="adm-media-actions">
                        <label className="adm-btn adm-btn-ghost adm-btn-sm">
                            {uploading ? 'Загрузка…' : 'Загрузить файл'}
                            <input
                                type="file"
                                accept={accept}
                                hidden
                                disabled={uploading}
                                onChange={(e) => {
                                    const file = e.target.files?.[0]
                                    e.target.value = ''
                                    if (file) uploadFile(file)
                                }}
                            />
                        </label>
                        {url && (
                            <button
                                type="button"
                                className="adm-btn adm-btn-ghost adm-btn-sm"
                                onClick={() => onChange('')}
                            >
                                Очистить
                            </button>
                        )}
                    </div>
                    {error && <span className="adm-error">{error}</span>}
                    {hint && <span className="adm-hint">{hint}</span>}
                </div>
            </div>
        </div>
    )
}

function ListEditor({ items = [], onChange, renderItem, addItem, addLabel = 'Добавить', emptyText = 'Список пуст' }) {
    const updateItem = (index, patch) => {
        onChange(
            items.map((item, i) => {
                if (i !== index) return item
                const next = typeof patch === 'function' ? patch(item) : patch
                return { ...item, ...next }
            })
        )
    }

    const move = (index, dir) => {
        const target = index + dir
        if (target < 0 || target >= items.length) return
        const next = [...items]
        ;[next[index], next[target]] = [next[target], next[index]]
        onChange(next)
    }

    const remove = (index) => {
        if (!window.confirm('Удалить этот элемент?')) return
        onChange(items.filter((_, i) => i !== index))
    }

    const add = () => {
        onChange([...items, typeof addItem === 'function' ? addItem() : clone(addItem)])
    }

    return (
        <div className="adm-list">
            {!items.length && <div className="adm-empty-inline">{emptyText}</div>}
            {items.map((item, index) => (
                <div className="adm-list-item" key={index}>
                    <div className="adm-list-head">
                        <span className="adm-list-num">#{index + 1}</span>
                        <div className="adm-list-btns">
                            <button
                                type="button"
                                className="adm-icon-btn"
                                title="Выше"
                                onClick={() => move(index, -1)}
                                disabled={index === 0}
                            >
                                ↑
                            </button>
                            <button
                                type="button"
                                className="adm-icon-btn"
                                title="Ниже"
                                onClick={() => move(index, 1)}
                                disabled={index === items.length - 1}
                            >
                                ↓
                            </button>
                            <button
                                type="button"
                                className="adm-icon-btn adm-icon-danger"
                                title="Удалить"
                                onClick={() => remove(index)}
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                    {renderItem(item, index, (patch) => updateItem(index, patch))}
                </div>
            ))}
            <button type="button" className="adm-btn adm-btn-ghost adm-add-btn" onClick={add}>
                + {addLabel}
            </button>
        </div>
    )
}

const TABS = [
    { id: 'general', label: 'Общее и SEO' },
    { id: 'hero', label: 'Главный экран' },
    { id: 'services', label: 'Услуги' },
    { id: 'doctors', label: 'Врачи' },
    { id: 'gallery', label: 'Галерея' },
    { id: 'prices', label: 'Цены' },
    { id: 'fullprices', label: 'Полный прайс' },
    { id: 'contacts', label: 'Контакты и карта' },
    { id: 'company', label: 'Реквизиты' },
]

export default function AdminEditor({ initialContent }) {
    const [content, setContent] = useState(initialContent)
    const [tab, setTab] = useState('general')
    const [dirty, setDirty] = useState(false)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState(null)

    const update = useCallback((mutator) => {
        setContent((prev) => {
            const next = clone(prev)
            mutator(next)
            return next
        })
        setDirty(true)
        setMessage(null)
    }, [])

    useEffect(() => {
        if (!dirty) return
        const handler = (e) => {
            e.preventDefault()
            e.returnValue = ''
        }
        window.addEventListener('beforeunload', handler)
        return () => window.removeEventListener('beforeunload', handler)
    }, [dirty])

    async function save() {
        setSaving(true)
        setMessage(null)
        try {
            const res = await fetch('/api/admin/content', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(content),
            })
            const data = await res.json().catch(() => ({}))
            if (res.status === 401) {
                window.location.href = '/admin/login'
                return
            }
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось сохранить изменения')
            setContent(data.content)
            setDirty(false)
            setMessage({ type: 'ok', text: 'Изменения сохранены. Сайт уже обновлён.' })
        } catch (e) {
            setMessage({ type: 'error', text: e.message || 'Не удалось сохранить изменения' })
        } finally {
            setSaving(false)
        }
    }

    async function reload() {
        if (dirty && !window.confirm('Отменить несохранённые изменения?')) return
        setSaving(true)
        setMessage(null)
        try {
            const res = await fetch('/api/admin/content')
            const data = await res.json().catch(() => ({}))
            if (res.status === 401) {
                window.location.href = '/admin/login'
                return
            }
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось загрузить данные')
            setContent(data.content)
            setDirty(false)
        } catch (e) {
            setMessage({ type: 'error', text: e.message })
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="adm-editor">
            <div className="adm-page-head">
                <div>
                    <h1>Контент сайта</h1>
                    <p className="adm-muted">
                        Изменения применяются сразу после сохранения и отображаются на сайте без пересборки.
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
                        {saving ? 'Сохранение…' : dirty ? 'Сохранить изменения' : 'Сохранено'}
                    </button>
                </div>
            </div>

            <div className="adm-tabs">
                {TABS.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={tab === item.id ? 'active' : ''}
                        onClick={() => setTab(item.id)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {tab === 'general' && (
                <div className="adm-stack">
                    <section className="adm-card">
                        <h2>Поиск и описание сайта</h2>
                        <div className="adm-grid-2">
                            <Field
                                label="Заголовок страницы (title)"
                                value={content.meta.title}
                                onChange={(v) => update((c) => (c.meta.title = v))}
                            />
                            <TextArea
                                label="Описание (description)"
                                value={content.meta.description}
                                onChange={(v) => update((c) => (c.meta.description = v))}
                            />
                        </div>
                    </section>

                    <section className="adm-card">
                        <h2>Меню сайта</h2>
                        <ListEditor
                            items={content.nav}
                            onChange={(v) => update((c) => (c.nav = v))}
                            addItem={{ label: 'Новый пункт', href: '#top' }}
                            addLabel="Добавить пункт меню"
                            renderItem={(item, _i, set) => (
                                <div className="adm-grid-2">
                                    <Field label="Название" value={item.label} onChange={(v) => set({ label: v })} />
                                    <Field
                                        label="Ссылка (якорь)"
                                        value={item.href}
                                        onChange={(v) => set({ href: v })}
                                        hint="Например: #services, #doctors, #prices"
                                    />
                                </div>
                            )}
                        />
                    </section>

                    <section className="adm-card">
                        <h2>Телефоны</h2>
                        <ListEditor
                            items={content.phones}
                            onChange={(v) => update((c) => (c.phones = v))}
                            addItem={{ number: '+7', label: '+7 (___) ___-__-__' }}
                            addLabel="Добавить телефон"
                            renderItem={(item, _i, set) => (
                                <div className="adm-grid-2">
                                    <Field
                                        label="Номер для ссылки tel:"
                                        value={item.number}
                                        onChange={(v) => set({ number: v })}
                                        hint="Например: +79662556401"
                                    />
                                    <Field
                                        label="Отображаемый номер"
                                        value={item.label}
                                        onChange={(v) => set({ label: v })}
                                    />
                                </div>
                            )}
                        />
                    </section>

                    <section className="adm-card">
                        <h2>Документы в подвале</h2>
                        <ListEditor
                            items={content.docs}
                            onChange={(v) => update((c) => (c.docs = v))}
                            addItem={{ name: 'Новый документ', url: '' }}
                            addLabel="Добавить документ"
                            renderItem={(item, _i, set) => (
                                <div className="adm-grid-2">
                                    <Field label="Название" value={item.name} onChange={(v) => set({ name: v })} />
                                    <MediaField
                                        label="Ссылка или файл"
                                        value={item.url}
                                        onChange={(v) => set({ url: v })}
                                        accept=".pdf,.xlsx,.xls,.doc,.docx"
                                        hint="PDF, XLSX или DOCX — можно загрузить файл"
                                    />
                                </div>
                            )}
                        />
                    </section>

                    <section className="adm-card">
                        <h2>Подвал сайта</h2>
                        <div className="adm-stack-sm">
                            <TextArea
                                label="Дисклеймер (каждая строка — с новой строки)"
                                value={content.footer.disclaimer}
                                onChange={(v) => update((c) => (c.footer.disclaimer = v))}
                                rows={3}
                            />
                            <Field
                                label="Копирайт"
                                value={content.footer.copyright}
                                onChange={(v) => update((c) => (c.footer.copyright = v))}
                            />
                        </div>
                    </section>
                </div>
            )}

            {tab === 'hero' && (
                <div className="adm-stack">
                    <section className="adm-card">
                        <h2>Фон и форма</h2>
                        <div className="adm-grid-2">
                            <MediaField
                                label="Фоновое изображение"
                                value={content.hero.image}
                                onChange={(v) => update((c) => (c.hero.image = v))}
                                hint="Рекомендуемый размер: 1920×1080"
                            />
                            <div className="adm-stack-sm">
                                <Field
                                    label="Заголовок формы"
                                    value={content.hero.formTitle}
                                    onChange={(v) => update((c) => (c.hero.formTitle = v))}
                                />
                                <TextArea
                                    label="Подзаголовок формы"
                                    value={content.hero.formSubtitle}
                                    onChange={(v) => update((c) => (c.hero.formSubtitle = v))}
                                    rows={2}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="adm-card">
                        <h2>Акции на главном экране</h2>
                        <ListEditor
                            items={content.hero.slides}
                            onChange={(v) => update((c) => (c.hero.slides = v))}
                            addItem={{ tag: 'Акция', title: '', text: '', old: '', price: '' }}
                            addLabel="Добавить акцию"
                            renderItem={(item, _i, set) => (
                                <div className="adm-stack-sm">
                                    <div className="adm-grid-3">
                                        <Field label="Плашка" value={item.tag} onChange={(v) => set({ tag: v })} />
                                        <Field
                                            label="Заголовок"
                                            value={item.title}
                                            onChange={(v) => set({ title: v })}
                                        />
                                        <Field label="Цена" value={item.price} onChange={(v) => set({ price: v })} />
                                    </div>
                                    <div className="adm-grid-2">
                                        <Field
                                            label="Старая цена (зачёркнутая)"
                                            value={item.old}
                                            onChange={(v) => set({ old: v })}
                                        />
                                        <Field
                                            label="Описание"
                                            value={item.text}
                                            onChange={(v) => set({ text: v })}
                                            hint="Можно оставить пустым"
                                        />
                                    </div>
                                </div>
                            )}
                        />
                    </section>
                </div>
            )}

            {tab === 'services' && (
                <div className="adm-stack">
                    <section className="adm-card">
                        <h2>Заголовок раздела</h2>
                        <div className="adm-grid-2">
                            <Field
                                label="Надзаголовок"
                                value={content.services.eyebrow}
                                onChange={(v) => update((c) => (c.services.eyebrow = v))}
                            />
                            <Field
                                label="Заголовок"
                                value={content.services.title}
                                onChange={(v) => update((c) => (c.services.title = v))}
                            />
                            <TextArea
                                label="Описание"
                                value={content.services.lead}
                                onChange={(v) => update((c) => (c.services.lead = v))}
                            />
                            <Field
                                label="Текст кнопки"
                                value={content.services.bookingLabel}
                                onChange={(v) => update((c) => (c.services.bookingLabel = v))}
                            />
                        </div>
                    </section>

                    <section className="adm-card">
                        <h2>Услуги</h2>
                        <ListEditor
                            items={content.services.items}
                            onChange={(v) => update((c) => (c.services.items = v))}
                            addItem={{ img: '', title: 'Новая услуга', desc: '' }}
                            addLabel="Добавить услугу"
                            renderItem={(item, _i, set) => (
                                <div className="adm-grid-2">
                                    <MediaField
                                        label="Картинка/иконка"
                                        value={item.img}
                                        onChange={(v) => set({ img: v })}
                                        hint="JPG, PNG, WebP или GIF; SVG можно указать ссылкой"
                                    />
                                    <div className="adm-stack-sm">
                                        <Field
                                            label="Название"
                                            value={item.title}
                                            onChange={(v) => set({ title: v })}
                                        />
                                        <TextArea
                                            label="Описание"
                                            value={item.desc}
                                            onChange={(v) => set({ desc: v })}
                                            rows={2}
                                        />
                                    </div>
                                </div>
                            )}
                        />
                    </section>
                </div>
            )}

            {tab === 'doctors' && (
                <div className="adm-stack">
                    <section className="adm-card">
                        <h2>Заголовок раздела</h2>
                        <div className="adm-grid-2">
                            <Field
                                label="Надзаголовок"
                                value={content.doctors.eyebrow}
                                onChange={(v) => update((c) => (c.doctors.eyebrow = v))}
                            />
                            <Field
                                label="Заголовок"
                                value={content.doctors.title}
                                onChange={(v) => update((c) => (c.doctors.title = v))}
                            />
                            <TextArea
                                label="Описание"
                                value={content.doctors.lead}
                                onChange={(v) => update((c) => (c.doctors.lead = v))}
                            />
                            <Field
                                label="Текст кнопки"
                                value={content.doctors.bookingLabel}
                                onChange={(v) => update((c) => (c.doctors.bookingLabel = v))}
                            />
                        </div>
                    </section>

                    <section className="adm-card">
                        <h2>Врачи</h2>
                        <ListEditor
                            items={content.doctors.items}
                            onChange={(v) => update((c) => (c.doctors.items = v))}
                            addItem={{ name: 'Новый врач', role: '', exp: '', photo: '' }}
                            addLabel="Добавить врача"
                            renderItem={(item, _i, set) => (
                                <div className="adm-grid-2">
                                    <MediaField
                                        label="Фото"
                                        value={item.photo}
                                        onChange={(v) => set({ photo: v })}
                                        hint="Лучше вертикальное фото"
                                    />
                                    <div className="adm-stack-sm">
                                        <Field label="ФИО" value={item.name} onChange={(v) => set({ name: v })} />
                                        <Field
                                            label="Специализация"
                                            value={item.role}
                                            onChange={(v) => set({ role: v })}
                                        />
                                        <Field label="Опыт" value={item.exp} onChange={(v) => set({ exp: v })} />
                                    </div>
                                </div>
                            )}
                        />
                    </section>
                </div>
            )}

            {tab === 'gallery' && (
                <div className="adm-stack">
                    <section className="adm-card">
                        <h2>Заголовок раздела</h2>
                        <div className="adm-grid-2">
                            <Field
                                label="Надзаголовок"
                                value={content.gallery.eyebrow}
                                onChange={(v) => update((c) => (c.gallery.eyebrow = v))}
                            />
                            <Field
                                label="Заголовок"
                                value={content.gallery.title}
                                onChange={(v) => update((c) => (c.gallery.title = v))}
                            />
                            <TextArea
                                label="Описание"
                                value={content.gallery.lead}
                                onChange={(v) => update((c) => (c.gallery.lead = v))}
                            />
                            <Field
                                label="Сколько фото показывать сразу"
                                type="number"
                                min={1}
                                value={content.gallery.preview}
                                onChange={(v) => update((c) => (c.gallery.preview = v))}
                            />
                        </div>
                    </section>

                    <section className="adm-card">
                        <h2>Фотографии</h2>
                        <ListEditor
                            items={content.gallery.items}
                            onChange={(v) => update((c) => (c.gallery.items = v))}
                            addItem={{ src: '', thumb: '', caption: '', alt: '' }}
                            addLabel="Добавить фото"
                            renderItem={(item, _i, set) => (
                                <div className="adm-stack-sm">
                                    <div className="adm-grid-2">
                                        <MediaField
                                            label="Фото (полный размер)"
                                            value={item.src}
                                            onChange={(v) => set({ src: v })}
                                        />
                                        <MediaField
                                            label="Уменьшенная копия (необязательно)"
                                            value={item.thumb}
                                            onChange={(v) => set({ thumb: v })}
                                            hint="Если пусто, берётся основной файл"
                                        />
                                    </div>
                                    <div className="adm-grid-2">
                                        <Field
                                            label="Подпись"
                                            value={item.caption}
                                            onChange={(v) => set({ caption: v })}
                                        />
                                        <Field
                                            label="Alt-текст"
                                            value={item.alt}
                                            onChange={(v) => set({ alt: v })}
                                            hint="Описание фото для поисковиков и доступности"
                                        />
                                    </div>
                                </div>
                            )}
                        />
                    </section>
                </div>
            )}

            {tab === 'prices' && (
                <div className="adm-stack">
                    <section className="adm-card adm-fp-hint-card">
                        <div>
                            <h2>Полный прайс-лист — в отдельном разделе</h2>
                            <p className="adm-muted">
                                На главной странице показываются только короткий список и кнопка «Смотреть
                                весь прайс-лист». Полный список позиций с вкладками и поиском редактируется
                                во вкладке «Полный прайс», чтобы не перегружать эту форму.
                            </p>
                        </div>
                        <button
                            type="button"
                            className="adm-btn adm-btn-ghost adm-btn-sm"
                            onClick={() => setTab('fullprices')}
                        >
                            Открыть полный прайс →
                        </button>
                    </section>

                    <section className="adm-card">
                        <h2>Заголовок и прайс-лист на главной</h2>
                        <div className="adm-grid-2">
                            <Field
                                label="Надзаголовок"
                                value={content.prices.eyebrow}
                                onChange={(v) => update((c) => (c.prices.eyebrow = v))}
                            />
                            <Field
                                label="Заголовок"
                                value={content.prices.title}
                                onChange={(v) => update((c) => (c.prices.title = v))}
                            />
                            <TextArea
                                label="Описание"
                                value={content.prices.lead}
                                onChange={(v) => update((c) => (c.prices.lead = v))}
                            />
                            <div className="adm-stack-sm">
                                <MediaField
                                    label="Файл прайс-листа"
                                    value={content.prices.downloadUrl}
                                    onChange={(v) => update((c) => (c.prices.downloadUrl = v))}
                                    accept=".pdf,.xlsx,.xls,.doc,.docx"
                                />
                                <Field
                                    label="Текст кнопки скачивания"
                                    value={content.prices.downloadLabel}
                                    onChange={(v) => update((c) => (c.prices.downloadLabel = v))}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="adm-card">
                        <h2>Позиции на главной странице</h2>
                        <ListEditor
                            items={content.prices.items}
                            onChange={(v) => update((c) => (c.prices.items = v))}
                            addItem={{ name: 'Новая услуга', price: '', sale: false }}
                            addLabel="Добавить позицию"
                            renderItem={(item, _i, set) => (
                                <div className="adm-price-row">
                                    <Field
                                        label="Название услуги"
                                        value={item.name}
                                        onChange={(v) => set({ name: v })}
                                    />
                                    <Field label="Цена" value={item.price} onChange={(v) => set({ price: v })} />
                                    <Checkbox
                                        label="Акция"
                                        checked={item.sale}
                                        onChange={(v) => set({ sale: v })}
                                    />
                                </div>
                            )}
                        />
                    </section>
                </div>
            )}

            {tab === 'fullprices' && (
                <FullPriceEditor
                    full={content.prices.full || {}}
                    onChange={(nextFull) =>
                        update((c) => {
                            c.prices.full = nextFull
                        })
                    }
                />
            )}

            {tab === 'contacts' && (
                <div className="adm-stack">
                    <section className="adm-card">
                        <h2>Адрес и карта</h2>
                        <div className="adm-grid-2">
                            <Field
                                label="Надзаголовок"
                                value={content.clinic.eyebrow}
                                onChange={(v) => update((c) => (c.clinic.eyebrow = v))}
                            />
                            <Field
                                label="Заголовок"
                                value={content.clinic.title}
                                onChange={(v) => update((c) => (c.clinic.title = v))}
                            />
                            <Field
                                label="Адрес"
                                value={content.clinic.address}
                                onChange={(v) => update((c) => (c.clinic.address = v))}
                                className="adm-span-2"
                            />
                            <TextArea
                                label="Часы работы (каждая строка — с новой строки)"
                                value={content.clinic.hours}
                                onChange={(v) => update((c) => (c.clinic.hours = v))}
                                rows={3}
                            />
                            <MediaField
                                label="Фото фасада"
                                value={content.clinic.image}
                                onChange={(v) => update((c) => (c.clinic.image = v))}
                            />
                            <Field
                                label="Alt фото фасада"
                                value={content.clinic.imageAlt}
                                onChange={(v) => update((c) => (c.clinic.imageAlt = v))}
                            />
                            <div className="adm-grid-3 adm-span-2">
                                <Field
                                    label="Широта (lat)"
                                    type="number"
                                    step="any"
                                    value={content.clinic.coords?.[0] ?? ''}
                                    onChange={(v) =>
                                        update((c) => {
                                            c.clinic.coords = [v === '' ? 0 : v, c.clinic.coords?.[1] ?? 0]
                                        })
                                    }
                                    hint="Например: 52.32972"
                                />
                                <Field
                                    label="Долгота (lon)"
                                    type="number"
                                    step="any"
                                    value={content.clinic.coords?.[1] ?? ''}
                                    onChange={(v) =>
                                        update((c) => {
                                            c.clinic.coords = [c.clinic.coords?.[0] ?? 0, v === '' ? 0 : v]
                                        })
                                    }
                                    hint="Например: 55.7034"
                                />
                                <Field
                                    label="Масштаб карты (zoom)"
                                    type="number"
                                    min={1}
                                    value={content.clinic.zoom}
                                    onChange={(v) => update((c) => (c.clinic.zoom = v))}
                                />
                            </div>
                            <Field
                                label="Ссылка «Построить маршрут»"
                                value={content.clinic.routeUrl}
                                onChange={(v) => update((c) => (c.clinic.routeUrl = v))}
                                className="adm-span-2"
                            />
                            <Field
                                label="Текст кнопки маршрута"
                                value={content.clinic.routeLabel}
                                onChange={(v) => update((c) => (c.clinic.routeLabel = v))}
                            />
                        </div>
                    </section>

                    <section className="adm-card">
                        <h2>Соцсети</h2>
                        <ListEditor
                            items={content.social}
                            onChange={(v) => update((c) => (c.social = v))}
                            addItem={{ name: 'Соцсеть', url: '', icon: '' }}
                            addLabel="Добавить соцсеть"
                            renderItem={(item, _i, set) => (
                                <div className="adm-grid-3">
                                    <Field label="Название" value={item.name} onChange={(v) => set({ name: v })} />
                                    <Field
                                        label="Ссылка"
                                        value={item.url}
                                        onChange={(v) => set({ url: v })}
                                        hint="Пустая ссылка — иконка не показывается"
                                    />
                                    <MediaField
                                        label="Иконка"
                                        value={item.icon}
                                        onChange={(v) => set({ icon: v })}
                                        hint="JPG, PNG, WebP или GIF; SVG можно указать ссылкой"
                                    />
                                </div>
                            )}
                        />
                    </section>
                </div>
            )}

            {tab === 'company' && (
                <div className="adm-stack">
                    <section className="adm-card">
                        <h2>Раздел «О клинике»</h2>
                        <div className="adm-grid-2">
                            <Field
                                label="Надзаголовок"
                                value={content.company.eyebrow}
                                onChange={(v) => update((c) => (c.company.eyebrow = v))}
                            />
                            <Field
                                label="Заголовок"
                                value={content.company.title}
                                onChange={(v) => update((c) => (c.company.title = v))}
                            />
                        </div>
                        <h3 className="adm-subtitle">Реквизиты</h3>
                        <ListEditor
                            items={content.company.items}
                            onChange={(v) => update((c) => (c.company.items = v))}
                            addItem={{ title: 'Название поля', value: '' }}
                            addLabel="Добавить реквизит"
                            renderItem={(item, _i, set) => (
                                <div className="adm-grid-2">
                                    <Field
                                        label="Название"
                                        value={item.title}
                                        onChange={(v) => set({ title: v })}
                                    />
                                    <Field label="Значение" value={item.value} onChange={(v) => set({ value: v })} />
                                </div>
                            )}
                        />
                    </section>
                </div>
            )}
        </div>
    )
}
