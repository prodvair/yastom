'use client'

import { useState } from 'react'

function Field({ label, value, onChange, hint, placeholder }) {
    return (
        <label className="adm-field">
            <span className="adm-label">{label}</span>
            <input
                className="adm-input"
                type="text"
                value={value ?? ''}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
            />
            {hint && <span className="adm-hint">{hint}</span>}
        </label>
    )
}

function TextArea({ label, value, onChange, hint, rows = 2 }) {
    return (
        <label className="adm-field">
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

export default function FullPriceEditor({ full = {}, onChange }) {
    const categories = Array.isArray(full.categories) ? full.categories : []
    const [activeCat, setActiveCat] = useState(0)
    const [collapsed, setCollapsed] = useState({})

    const catIndex = Math.min(activeCat, Math.max(categories.length - 1, 0))
    const category = categories[catIndex]
    const groups = category && Array.isArray(category.groups) ? category.groups : []

    const totalGroups = categories.reduce(
        (sum, cat) => sum + (Array.isArray(cat?.groups) ? cat.groups.length : 0),
        0
    )
    const totalItems = categories.reduce(
        (sum, cat) =>
            sum +
            (Array.isArray(cat?.groups)
                ? cat.groups.reduce(
                      (groupSum, group) =>
                          groupSum + (Array.isArray(group?.items) ? group.items.length : 0),
                      0
                  )
                : 0),
        0
    )

    const setCategories = (next) => onChange({ ...full, categories: next })

    const updateCategory = (index, patch) => {
        setCategories(categories.map((cat, i) => (i === index ? { ...cat, ...patch } : cat)))
    }

    const updateGroups = (nextGroups) => {
        if (!category) return
        updateCategory(catIndex, { groups: nextGroups })
    }

    const addCategory = () => {
        const next = [...categories, { title: 'Новый раздел', groups: [] }]
        setCategories(next)
        setActiveCat(next.length - 1)
    }

    const moveCategory = (index, dir) => {
        const target = index + dir
        if (target < 0 || target >= categories.length) return
        const next = [...categories]
        ;[next[index], next[target]] = [next[target], next[index]]
        setCategories(next)
        setActiveCat(target)
    }

    const removeCategory = (index) => {
        const name = categories[index]?.title || `Раздел ${index + 1}`
        if (!window.confirm(`Удалить раздел «${name}» вместе со всеми услугами?`)) return
        const next = categories.filter((_, i) => i !== index)
        setCategories(next)
        setActiveCat(Math.max(0, Math.min(index, next.length - 1)))
    }

    const addGroup = () => {
        updateGroups([...groups, { code: '', title: 'Новый подраздел', items: [] }])
    }

    const updateGroup = (groupIndex, patch) => {
        updateGroups(groups.map((group, i) => (i === groupIndex ? { ...group, ...patch } : group)))
    }

    const moveGroup = (groupIndex, dir) => {
        const target = groupIndex + dir
        if (target < 0 || target >= groups.length) return
        const next = [...groups]
        ;[next[groupIndex], next[target]] = [next[target], next[groupIndex]]
        updateGroups(next)
    }

    const removeGroup = (groupIndex) => {
        const name = groups[groupIndex]?.title || `Подраздел ${groupIndex + 1}`
        if (!window.confirm(`Удалить подраздел «${name}» вместе со всеми услугами?`)) return
        updateGroups(groups.filter((_, i) => i !== groupIndex))
    }

    const addItem = (groupIndex) => {
        const items = Array.isArray(groups[groupIndex]?.items) ? groups[groupIndex].items : []
        updateGroup(groupIndex, { items: [...items, { code: '', name: 'Новая услуга', price: '' }] })
    }

    const updateItem = (groupIndex, itemIndex, patch) => {
        const items = Array.isArray(groups[groupIndex]?.items) ? groups[groupIndex].items : []
        updateGroup(groupIndex, {
            items: items.map((item, i) => (i === itemIndex ? { ...item, ...patch } : item)),
        })
    }

    const moveItem = (groupIndex, itemIndex, dir) => {
        const items = Array.isArray(groups[groupIndex]?.items) ? groups[groupIndex].items : []
        const target = itemIndex + dir
        if (target < 0 || target >= items.length) return
        const next = [...items]
        ;[next[itemIndex], next[target]] = [next[target], next[itemIndex]]
        updateGroup(groupIndex, { items: next })
    }

    const removeItem = (groupIndex, itemIndex) => {
        const items = Array.isArray(groups[groupIndex]?.items) ? groups[groupIndex].items : []
        const name = items[itemIndex]?.name || 'услугу'
        if (!window.confirm(`Удалить «${name}» из прайс-листа?`)) return
        updateGroup(groupIndex, { items: items.filter((_, i) => i !== itemIndex) })
    }

    const toggleGroup = (groupIndex) => {
        const key = `${catIndex}:${groupIndex}`
        setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    return (
        <div className="adm-stack">
            <section className="adm-card">
                <h2>Полный прайс-лист в модальном окне</h2>
                <p className="adm-muted adm-fp-intro">
                    Это отдельный раздел: полный список не показывается на главной странице, а открывается
                    по кнопке в модальном окне с вкладками по разделам и поиском. Здесь можно менять
                    названия, коды и цены, добавлять и удалять разделы, подразделы и услуги.
                </p>
                <div className="adm-grid-2 adm-fp-settings">
                    <Field
                        label="Заголовок окна"
                        value={full.title}
                        onChange={(v) => onChange({ ...full, categories, title: v })}
                    />
                    <Field
                        label="Текст кнопки на сайте"
                        value={full.buttonLabel}
                        onChange={(v) => onChange({ ...full, categories, buttonLabel: v })}
                    />
                    <Field
                        label="Подсказка в поле поиска"
                        value={full.searchPlaceholder}
                        onChange={(v) => onChange({ ...full, categories, searchPlaceholder: v })}
                    />
                    <TextArea
                        label="Примечание внизу окна"
                        value={full.note}
                        onChange={(v) => onChange({ ...full, categories, note: v })}
                    />
                </div>
                <div className="adm-fp-summary">
                    Разделов: <b>{categories.length}</b> · подразделов: <b>{totalGroups}</b> · позиций:{' '}
                    <b>{totalItems}</b>
                </div>
            </section>

            <section className="adm-card">
                <div className="adm-fp-section-head">
                    <h2>Разделы и услуги</h2>
                    <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={addCategory}>
                        + Добавить раздел
                    </button>
                </div>

                {!categories.length ? (
                    <div className="adm-empty-inline">
                        Полный прайс-лист пуст. Добавьте первый раздел.
                    </div>
                ) : (
                    <>
                        <div className="adm-tabs adm-fp-cats" role="tablist" aria-label="Разделы прайса">
                            {categories.map((cat, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    role="tab"
                                    aria-selected={index === catIndex}
                                    className={index === catIndex ? 'active' : ''}
                                    onClick={() => setActiveCat(index)}
                                >
                                    <span>{cat.title || `Раздел ${index + 1}`}</span>
                                    <span className="adm-count">
                                        {(Array.isArray(cat.groups) ? cat.groups : []).reduce(
                                            (sum, group) =>
                                                sum +
                                                (Array.isArray(group?.items) ? group.items.length : 0),
                                            0
                                        )}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {category && (
                            <div className="adm-fp-cat">
                                <div className="adm-fp-cat-bar">
                                    <label className="adm-field adm-fp-cat-title">
                                        <span className="adm-label">Название раздела (вкладка на сайте)</span>
                                        <input
                                            className="adm-input"
                                            type="text"
                                            value={category.title ?? ''}
                                            onChange={(e) =>
                                                updateCategory(catIndex, { title: e.target.value })
                                            }
                                        />
                                    </label>
                                    <div className="adm-fp-cat-actions">
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn-ghost adm-btn-sm"
                                            onClick={() => moveCategory(catIndex, -1)}
                                            disabled={catIndex === 0}
                                        >
                                            ← Выше
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn-ghost adm-btn-sm"
                                            onClick={() => moveCategory(catIndex, 1)}
                                            disabled={catIndex === categories.length - 1}
                                        >
                                            Ниже →
                                        </button>
                                        <button
                                            type="button"
                                            className="adm-btn adm-btn-danger adm-btn-sm"
                                            onClick={() => removeCategory(catIndex)}
                                        >
                                            Удалить раздел
                                        </button>
                                    </div>
                                </div>

                                {!groups.length && (
                                    <div className="adm-empty-inline">
                                        В этом разделе пока нет подразделов.
                                    </div>
                                )}

                                {groups.map((group, groupIndex) => {
                                    const items = Array.isArray(group?.items) ? group.items : []
                                    const isCollapsed = Boolean(collapsed[`${catIndex}:${groupIndex}`])
                                    return (
                                        <div className="adm-fp-group" key={groupIndex}>
                                            <div className="adm-fp-group-head">
                                                <button
                                                    type="button"
                                                    className="adm-fp-toggle"
                                                    onClick={() => toggleGroup(groupIndex)}
                                                    aria-expanded={!isCollapsed}
                                                    aria-label={
                                                        isCollapsed
                                                            ? 'Развернуть подраздел'
                                                            : 'Свернуть подраздел'
                                                    }
                                                >
                                                    {isCollapsed ? '▸' : '▾'}
                                                </button>
                                                <div className="adm-fp-group-fields">
                                                    <label className="adm-field adm-fp-code">
                                                        <span className="adm-label">Код</span>
                                                        <input
                                                            className="adm-input"
                                                            type="text"
                                                            value={group.code ?? ''}
                                                            placeholder="Т01"
                                                            onChange={(e) =>
                                                                updateGroup(groupIndex, {
                                                                    code: e.target.value,
                                                                })
                                                            }
                                                        />
                                                    </label>
                                                    <label className="adm-field">
                                                        <span className="adm-label">Подраздел</span>
                                                        <input
                                                            className="adm-input"
                                                            type="text"
                                                            value={group.title ?? ''}
                                                            placeholder="Название подраздела"
                                                            onChange={(e) =>
                                                                updateGroup(groupIndex, {
                                                                    title: e.target.value,
                                                                })
                                                            }
                                                        />
                                                    </label>
                                                </div>
                                                <div className="adm-fp-group-btns">
                                                    <span className="adm-fp-items-count">
                                                        {items.length} поз.
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className="adm-icon-btn"
                                                        title="Подраздел выше"
                                                        disabled={groupIndex === 0}
                                                        onClick={() => moveGroup(groupIndex, -1)}
                                                    >
                                                        ↑
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="adm-icon-btn"
                                                        title="Подраздел ниже"
                                                        disabled={groupIndex === groups.length - 1}
                                                        onClick={() => moveGroup(groupIndex, 1)}
                                                    >
                                                        ↓
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="adm-icon-btn adm-icon-danger"
                                                        title="Удалить подраздел"
                                                        onClick={() => removeGroup(groupIndex)}
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            </div>

                                            {!isCollapsed && (
                                                <div className="adm-fp-items">
                                                    <div className="adm-fp-items-head" aria-hidden="true">
                                                        <span>Код</span>
                                                        <span>Название услуги</span>
                                                        <span>Цена, ₽</span>
                                                        <span />
                                                    </div>
                                                    {items.map((item, itemIndex) => (
                                                        <div className="adm-fp-item" key={itemIndex}>
                                                            <input
                                                                className="adm-input"
                                                                type="text"
                                                                aria-label="Код услуги"
                                                                placeholder="Код"
                                                                value={item.code ?? ''}
                                                                onChange={(e) =>
                                                                    updateItem(groupIndex, itemIndex, {
                                                                        code: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <input
                                                                className="adm-input"
                                                                type="text"
                                                                aria-label="Название услуги"
                                                                placeholder="Название услуги"
                                                                value={item.name ?? ''}
                                                                onChange={(e) =>
                                                                    updateItem(groupIndex, itemIndex, {
                                                                        name: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <input
                                                                className="adm-input"
                                                                type="number"
                                                                min="0"
                                                                step="any"
                                                                aria-label="Цена в рублях"
                                                                placeholder="Цена, ₽"
                                                                value={item.price ?? ''}
                                                                onChange={(e) =>
                                                                    updateItem(groupIndex, itemIndex, {
                                                                        price:
                                                                            e.target.value === ''
                                                                                ? ''
                                                                                : Number(e.target.value),
                                                                    })
                                                                }
                                                            />
                                                            <div className="adm-fp-item-btns">
                                                                <button
                                                                    type="button"
                                                                    className="adm-icon-btn"
                                                                    title="Выше"
                                                                    disabled={itemIndex === 0}
                                                                    onClick={() =>
                                                                        moveItem(
                                                                            groupIndex,
                                                                            itemIndex,
                                                                            -1
                                                                        )
                                                                    }
                                                                >
                                                                    ↑
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="adm-icon-btn"
                                                                    title="Ниже"
                                                                    disabled={
                                                                        itemIndex === items.length - 1
                                                                    }
                                                                    onClick={() =>
                                                                        moveItem(groupIndex, itemIndex, 1)
                                                                    }
                                                                >
                                                                    ↓
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="adm-icon-btn adm-icon-danger"
                                                                    title="Удалить услугу"
                                                                    onClick={() =>
                                                                        removeItem(
                                                                            groupIndex,
                                                                            itemIndex
                                                                        )
                                                                    }
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <button
                                                        type="button"
                                                        className="adm-btn adm-btn-ghost adm-btn-sm adm-fp-add"
                                                        onClick={() => addItem(groupIndex)}
                                                    >
                                                        + Добавить услугу
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}

                                <button
                                    type="button"
                                    className="adm-btn adm-btn-ghost adm-btn-sm"
                                    onClick={addGroup}
                                >
                                    + Добавить подраздел
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </div>
    )
}
