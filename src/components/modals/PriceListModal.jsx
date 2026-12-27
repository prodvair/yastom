'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

const EMPTY = []

const numberFormat = new Intl.NumberFormat('ru-RU')

function formatPrice(value) {
    if (value === '' || value === null || value === undefined) return '—'
    if (value === 0 || value === '0') return 'бесплатно'
    const num =
        typeof value === 'number' ? value : Number(String(value).replace(/[\s\u00a0]/g, '').replace(',', '.'))
    if (Number.isFinite(num)) return `${numberFormat.format(num)} ₽`
    return String(value)
}

function normalize(value) {
    return String(value ?? '')
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/\s+/g, ' ')
        .trim()
}

export default function PriceListModal({ full = {}, onClose }) {
    const categories = Array.isArray(full.categories) ? full.categories : EMPTY
    const [activeCat, setActiveCat] = useState(0)
    const [query, setQuery] = useState('')
    const closeBtn = useRef(null)

    const totalCount = useMemo(
        () =>
            categories.reduce(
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
            ),
        [categories]
    )

    const allItems = useMemo(() => {
        const out = []
        categories.forEach((cat, catIndex) => {
            const categoryTitle = cat?.title || ''
            const groups = Array.isArray(cat?.groups) ? cat.groups : EMPTY
            groups.forEach((group, groupIndex) => {
                const groupLabel = [group?.code, group?.title].filter(Boolean).join(' ')
                const items = Array.isArray(group?.items) ? group.items : EMPTY
                items.forEach((item, itemIndex) => {
                    out.push({
                        key: `${catIndex}-${groupIndex}-${itemIndex}`,
                        category: categoryTitle,
                        group: groupLabel,
                        code: item?.code || '',
                        name: item?.name || '',
                        price: item?.price,
                        haystack: normalize([item?.code, item?.name].join(' ')),
                    })
                })
            })
        })
        return out
    }, [categories])

    const tokens = useMemo(() => normalize(query).split(' ').filter(Boolean), [query])
    const searching = tokens.length > 0

    const results = useMemo(() => {
        if (!searching) return EMPTY
        return allItems.filter((item) => tokens.every((token) => item.haystack.includes(token)))
    }, [allItems, searching, tokens])

    const resultSections = useMemo(() => {
        const sections = []
        for (const item of results) {
            const last = sections[sections.length - 1]
            if (last && last.category === item.category && last.group === item.group) {
                last.items.push(item)
            } else {
                sections.push({ category: item.category, group: item.group, items: [item] })
            }
        }
        return sections
    }, [results])

    const activeIndex = Math.min(activeCat, Math.max(categories.length - 1, 0))
    const activeCategory = categories[activeIndex]

    useEffect(() => {
        const opener = document.activeElement
        closeBtn.current?.focus()
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const onKey = (e) => {
            if (e.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('keydown', onKey)
            document.body.style.overflow = previousOverflow
            opener?.focus?.()
        }
    }, [onClose])

    function selectCategory(index) {
        setActiveCat(index)
        setQuery('')
    }

    const renderRow = (item, showGroup = false) => (
        <li key={item.key || `${item.code}-${item.name}`}>
            <div className="pl-item-main">
                <span className="pl-item-name">{item.name}</span>
                {(item.code || (showGroup && item.group)) && (
                    <span className="pl-item-meta">
                        {item.code && <span className="pl-item-code">{item.code}</span>}
                        {showGroup && item.group && <span className="pl-item-group">{item.group}</span>}
                    </span>
                )}
            </div>
            <span className="pl-item-price">{formatPrice(item.price)}</span>
        </li>
    )

    return (
        <div
            className="pl-overlay"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                className="pl-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="price-list-modal-title"
            >
                <div className="pl-head">
                    <div className="pl-head-text">
                        <span className="pl-eyebrow">Прайс-лист</span>
                        <h3 id="price-list-modal-title" className="pl-title">
                            {full.title || 'Полный прайс-лист'}
                        </h3>
                        <p className="pl-subtitle">Всего позиций: {totalCount}</p>
                    </div>
                    <button
                        ref={closeBtn}
                        type="button"
                        className="pl-close"
                        onClick={onClose}
                        aria-label="Закрыть прайс-лист"
                    >
                        ×
                    </button>
                </div>

                <div className="pl-search">
                    <svg
                        className="pl-search-icon"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                        <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <input
                        className="pl-search-input"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={full.searchPlaceholder || 'Поиск по названию или коду услуги'}
                        aria-label="Поиск по прайс-листу"
                        autoComplete="off"
                        spellCheck="false"
                    />
                    {query && (
                        <button
                            type="button"
                            className="pl-search-clear"
                            onClick={() => setQuery('')}
                            aria-label="Очистить поиск"
                        >
                            ×
                        </button>
                    )}
                </div>

                {categories.length > 0 && (
                    <div
                        className={`pl-tabs${searching ? ' is-searching' : ''}`}
                        role="tablist"
                        aria-label="Разделы прайс-листа"
                    >
                        {categories.map((cat, index) => {
                            const count = (cat?.groups || []).reduce(
                                (sum, group) => sum + (group?.items?.length || 0),
                                0
                            )
                            const selected = !searching && index === activeIndex
                            return (
                                <button
                                    key={`${cat?.title || 'category'}-${index}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    className={selected ? 'active' : ''}
                                    onClick={() => selectCategory(index)}
                                >
                                    <span>{cat?.title || `Раздел ${index + 1}`}</span>
                                    <span className="pl-tab-count">{count}</span>
                                </button>
                            )
                        })}
                    </div>
                )}

                <div className="pl-body">
                    {searching ? (
                        results.length > 0 ? (
                            <>
                                <p className="pl-found">
                                    Найдено: <b>{results.length}</b>
                                </p>
                                {resultSections.map((section) => (
                                    <div
                                        className="pl-group"
                                        key={`${section.category}-${section.group}`}
                                    >
                                        <h4 className="pl-group-title">
                                            {section.group || section.category}
                                            {section.group && section.category && (
                                                <span className="pl-group-cat">{section.category}</span>
                                            )}
                                        </h4>
                                        <ul className="pl-list">
                                            {section.items.map((item) => renderRow(item))}
                                        </ul>
                                    </div>
                                ))}
                            </>
                        ) : (
                            <div className="pl-empty">
                                <p>Ничего не найдено по запросу «{query.trim()}».</p>
                                <button
                                    type="button"
                                    className="btn outline sm"
                                    onClick={() => setQuery('')}
                                >
                                    Сбросить поиск
                                </button>
                            </div>
                        )
                    ) : activeCategory ? (
                        (activeCategory.groups || []).map((group, groupIndex) => {
                            const items = group?.items || []
                            const title = [group?.code, group?.title].filter(Boolean).join(' ')
                            return (
                                <div
                                    className="pl-group"
                                    key={`${group?.code || 'group'}-${groupIndex}`}
                                >
                                    {(title || (activeCategory.groups || []).length > 1) && (
                                        <h4 className="pl-group-title">{title}</h4>
                                    )}
                                    {items.length > 0 ? (
                                        <ul className="pl-list">
                                            {items.map((item, itemIndex) =>
                                                renderRow({
                                                    key: `${activeIndex}-${groupIndex}-${itemIndex}`,
                                                    code: item?.code || '',
                                                    name: item?.name || '',
                                                    price: item?.price,
                                                })
                                            )}
                                        </ul>
                                    ) : (
                                        <p className="pl-group-empty">В этом подразделе пока нет услуг.</p>
                                    )}
                                </div>
                            )
                        })
                    ) : (
                        <div className="pl-empty">
                            <p>Прайс-лист пока не заполнен.</p>
                        </div>
                    )}
                </div>

                {full.note && <div className="pl-foot">{full.note}</div>}
            </div>
        </div>
    )
}
